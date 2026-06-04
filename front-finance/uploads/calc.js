// Motor de cálculo — port do comite_credito.py

const safeAvg = (...vals) => {
  const nums = vals.filter(v => v !== null && v !== undefined && v !== "" && Number(v) !== 0).map(Number);
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
};

const edate = (d, months) => {
  const r = new Date(d.getFullYear(), d.getMonth() + months, d.getDate());
  return r;
};

const addDays = (d, days) => {
  const r = new Date(d.getTime());
  r.setDate(r.getDate() + days);
  return r;
};

const diffDays = (a, b) => Math.round((a - b) / 86400000);

// TIR (Newton-Raphson) — alinhado com algoritmo n8n
function irr(fluxos, r = 0.03, tol = 1e-12, maxIter = 200) {
  for (let i = 0; i < maxIter; i++) {
    let f = 0, df = 0;
    for (let k = 0; k < fluxos.length; k++) {
      const c = fluxos[k];
      f  += c / Math.pow(1 + r, k);
      df += (-k * c) / Math.pow(1 + r, k + 1);
    }
    if (df === 0) break;
    const nr = r - f / df;
    if (Math.abs(nr - r) < tol) return nr;
    r = nr;
  }
  return r;
}

function calcIof(valorAprovado, spread, comEmb, comPart, mp, prazo, dataContrat, carenciaDias) {
  // Tarifa CC (sem moneyplus)
  const tarifaCc = valorAprovado * comEmb + valorAprovado * comPart + valorAprovado * spread + 2;
  // Tarifa total (com moneyplus sobre base)
  const tarifa = tarifaCc + (valorAprovado + valorAprovado * comEmb + valorAprovado * comPart + valorAprovado * spread) * mp;
  
  const baseIof = valorAprovado + tarifa;
  const amort = baseIof / prazo;

  const primeiroVenc = new Date(dataContrat.getTime() + carenciaDias * 86400000);
  const datasVenc = [primeiroVenc];
  for (let i = 1; i < prazo; i++) {
    const d = new Date(primeiroVenc);
    d.setUTCMonth(d.getUTCMonth() + i);
    datasVenc.push(d);
  }

  const diasDesde = datasVenc.map(d => Math.round((d.getTime() - dataContrat.getTime()) / 86400000));

  let iofParc = 0;
  for (let i = 0; i < prazo; i++) {
    iofParc += diasDesde[i] > 365 ? amort * 0.03 : diasDesde[i] * (0.03 / 365) * amort;
  }
  const iofAdic = baseIof * 0.0038;
  return { iof: iofAdic + iofParc, tarifa };
}

function calcPmt(valorAprovado, spread, taxaAm, comEmb, comPart, mp, prazo, dataContrat, carenciaDias) {
  const { iof, tarifa } = calcIof(valorAprovado, spread, comEmb, comPart, mp, prazo, dataContrat, carenciaDias);
  const totalFinanciado = valorAprovado + iof + tarifa;

  // Datas de vencimento — UTC para evitar problemas de fuso
  const primeiroVenc = new Date(dataContrat.getTime() + carenciaDias * 86400000);
  const datasVenc = [primeiroVenc];
  for (let i = 1; i < prazo; i++) {
    const d = new Date(primeiroVenc);
    d.setUTCMonth(d.getUTCMonth() + i);
    datasVenc.push(d);
  }

  // Dias entre parcelas e acumulados
  const diasEntre = [Math.round((datasVenc[0].getTime() - dataContrat.getTime()) / 86400000)];
  for (let k = 1; k < prazo; k++)
    diasEntre.push(Math.round((datasVenc[k].getTime() - datasVenc[k - 1].getTime()) / 86400000));

  let acum = 0;
  const diasAcum = diasEntre.map(d => (acum += d, acum));

  // Soma dos fatores de desconto
  const somaFatores = diasAcum.reduce((s, da) => s + Math.pow(1 / (1 + taxaAm), da / 30), 0);

  const pmt = totalFinanciado / somaFatores;
  const totalDivida = prazo * pmt;

  // CET — fluxo: [-valorAprovado, pmt, pmt, ...]
  const cetAm = irr([-valorAprovado, ...Array(prazo).fill(pmt)]);
  const cetAa = Math.pow(1 + (cetAm || 0), 12) - 1;

  return { prazo, totalFinanciado, pmt, totalDivida, cetAm: cetAm || 0, cetAa };
}

