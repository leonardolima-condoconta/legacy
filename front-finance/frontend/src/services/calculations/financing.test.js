import { describe, it, expect } from 'vitest';
import { safeAvg, comiteCredito } from './financing';

describe('safeAvg', () => {
  it('averages non-zero numeric values', () => {
    expect(safeAvg(10, 20, 30)).toBe(20);
  });

  it('ignores zeros', () => {
    expect(safeAvg(10, 0, 20)).toBe(15);
  });

  it('ignores null and undefined', () => {
    expect(safeAvg(null, 10, undefined, 20)).toBe(15);
  });

  it('ignores empty strings', () => {
    expect(safeAvg('', 10, 30)).toBe(20);
  });

  it('returns 0 when all values are falsy', () => {
    expect(safeAvg(null, 0, '')).toBe(0);
  });

  it('handles a single value', () => {
    expect(safeAvg(42)).toBe(42);
  });

  it('ignores non-numeric strings (NaN)', () => {
    expect(safeAvg('abc', 10, 20)).toBe(15);
  });

  it('ignores Infinity values', () => {
    expect(safeAvg(Infinity, 10, 20)).toBe(15);
  });

  it('handles numeric strings correctly', () => {
    expect(safeAvg('10', '20', '30')).toBe(20);
  });
});

// Minimal but realistic input fixture
const BASE_INPUT = {
  rt1: 50000,
  rt2: 52000,
  rt3: 48000,
  ro1: 40000,
  ro2: 41000,
  ro3: 39000,
  dp1: 30000,
  dp2: 31000,
  dp3: 29000,
  serasaCnpj: 0,
  riscoScrCnpj: 0,
  vencidoCnpj: 0,
  serasaCpf: 0,
  qtdUnd: 60,
  inadCondoconta: 'NÃO',
  rg: 'N',
  valorAprovado: 200000,
  taxaNominalAm: 0.0155,
  spread: 0,
  carencia: '30dd',
  tipoComissao: 'ADM',
  taxaExtraStr: 'NÃO',
  inad3m: 2000,
  inad12m: 8000,
  dataContratacao: new Date('2024-01-15'),
};