const TABELA_COMISSAO = {
  "EMBAIXADOR":          {12: 0.015, 24: 0.015, 36: 0.02,  48: 0.025, 60: 0.03},
  "ADM":                 {12: 0.015, 24: 0.015, 36: 0.015, 48: 0.015, 60: 0.015},
  "CAMPANHA EMBAIXADOR": {12: 0.01,  24: 0.01,  36: 0.01,  48: 0.01,  60: 0.01},
  "CAMPANHA ADM":        {12: 0.01,  24: 0.01,  36: 0.01,  48: 0.01,  60: 0.01},
};
const calcComissao = (tipo, prazo) => (TABELA_COMISSAO[(tipo || "").trim().toUpperCase()] || {})[prazo] || 0;

const calcComprometimento = (pmt, receita, riscoScr, vencido, taxaExtra) => {
  const num = pmt + vencido / 12 + riscoScr / 12;
  const den = taxaExtra ? (receita + pmt) : receita;
  return den ? num / den : 0;
};

function calcStatusGeral(d3, d5, d7, d9, dPmt, dRg) {
  const d16 = dPmt.reduce((a, b) => a + b, 0);
  const d23 = dRg.reduce((a, b) => a + b, 0);
  if (d3 === 0 && d5 === 0 && d7 === 0 && d9 === 0 && d16 === 0 && d23 === 0) return "ELEGÍVEL";
  if (d5 === 1 || d9 === 1 || d7 === 1 || d16 === 5) return "INELEGÍVEL";
  if (d3 === 1) return "COMITÊ INVESTIDORES";
  if (d16 >= 1 && d16 < 5 && d23 === 0) return "PARCIALMENTE ELEGÍVEL";
  if (d3 === 0 && d5 === 0 && d7 === 0 && d9 === 0 && d16 === 0 && d23 === 5) return "ELEGÍVEL COM RG";
  if (d16 < 5 && d23 > 0 && d23 <= 5) return "PARCIALMENTE ELEGÍVEL COM RG";
  return "INELEGÍVEL";
}

function calcStatusPrazo(d3, d5, d7, d9, dPmt, dRg) {
  if (d3 === 0 && d5 === 0 && d7 === 0 && d9 === 0 && dPmt === 0 && dRg === 0) return "ELEGÍVEL";
  if (d5 === 1 || d9 === 1 || d7 === 1 || dPmt === 1) return "INELEGÍVEL";
  if (d3 === 1) return "COMITÊ INVESTIDORES";
  if (d3 === 0 && d5 === 0 && d7 === 0 && d9 === 0 && dPmt === 0 && dRg === 1) return "ELEGÍVEL COM RG";
  return "INELEGÍVEL";
}

function comiteCredito(input) {
  const {
    rt1, rt2, rt3, ro1, ro2, ro3, dp1, dp2, dp3,
    serasaCnpj, riscoScrCnpj, vencidoCnpj, dividaAtivaCnpj, poloPassivoCnpj,
    serasaCpf, riscoScrCpf, vencidoCpf, poloPassivoCpf,
    qtdUnd, inadCondoconta, rg,
    valorSolicitado, valorAprovado, taxaNominalAm, spread,
    carencia, tipoComissao, taxaExtraStr,
    inad3m, inad12m,
    dataContratacao,
  } = input;

  const moneyplus = 0.005;
  const carenciaDias = { "30dd": 30, "60dd": 60, "90dd": 90 }[carencia] || 30;
  const taxaExtra = (taxaExtraStr || "").toUpperCase() === "SIM";
  const prazos = [12, 24, 36, 48, 60];
  const dataC = dataContratacao ? new Date(Date.UTC(dataContratacao.getFullYear(), dataContratacao.getMonth(), dataContratacao.getDate())) : (() => { const h = new Date(); return new Date(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())); })();

  const mrTotal = safeAvg(rt1, rt2, rt3);
  const mrOrd = safeAvg(ro1, ro2, ro3);
  const mDesp = safeAvg(dp1, dp2, dp3);
  const raTotal = mrTotal * 12;
  const raOrd = mrOrd * 12;
  const da = mDesp * 12;

  const taxaMedia = qtdUnd ? mrTotal / qtdUnd : 0;
  const finUnd = qtdUnd ? valorAprovado / qtdUnd : 0;
  const financRec = mrTotal ? valorAprovado / mrTotal : 0;
  const saldoOrd = mrOrd - mDesp;
  const saldoTotal = mrTotal - mDesp;
  const supDef = saldoTotal >= 1 ? "Superávit" : "Déficit";
  const inad3mPct = mrTotal ? inad3m / mrTotal : 0;
  const inad12mPct = mrTotal ? inad12m / mrTotal : 0;

  const pmts = {};
  prazos.forEach(p => {
    pmts[p] = calcPmt(valorAprovado || 0, spread || 0, taxaNominalAm || 0, 0, 0, moneyplus, p, dataC, carenciaDias);
  });

  const compT = {}, compO = {}, comiss = {};
  prazos.forEach(p => {
    compT[p] = calcComprometimento(pmts[p].pmt, mrTotal, riscoScrCnpj || 0, vencidoCnpj || 0, taxaExtra);
    compO[p] = calcComprometimento(pmts[p].pmt, mrOrd, riscoScrCnpj || 0, vencidoCnpj || 0, taxaExtra);
    comiss[p] = calcComissao(tipoComissao, p);
  });

  const d3 = qtdUnd >= 25 ? 0 : 1;
  const fin60 = pmts[60].totalFinanciado;
  const pmt60 = pmts[60].pmt;
  let d5;
  if (taxaExtra) {
    d5 = (riscoScrCnpj + vencidoCnpj + fin60) < (raTotal + pmt60 * 12) ? 0 : 1;
  } else {
    d5 = (riscoScrCnpj + vencidoCnpj + fin60) < raTotal ? 0 : 1;
  }
  const d7 = serasaCnpj > 0 ? 1 : 0;
  const d9 = (inadCondoconta || "").toUpperCase() === "SIM" ? 1 : 0;
  const dPmt = prazos.map(p => compO[p] >= 0.30 ? 1 : 0);
  const dRg = prazos.map(p => pmts[p].totalFinanciado < 300000 ? 0 : ((rg || "").toUpperCase() === "S" ? 0 : 1));

  const statusGeral = calcStatusGeral(d3, d5, d7, d9, dPmt, dRg);
  const statusPrazo = {};
  prazos.forEach((p, i) => { statusPrazo[p] = calcStatusPrazo(d3, d5, d7, d9, dPmt[i], dRg[i]); });

  const comiteInv = (qtdUnd < 25 || serasaCnpj > 0 || serasaCpf > 0
    || (vencidoCnpj + riscoScrCnpj) > raTotal);
  const necRg = dRg.reduce((a, b) => a + b, 0) > 0;
  const inelRisco = d5 === 1;

  return {
    mrTotal, raTotal, mrOrd, raOrd, mDesp, da,
    taxaMedia, finUnd, financRec, saldoOrd, saldoTotal, supDef,
    inad3mPct, inad12mPct, pmts, compT, compO, comiss,
    statusGeral, statusPrazo, comiteInv, necRg, inelRisco,
  };
}

window.CC = { comiteCredito, safeAvg };