describe('comiteCredito', () => {
  it('returns a result object with expected keys', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r).toHaveProperty('statusGeral');
    expect(r).toHaveProperty('pmts');
    expect(r).toHaveProperty('compO');
    expect(r).toHaveProperty('statusPrazo');
  });

  it('runs successfully when dataContratacao is null (falls back to today)', () => {
    const r = comiteCredito({ ...BASE_INPUT, dataContratacao: null });
    expect(r).toHaveProperty('statusGeral');
    expect(r.pmts[12].pmt).toBeGreaterThan(0);
  });

  it('statusPrazo[12] is INELEGÍVEL when 12m comprometimento exceeds 30%', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.statusPrazo[12]).toBe('INELEGÍVEL');
  });

  it('statusPrazo[24..60] are ELEGÍVEL for a partially eligible condo', () => {
    const r = comiteCredito(BASE_INPUT);
    for (const p of [24, 36, 48, 60]) {
      expect(r.statusPrazo[p]).toBe('ELEGÍVEL');
    }
  });

  it('statusPrazo is ELEGÍVEL for all terms when comprometimento is low', () => {
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 50000 });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.statusPrazo[p]).toBe('ELEGÍVEL');
    }
  });

  it('statusPrazo is COMITÊ INVESTIDORES when qtdUnd < 25 and comprometimento is ok', () => {
    const r = comiteCredito({ ...BASE_INPUT, qtdUnd: 20 });
    for (const p of [24, 36, 48, 60]) {
      expect(r.statusPrazo[p]).toBe('COMITÊ INVESTIDORES');
    }
  });

  it('statusPrazo is ELEGÍVEL COM RG when totalFinanciado >= 300k and rg is N', () => {
    const r = comiteCredito({
      ...BASE_INPUT,
      valorAprovado: 300000,
      ro1: 150000, ro2: 150000, ro3: 150000,
      rt1: 150000, rt2: 150000, rt3: 150000,
    });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.statusPrazo[p]).toBe('ELEGÍVEL COM RG');
    }
  });

  it('calculates mrTotal as average of rt1/rt2/rt3', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.mrTotal).toBeCloseTo((50000 + 52000 + 48000) / 3, 2);
  });

  it('returns PMT results for all 5 terms', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(Object.keys(r.pmts)).toEqual(['12', '24', '36', '48', '60']);
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.pmts[p].pmt).toBeGreaterThan(0);
    }
  });

  it('longer terms have lower PMT', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.pmts[60].pmt).toBeLessThan(r.pmts[12].pmt);
  });

  it('longer terms have higher total debt', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.pmts[60].totalDivida).toBeGreaterThan(r.pmts[12].totalDivida);
  });

  it('marks PARCIALMENTE ELEGÍVEL when short-term comprometimento exceeds 30%', () => {
    // 200k loan vs ~40k mrOrd → 12m PMT ≈ 46% comprometimento
    const r = comiteCredito(BASE_INPUT);
    expect(r.statusGeral).toBe('PARCIALMENTE ELEGÍVEL');
  });

  it('marks ELEGÍVEL for a healthy condo with a small loan', () => {
    // 50k loan keeps all terms below 30% comprometimento
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 50000 });
    expect(r.statusGeral).toBe('ELEGÍVEL');
  });

  it('marks COMITÊ INVESTIDORES when units < 25', () => {
    const r = comiteCredito({ ...BASE_INPUT, qtdUnd: 20 });
    expect(r.statusGeral).toBe('COMITÊ INVESTIDORES');
  });

  it('marks INELEGÍVEL when Serasa CNPJ has debt', () => {
    const r = comiteCredito({ ...BASE_INPUT, serasaCnpj: 5000 });
    expect(r.statusGeral).toBe('INELEGÍVEL');
  });

  it('marks INELEGÍVEL when condoconta is inadimplente', () => {
    const r = comiteCredito({ ...BASE_INPUT, inadCondoconta: 'SIM' });
    expect(r.statusGeral).toBe('INELEGÍVEL');
  });

  it('marks INELEGÍVEL when risco taken exceeds annual revenue (d5=1)', () => {
    const r = comiteCredito({
      ...BASE_INPUT,
      riscoScrCnpj: 500000,
      vencidoCnpj: 500000,
    });
    expect(r.statusGeral).toBe('INELEGÍVEL');
  });

  it('marks INELEGÍVEL when all 5 terms exceed comprometimento limit (d16=5)', () => {
    // Tiny revenue ensures every term's PMT > 30% of ordinary revenue
    const r = comiteCredito({ ...BASE_INPUT, ro1: 1000, ro2: 1000, ro3: 1000 });
    expect(r.statusGeral).toBe('INELEGÍVEL');
  });

  it('calculates saldoOrd as mrOrd minus mDesp', () => {
    const r = comiteCredito(BASE_INPUT);
    const expectedMrOrd = (40000 + 41000 + 39000) / 3;
    const expectedMDesp = (30000 + 31000 + 29000) / 3;
    expect(r.saldoOrd).toBeCloseTo(expectedMrOrd - expectedMDesp, 2);
  });

  it('marks ELEGÍVEL COM RG when all terms need RG and comprometimento is low', () => {
    // 300k loan → all terms totalFinanciado > 300k; high revenue keeps compO < 30%
    const r = comiteCredito({
      ...BASE_INPUT,
      valorAprovado: 300000,
      ro1: 150000,
      ro2: 150000,
      ro3: 150000,
      rt1: 150000,
      rt2: 150000,
      rt3: 150000,
      rg: 'N',
    });
    expect(r.statusGeral).toBe('ELEGÍVEL COM RG');
    expect(r.necRg).toBe(true);
  });

  it('marks PARCIALMENTE ELEGÍVEL COM RG when some terms need RG and some exceed comprometimento', () => {
    // 296k loan → all terms totalFinanciado > 300k; moderate revenue → 12m compO > 30%
    const r = comiteCredito({
      ...BASE_INPUT,
      valorAprovado: 296000,
      ro1: 80000,
      ro2: 80000,
      ro3: 80000,
      rt1: 80000,
      rt2: 80000,
      rt3: 80000,
      rg: 'N',
    });
    expect(r.statusGeral).toBe('PARCIALMENTE ELEGÍVEL COM RG');
  });

  it('calculates raTotal as mrTotal * 12', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.raTotal).toBeCloseTo(r.mrTotal * 12, 2);
  });

  it('calculates raOrd as mrOrd * 12', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.raOrd).toBeCloseTo(r.mrOrd * 12, 2);
  });

  it('calculates da as mDesp * 12', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.da).toBeCloseTo(r.mDesp * 12, 2);
  });

  it('calculates saldoTotal as mrTotal minus mDesp', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.saldoTotal).toBeCloseTo(r.mrTotal - r.mDesp, 2);
  });

  it('reports Superávit when saldoTotal >= 1', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.supDef).toBe('Superávit');
  });

  it('reports Déficit when expenses exceed revenue', () => {
    const r = comiteCredito({ ...BASE_INPUT, dp1: 60000, dp2: 60000, dp3: 60000 });
    expect(r.supDef).toBe('Déficit');
  });

  it('calculates inad3mPct as inad3m / mrTotal', () => {
    const r = comiteCredito(BASE_INPUT);
    const expectedMrTotal = (50000 + 52000 + 48000) / 3;
    expect(r.inad3mPct).toBeCloseTo(2000 / expectedMrTotal, 6);
  });

  it('calculates taxaMedia as mrTotal / qtdUnd', () => {
    const r = comiteCredito(BASE_INPUT);
    const expectedMrTotal = (50000 + 52000 + 48000) / 3;
    expect(r.taxaMedia).toBeCloseTo(expectedMrTotal / 60, 2);
  });

  it('calculates finUnd as valorAprovado / qtdUnd', () => {
    const r = comiteCredito(BASE_INPUT);
    expect(r.finUnd).toBeCloseTo(200000 / 60, 2);
  });

  it('calculates financRec as valorAprovado / mrTotal', () => {
    const r = comiteCredito(BASE_INPUT);
    const expectedMrTotal = (50000 + 52000 + 48000) / 3;
    expect(r.financRec).toBeCloseTo(200000 / expectedMrTotal, 4);
  });

  it('sets comiteInv=true when qtdUnd < 25', () => {
    const r = comiteCredito({ ...BASE_INPUT, qtdUnd: 20 });
    expect(r.comiteInv).toBe(true);
  });

  it('sets comiteInv=false for a clean healthy condo', () => {
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 50000 });
    expect(r.comiteInv).toBe(false);
  });

  it('sets comiteInv=true when serasaCnpj > 0', () => {
    const r = comiteCredito({ ...BASE_INPUT, serasaCnpj: 100 });
    expect(r.comiteInv).toBe(true);
  });

  it('sets inelRisco=true when risco+vencido+totalFinanciado >= raTotal', () => {
    // force d5=1 by making raTotal tiny (very low revenue)
    const r = comiteCredito({
      ...BASE_INPUT,
      rt1: 1000,
      rt2: 1000,
      rt3: 1000,
      ro1: 1000,
      ro2: 1000,
      ro3: 1000,
    });
    expect(r.inelRisco).toBe(true);
  });

  it('sets inelRisco=false for a healthy loan', () => {
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 50000 });
    expect(r.inelRisco).toBe(false);
  });

  it('sets necRg=false when all terms are below 300k totalFinanciado', () => {
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 50000 });
    expect(r.necRg).toBe(false);
  });

  it('returns ADM commission of 1.5% for all terms', () => {
    const r = comiteCredito({ ...BASE_INPUT, tipoComissao: 'ADM' });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.comiss[p]).toBeCloseTo(0.015, 4);
    }
  });

  it('returns EMBAIXADOR commission increasing with term length', () => {
    const r = comiteCredito({ ...BASE_INPUT, tipoComissao: 'Embaixador' });
    expect(r.comiss[12]).toBeCloseTo(0.015, 4);
    expect(r.comiss[60]).toBeCloseTo(0.03, 4);
    expect(r.comiss[60]).toBeGreaterThan(r.comiss[12]);
  });

  it('returns 0 commission for tipoComissao=NÃO', () => {
    const r = comiteCredito({ ...BASE_INPUT, tipoComissao: 'NÃO' });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.comiss[p]).toBe(0);
    }
  });

  it('returns Campanha Embaixador commission of 1% for all terms', () => {
    const r = comiteCredito({ ...BASE_INPUT, tipoComissao: 'Campanha Embaixador' });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.comiss[p]).toBeCloseTo(0.01, 4);
    }
  });

  it('returns Campanha ADM commission of 1% for all terms', () => {
    const r = comiteCredito({ ...BASE_INPUT, tipoComissao: 'Campanha ADM' });
    for (const p of [12, 24, 36, 48, 60]) {
      expect(r.comiss[p]).toBeCloseTo(0.01, 4);
    }
  });

  it('calculates inad12mPct as inad12m / mrTotal', () => {
    const r = comiteCredito({ ...BASE_INPUT, inad12m: 6000 });
    expect(r.inad12mPct).toBeCloseTo(6000 / r.mrTotal, 6);
  });

  it('sets necRg=true when any term totalFinanciado >= 300k and rg is N', () => {
    const r = comiteCredito({ ...BASE_INPUT, valorAprovado: 500000, rg: 'N' });
    expect(r.necRg).toBe(true);
  });

  it('sets comiteInv=true when serasaCpf > 0', () => {
    const r = comiteCredito({ ...BASE_INPUT, serasaCpf: 1000, serasaCnpj: 0 });
    expect(r.comiteInv).toBe(true);
  });

  it('sets comiteInv=true when vencidoCnpj + riscoScrCnpj exceeds raTotal', () => {
    const r = comiteCredito({
      ...BASE_INPUT,
      riscoScrCnpj: 1000000,
      vencidoCnpj: 1000000,
      serasaCnpj: 0,
      serasaCpf: 0,
    });
    expect(r.comiteInv).toBe(true);
  });

  it('60dd carencia produces a different PMT than 30dd', () => {
    const r30 = comiteCredito({ ...BASE_INPUT, carencia: '30dd' });
    const r60 = comiteCredito({ ...BASE_INPUT, carencia: '60dd' });
    expect(r60.pmts[12].pmt).not.toBeCloseTo(r30.pmts[12].pmt, 0);
  });

  it('90dd carencia produces a different PMT than 30dd', () => {
    const r30 = comiteCredito({ ...BASE_INPUT, carencia: '30dd' });
    const r90 = comiteCredito({ ...BASE_INPUT, carencia: '90dd' });
    expect(r90.pmts[12].pmt).not.toBeCloseTo(r30.pmts[12].pmt, 0);
  });

  it('unknown carencia falls back to 30-day behavior', () => {
    const r30 = comiteCredito({ ...BASE_INPUT, carencia: '30dd' });
    const rUnk = comiteCredito({ ...BASE_INPUT, carencia: 'invalid' });
    expect(rUnk.pmts[12].pmt).toBeCloseTo(r30.pmts[12].pmt, 2);
  });

  it('taxaExtraStr SIM lowers compO relative to NÃO (pmt added to denominator)', () => {
    const rNao = comiteCredito({ ...BASE_INPUT, taxaExtraStr: 'NÃO' });
    const rSim = comiteCredito({ ...BASE_INPUT, taxaExtraStr: 'SIM' });
    // With taxaExtra=true, denominator = mrOrd + pmt > mrOrd → compO is lower
    for (const p of [12, 24, 36, 48, 60]) {
      expect(rSim.compO[p]).toBeLessThan(rNao.compO[p]);
    }
  });

  it('taxaExtraStr SIM raises the d5 ineligibility threshold (harder to hit INELEGÍVEL via risco)', () => {
    // riscoScrCnpj chosen to exceed raTotal once fin60 is added (d5=1 without taxaExtra)
    // but fall inside raTotal + pmt60*12 (d5=0 with taxaExtra)
    const borderRisco = 400000;
    const rNao = comiteCredito({ ...BASE_INPUT, riscoScrCnpj: borderRisco });
    const rSim = comiteCredito({ ...BASE_INPUT, riscoScrCnpj: borderRisco, taxaExtraStr: 'SIM' });
    expect(rNao.inelRisco).toBe(true);
    expect(rSim.inelRisco).toBe(false);
  });
});
