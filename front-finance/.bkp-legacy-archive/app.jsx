// CondoSuite — Comitê de Crédito (UI)
import { useState, useEffect, useMemo, useRef } from 'react';
import { comiteCredito } from './calc.js';
import { DBStore } from './db-store.js';

// ─── Utils ───────────────────────────────────────────────────────────────
const fmtBRL = v => {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
const fmtPct = (v, dig = 2) => {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: dig, maximumFractionDigits: dig }) + "%";
};
const fmtPct4 = v => fmtPct(v, 4);
const fmtX = v => (isFinite(v) ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "x" : "—");
const fmtDate = d => d.toLocaleDateString("pt-BR");

const parseNum = s => {
  if (s === "" || s === null || s === undefined) return 0;
  if (typeof s === "number") return s;
  const cleaned = String(s).replace(/[^\d,.\-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};

const maskCNPJ = v => {
  const d = (v || "").replace(/\D/g, "").slice(0, 14);
  return d.replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
};
const maskCPF = v => {
  const d = (v || "").replace(/\D/g, "").slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
};

const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

// ─── Status pill ─────────────────────────────────────────────────────────
const STATUS_CLASS = {
  "ELEGÍVEL": "s-elegivel",
  "INELEGÍVEL": "s-inelegivel",
  "COMITÊ INVESTIDORES": "s-comite",
  "PARCIALMENTE ELEGÍVEL": "s-parcial",
  "ELEGÍVEL COM RG": "s-rg",
  "PARCIALMENTE ELEGÍVEL COM RG": "s-parcial-rg",
};
const StatusPill = ({ status, big }) => (
  <span className={`status-${big ? "badge" : "pill"} ${STATUS_CLASS[status] || ""}`}>
    <span className="dot"></span>{status}
  </span>
);

// ─── Sidebar ─────────────────────────────────────────────────────────────
const Icon = ({ name }) => {
  const props = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const map = {
    panorama: <svg {...props}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
    doc: <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>,
    calc: <svg {...props}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11"/><line x1="12" y1="11" x2="12" y2="11"/><line x1="16" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="8" y2="15"/><line x1="12" y1="15" x2="16" y2="15"/><line x1="8" y1="19" x2="8" y2="19"/><line x1="12" y1="19" x2="16" y2="19"/></svg>,
    chev: <svg {...props}><polyline points="6 9 12 15 18 9"/></svg>,
    chevL: <svg {...props}><polyline points="15 18 9 12 15 6"/></svg>,
  };
  return map[name];
};

const Sidebar = () => (
  <aside className="sidebar">
    <div className="sidebar-brand">CondoSuite</div>
    <div className="sidebar-section">
      <span>Documentos</span><span className="chev"><Icon name="chev"/></span>
    </div>
    <nav className="sidebar-nav">
      <a className="nav-item"><Icon name="panorama"/><span>Panorama Geral</span></a>
      <a className="nav-item"><Icon name="doc"/><span>Gestão de Documentação</span></a>
    </nav>
    <div className="sidebar-section" style={{marginTop: 8}}>
      <span>Crédito</span><span className="chev"><Icon name="chev"/></span>
    </div>
    <nav className="sidebar-nav">
      <a className="nav-item active"><Icon name="calc"/><span>Comitê de Crédito</span></a>
      <a className="nav-item" href="/Base de Financiamentos.html"><Icon name="calc"/><span>Base de Financiamentos</span></a>
    </nav>
    <div className="sidebar-foot"><Icon name="chevL"/><span>Recolher</span></div>
  </aside>
);

const Topbar = () => (
  <div className="topbar">
    <div className="user-chip">
      <div className="user-avatar">LD</div>
      <span>Leonardo de <span className="user-name">Lima</span></span>
      <Icon name="chev"/>
    </div>
  </div>
);

// ─── Field components ────────────────────────────────────────────────────
const Field = ({ label, required, children, hint, span }) => (
  <div className="field" style={span ? { gridColumn: `span ${span}` } : undefined}>
    <label>{label}{required && <span className="req">*</span>}</label>
    {children}
    {hint && <div className="hint">{hint}</div>}
  </div>
);

const TextField = ({ value, onChange, required, error, ...rest }) => (
  <input
    type="text"
    value={value ?? ""}
    onChange={e => onChange(e.target.value)}
    className={required && !value ? "error" : ""}
    {...rest}
  />
);

const MoneyField = ({ value, onChange, allowNegative = false, ...rest }) => {
  const [local, setLocal] = useState(value === 0 || value ? String(value).replace(".", ",") : "");
  useEffect(() => {
    // keep in sync if outer changes (e.g. reset)
    if (parseNum(local) !== Number(value)) {
      setLocal(value === 0 ? "" : (value ? String(value).replace(".", ",") : ""));
    }
    // eslint-disable-next-line
  }, [value]);
  return (
    <input
      type="text"
      inputMode="decimal"
      value={local}
      onChange={e => {
        let v = e.target.value;
        if (!allowNegative) v = v.replace(/-/g, "");
        v = v.replace(/[^\d,.\-]/g, "");
        setLocal(v);
        onChange(parseNum(v));
      }}
      onBlur={() => {
        const n = parseNum(local);
        if (n === 0 && local === "") return;
        setLocal(n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      }}
      onFocus={() => {
        const n = parseNum(local);
        setLocal(n ? String(n).replace(".", ",") : "");
      }}
      placeholder="0,00"
      {...rest}
    />
  );
};

const PctField = ({ value, onChange, ...rest }) => {
  // value is decimal (0.024). UI shows 2,4
  const [local, setLocal] = useState(value ? (value * 100).toString().replace(".", ",") : "");
  useEffect(() => {
    const expected = value ? (value * 100).toString().replace(".", ",") : "";
    if (parseNum(local) !== Number((value * 100).toFixed(6))) setLocal(expected);
    // eslint-disable-next-line
  }, [value]);
  return (
    <input
      type="text"
      inputMode="decimal"
      value={local}
      onChange={e => {
        const v = e.target.value.replace(/[^\d,.\-]/g, "");
        setLocal(v);
        onChange(parseNum(v) / 100);
      }}
      placeholder="0,00"
      {...rest}
    />
  );
};

const Select = ({ value, onChange, options, required }) => (
  <select
    value={value ?? ""}
    onChange={e => onChange(e.target.value)}
    className={required && !value ? "error" : ""}
  >
    <option value="" disabled>Selecione…</option>
    {options.map(o => typeof o === "string"
      ? <option key={o} value={o}>{o}</option>
      : <option key={o.value} value={o.value}>{o.label}</option>)}
  </select>
);

// ─── Initial state (caso de teste do .py) ────────────────────────────────
const INITIAL = {
  dataAnalise: new Date(),
  nomeCondominio: "",
  cnpj: "",
  sindico: "",
  cpfSindico: "",
  dataImplantacao: "",
  uf: "",
  qtdUnd: 25,
  rg: "S",
  inadCondoconta: "NÃO",

  rt1: 0, rt2: 0, rt3: 0,
  ro1: 0, ro2: 0, ro3: 0,
  dp1: 0, dp2: 0, dp3: 0,

  serasaCnpj: 0, riscoScrCnpj: 0, vencidoCnpj: 0, dividaAtivaCnpj: 0, poloPassivoCnpj: 0,
  serasaCpf: 0, riscoScrCpf: 0, vencidoCpf: 0, poloPassivoCpf: 0,

  inad3m: 0, inad12m: 0,
  saldoBanco: 0, dataSaldoBanco: "",

  valorSolicitado: 0,
  valorAprovado: 0,
  taxaNominalAm: 0.024,
  spread: 0.07,
  carencia: "30dd",
  tipoComissao: "NÃO",
  taxaExtraStr: "SIM",
  possuiOrcamento: "S",
  finalidade: "",
};

// ─── Toast ───────────────────────────────────────────────────────────────
const Toast = ({ type, msg, start, onClose }) => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => {
      const e = Date.now() - start;
      setElapsed(e);
      if (e >= 10000) { clearInterval(iv); onClose(); }
    }, 50);
    return () => clearInterval(iv);
  }, [start, onClose]);

  const pct = Math.max(0, 1 - elapsed / 10000);
  const isErr = type === 'error';
  const bg = isErr ? '#fef2f2' : '#f0fdf4';
  const border = isErr ? '#fecaca' : '#bbf7d0';
  const barColor = isErr ? '#dc2626' : '#16a34a';
  const textColor = isErr ? '#991b1b' : '#14532d';
  const iconColor = isErr ? '#dc2626' : '#16a34a';

  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      width: 380, background: bg, border: `1px solid ${border}`,
      borderRadius: 8, overflow: 'hidden',
      boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
      animation: 'toast-in 0.3s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px 10px' }}>
        <span style={{ fontSize: 18, lineHeight: 1, color: iconColor, flexShrink: 0 }}>
          {isErr ? '✕' : '✓'}
        </span>
        <div style={{ flex: 1, fontSize: 13, color: textColor, lineHeight: 1.4 }}>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>{isErr ? 'Erro' : 'Sucesso'}</div>
          {msg}
        </div>
        <button onClick={onClose} style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 2,
          color: textColor, opacity: 0.6, fontSize: 16, lineHeight: 1,
        }}>×</button>
      </div>
      <div style={{
        height: 3, background: barColor, transition: 'width 50ms linear',
        width: `${pct * 100}%`, borderRadius: '0 0 0 8px',
      }}></div>
      <style>{`@keyframes toast-in { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }`}</style>
    </div>
  );
};

// ─── App ────────────────────────────────────────────────────────────────
function App() {
  const [s, setS] = useState(INITIAL);
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));

  // Debounced result
  const [result, setResult] = useState(null);
  const tRef = useRef(null);
  useEffect(() => {
    clearTimeout(tRef.current);
    tRef.current = setTimeout(() => {
      try {
        const r = comiteCredito({
          rt1: s.rt1, rt2: s.rt2, rt3: s.rt3,
          ro1: s.ro1, ro2: s.ro2, ro3: s.ro3,
          dp1: s.dp1, dp2: s.dp2, dp3: s.dp3,
          serasaCnpj: s.serasaCnpj, riscoScrCnpj: s.riscoScrCnpj,
          vencidoCnpj: s.vencidoCnpj, dividaAtivaCnpj: s.dividaAtivaCnpj,
          poloPassivoCnpj: s.poloPassivoCnpj,
          serasaCpf: s.serasaCpf, riscoScrCpf: s.riscoScrCpf,
          vencidoCpf: s.vencidoCpf, poloPassivoCpf: s.poloPassivoCpf,
          qtdUnd: Number(s.qtdUnd) || 0,
          inadCondoconta: s.inadCondoconta, rg: s.rg,
          valorSolicitado: s.valorSolicitado, valorAprovado: s.valorAprovado,
          taxaNominalAm: s.taxaNominalAm, spread: s.spread,
          carencia: s.carencia, tipoComissao: s.tipoComissao,
          taxaExtraStr: s.taxaExtraStr,
          inad3m: s.inad3m, inad12m: s.inad12m,
          dataContratacao: s.dataAnalise,
        });
        setResult(r);
      } catch (e) { console.error(e); setResult(null); }
    }, 300);
    return () => clearTimeout(tRef.current);
  }, [s]);

  const r = result;
  const prazos = [12, 24, 36, 48, 60];

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // {type: 'success'|'error', msg: '...'}
  const toastTimer = useRef(null);

  const showToast = (type, msg) => {
    clearTimeout(toastTimer.current);
    setToast({ type, msg, start: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 10000);
  };

  const handleSave = async () => {
    if (!s.nomeCondominio || !s.cnpj || !r) {
      showToast('error', 'Preencha ao menos Nome do Condomínio e CNPJ.');
      return;
    }
    setSaving(true);
    try {
      const db = await DBStore.initDB();
      const prazos = [12, 24, 36, 48, 60];
      const data = {
        mesAno: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString().slice(0, 10),
        condominio: s.nomeCondominio,
        cnpj: s.cnpj,
        uf: s.uf,
        implantacao: s.dataImplantacao || null,
        rg: s.rg,
        unidades: Number(s.qtdUnd) || 0,
        inad3m: s.inad3m || 0,
        inad12m: s.inad12m || 0,
        inad3mPct: r.inad3mPct || 0,
        inad12mPct: r.inad12mPct || 0,
        inadCondoconta: s.inadCondoconta,
        taxaMedia: r.taxaMedia || 0,
        receitaTotalMedia: r.mrTotal || 0,
        receitaOrdMedia: r.mrOrd || 0,
        despesasMedia: r.mDesp || 0,
        solicitado: s.valorSolicitado || 0,
        aprovado: s.valorAprovado || 0,
        taxaExtra: s.taxaExtraStr,
        carencia: parseInt(s.carencia) || 30,
        taxaNominal: s.taxaNominalAm || 0,
        spread: s.spread || 0,
        comissao: s.tipoComissao || '',
        finalidade: s.finalidade || '',
        orcamento: s.possuiOrcamento || '',
        financRec: r.financRec || 0,
        // Receitas/Despesas mês a mês
        rt1: s.rt1, rt2: s.rt2, rt3: s.rt3, raTotal: r.raTotal,
        ro1: s.ro1, ro2: s.ro2, ro3: s.ro3, raOrd: r.raOrd,
        dp1: s.dp1, dp2: s.dp2, dp3: s.dp3, da: r.da,
        saldoTotal: r.saldoTotal, saldoOrd: r.saldoOrd,
        // Compliance
        serasaCnpj: s.serasaCnpj, riscoScrCnpj: s.riscoScrCnpj,
        vencidoCnpj: s.vencidoCnpj, dividaAtivaCnpj: s.dividaAtivaCnpj,
        poloPassivoCnpj: s.poloPassivoCnpj,
        serasaCpf: s.serasaCpf, riscoScrCpf: s.riscoScrCpf,
        vencidoCpf: s.vencidoCpf, poloPassivoCpf: s.poloPassivoCpf,
        sindico: s.sindico, cpfSindico: s.cpfSindico,
        // PMTs
        pmt12: r.pmts[12].pmt, cet12: r.pmts[12].cetAm, pmtRec12: r.compT[12], vf12: r.pmts[12].totalFinanciado,
        pmt24: r.pmts[24].pmt, cet24: r.pmts[24].cetAm, pmtRec24: r.compT[24], vf24: r.pmts[24].totalFinanciado,
        pmt36: r.pmts[36].pmt, cet36: r.pmts[36].cetAm, pmtRec36: r.compT[36], vf36: r.pmts[36].totalFinanciado,
        pmt48: r.pmts[48].pmt, cet48: r.pmts[48].cetAm, pmtRec48: r.compT[48], vf48: r.pmts[48].totalFinanciado,
        pmt60: r.pmts[60].pmt, cet60: r.pmts[60].cetAm, pmtRec60: r.compT[60], vf60: r.pmts[60].totalFinanciado,
      };
      const newId = DBStore.insertSimulacao(db, data);
      await DBStore.persistDB(db);
      showToast('success', `Simulação #${newId} salva com sucesso na base de financiamentos.`);
    } catch (e) {
      console.error(e);
      showToast('error', 'Erro ao salvar: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const negCls = v => (v < 0 ? "neg" : "");
  const supCls = (r?.supDef === "Superávit") ? "pos" : "neg";

  return (
    <div className="app">
      <Sidebar/>
      <div className="main">
        <Topbar/>
        <div className="page">
          <div className="page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div>
              <h1 className="page-title">Comitê de Crédito</h1>
              <p className="page-sub">Calculadora de elegibilidade para financiamento de condomínios</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0, paddingTop: 2 }}>
              <button className="btn" onClick={() => { setS(INITIAL); showToast('success', 'Formulário limpo com sucesso.'); }}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
                Limpar
              </button>
              <a href="/Base de Financiamentos.html" className="btn" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                Ver Base
              </a>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                {saving ? "Salvando…" : "Salvar Simulação"}
              </button>
            </div>
          </div>

          {/* Toast */}
          {toast && <Toast type={toast.type} msg={toast.msg} start={toast.start} onClose={() => setToast(null)}/>}

          {/* SEÇÃO 1 */}
          <div className="section">
            <div className="section-head"><div className="num">1</div><div className="title">Informações Gerais</div></div>
            <div className="section-body">
              <div className="grid grid-4">
                <Field label="Data da Análise">
                  <input type="text" readOnly className="readonly" value={fmtDate(s.dataAnalise)}/>
                </Field>
                <Field label="Nome do Condomínio" required span={2}>
                  <TextField value={s.nomeCondominio} onChange={v => set("nomeCondominio", v.slice(0, 200))} required/>
                </Field>
                <Field label="CNPJ" required>
                  <TextField value={s.cnpj} onChange={v => set("cnpj", maskCNPJ(v))} required placeholder="00.000.000/0000-00"/>
                </Field>
                <Field label="Síndico" required span={2}>
                  <TextField value={s.sindico} onChange={v => set("sindico", v.slice(0, 200))} required/>
                </Field>
                <Field label="CPF Síndico" required>
                  <TextField value={s.cpfSindico} onChange={v => set("cpfSindico", maskCPF(v))} required placeholder="000.000.000-00"/>
                </Field>
                <Field label="Data Implantação">
                  <input type="date" value={s.dataImplantacao} onChange={e => set("dataImplantacao", e.target.value)}/>
                </Field>
                <Field label="Estado/UF" required>
                  <Select value={s.uf} onChange={v => set("uf", v)} options={UFS} required/>
                </Field>
                <Field label="Qtd. Unidades" required>
                  <input type="number" min="1" step="1" value={s.qtdUnd}
                    onChange={e => set("qtdUnd", Math.max(1, parseInt(e.target.value || "1", 10)))}/>
                </Field>
                <Field label="Possui RG?" required>
                  <Select value={s.rg} onChange={v => set("rg", v)} options={["S","N"]} required/>
                </Field>
                <Field label="Inadimplência CondoConta" required>
                  <Select value={s.inadCondoconta} onChange={v => set("inadCondoconta", v)} options={["SIM","NÃO"]} required/>
                </Field>
              </div>
            </div>
          </div>

          {/* SEÇÃO 2 */}
          <div className="section">
            <div className="section-head"><div className="num">2</div><div className="title">Receitas e Despesas (3 meses)</div></div>
            <div className="section-body">
              <div className="rd6">
                {/* Linha Mês 1 */}
                <div className="rd6-k">Mês 1</div>
                <MoneyField value={s.rt1} onChange={v => set("rt1", v)}/>
                <div className="rd6-k">Mês 1</div>
                <MoneyField value={s.ro1} onChange={v => set("ro1", v)}/>
                <div className="rd6-k">Mês 1</div>
                <MoneyField value={s.dp1} onChange={v => set("dp1", v)}/>

                {/* Linha Mês 2 */}
                <div className="rd6-k">Mês 2</div>
                <MoneyField value={s.rt2} onChange={v => set("rt2", v)}/>
                <div className="rd6-k">Mês 2</div>
                <MoneyField value={s.ro2} onChange={v => set("ro2", v)}/>
                <div className="rd6-k">Mês 2</div>
                <MoneyField value={s.dp2} onChange={v => set("dp2", v)}/>

                {/* Linha Mês 3 */}
                <div className="rd6-k">Mês 3</div>
                <MoneyField value={s.rt3} onChange={v => set("rt3", v)}/>
                <div className="rd6-k">Mês 3</div>
                <MoneyField value={s.ro3} onChange={v => set("ro3", v)}/>
                <div className="rd6-k">Mês 3</div>
                <MoneyField value={s.dp3} onChange={v => set("dp3", v)}/>

                {/* Linha Médias */}
                <div className="rd6-k strong">MÉDIA RECEITA TOTAL</div>
                <div className="rd6-v">{fmtBRL(r?.mrTotal)}</div>
                <div className="rd6-k strong">MÉDIA RECEITA ORDINÁRIA</div>
                <div className="rd6-v">{fmtBRL(r?.mrOrd)}</div>
                <div className="rd6-k strong">MÉDIA DESPESAS</div>
                <div className="rd6-v">{fmtBRL(r?.mDesp)}</div>

                {/* Linha Anuais */}
                <div className="rd6-k strong">RECEITA TOTAL ANUAL</div>
                <div className="rd6-v">{fmtBRL(r?.raTotal)}</div>
                <div className="rd6-k strong">RECEITA ORDINÁRIA ANUAL</div>
                <div className="rd6-v">{fmtBRL(r?.raOrd)}</div>
                <div className="rd6-k strong">DESPESA ANUAL</div>
                <div className="rd6-v">{fmtBRL(r?.da)}</div>
              </div>

              {/* Linha 6 — Saldos + Resultado (banda destacada) */}
              <div className="rd6 rd6-foot">
                <div className="rd6-k strong">SALDO TOTAL</div>
                <div className={`rd6-v ${negCls(r?.saldoTotal)}`}>{fmtBRL(r?.saldoTotal)}</div>
                <div className="rd6-k strong">SALDO ORDIN.</div>
                <div className={`rd6-v ${negCls(r?.saldoOrd)}`}>{fmtBRL(r?.saldoOrd)}</div>
                <div className="rd6-k strong">Resultado</div>
                <div className={`rd6-v ${supCls}`}>{r?.supDef || "—"}</div>
              </div>
            </div>
          </div>

          {/* SEÇÃO 3 */}
          <div className="section">
            <div className="section-head"><div className="num">3</div><div className="title">Consultas de Crédito</div></div>
            <div className="section-body">
              <div className="grid grid-2">
                <div>
                  <div className="subsection-head">Consultas CNPJ</div>
                  <div className="grid grid-2">
                    <Field label="Valor Serasa CNPJ" required><MoneyField value={s.serasaCnpj} onChange={v => set("serasaCnpj", v)}/></Field>
                    <Field label="Risco SCR CNPJ" required><MoneyField value={s.riscoScrCnpj} onChange={v => set("riscoScrCnpj", v)}/></Field>
                    <Field label="Vencido/Prejuízo CNPJ" required><MoneyField value={s.vencidoCnpj} onChange={v => set("vencidoCnpj", v)}/></Field>
                    <Field label="Dív. Ativa / Risco Pré-Existente" required><MoneyField value={s.dividaAtivaCnpj} onChange={v => set("dividaAtivaCnpj", v)}/></Field>
                    <Field label="Polo Passivo CNPJ" required span={2}><MoneyField value={s.poloPassivoCnpj} onChange={v => set("poloPassivoCnpj", v)}/></Field>
                  </div>
                </div>
                <div>
                  <div className="subsection-head">Consultas CPF</div>
                  <div className="grid grid-2">
                    <Field label="Valor Serasa CPF" required><MoneyField value={s.serasaCpf} onChange={v => set("serasaCpf", v)}/></Field>
                    <Field label="Risco SCR CPF" required><MoneyField value={s.riscoScrCpf} onChange={v => set("riscoScrCpf", v)}/></Field>
                    <Field label="Vencido/Prejuízo CPF" required><MoneyField value={s.vencidoCpf} onChange={v => set("vencidoCpf", v)}/></Field>
                    <Field label="Polo Passivo CPF" required><MoneyField value={s.poloPassivoCpf} onChange={v => set("poloPassivoCpf", v)}/></Field>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SEÇÃO 4 */}
          <div className="section">
            <div className="section-head"><div className="num">4</div><div className="title">Inadimplência</div></div>
            <div className="section-body">
              <div className="grid grid-4">
                <Field label="Inadimplência 3M (R$)" required><MoneyField value={s.inad3m} onChange={v => set("inad3m", v)}/></Field>
                <Field label="Inadimplência 12M (R$)" required><MoneyField value={s.inad12m} onChange={v => set("inad12m", v)}/></Field>
                <Field label="Saldo Banco"><MoneyField value={s.saldoBanco} onChange={v => set("saldoBanco", v)}/></Field>
                <Field label="Data Saldo Banco">
                  <input type="date" value={s.dataSaldoBanco} onChange={e => set("dataSaldoBanco", e.target.value)}/>
                </Field>
                <Field label="Inadimplência 3M (%)">
                  <div className="calc-val">{fmtPct(r?.inad3mPct)}</div>
                </Field>
                <Field label="Inadimplência 12M (%)">
                  <div className="calc-val">{fmtPct(r?.inad12mPct)}</div>
                </Field>
              </div>
            </div>
          </div>

          {/* SEÇÃO 5 */}
          <div className="section">
            <div className="section-head"><div className="num">5</div><div className="title">Parâmetros do Financiamento</div></div>
            <div className="section-body">
              <div className="grid grid-4">
                <Field label="Valor Solicitado" required><MoneyField value={s.valorSolicitado} onChange={v => set("valorSolicitado", v)}/></Field>
                <Field label="Valor Aprovado" required><MoneyField value={s.valorAprovado} onChange={v => set("valorAprovado", v)}/></Field>
                <Field label="Taxa Nominal a.m. (%)" required><PctField value={s.taxaNominalAm} onChange={v => set("taxaNominalAm", v)}/></Field>
                <Field label="Spread (%)" required><PctField value={s.spread} onChange={v => set("spread", v)}/></Field>
                <Field label="Carência" required><Select value={s.carencia} onChange={v => set("carencia", v)} options={["30dd","60dd","90dd"]} required/></Field>
                <Field label="Comissionamento" required>
                  <Select value={s.tipoComissao} onChange={v => set("tipoComissao", v)}
                    options={["Embaixador","ADM","Campanha Embaixador","Campanha ADM","NÃO"]} required/>
                </Field>
                <Field label="Necessário Taxa Extra" required><Select value={s.taxaExtraStr} onChange={v => set("taxaExtraStr", v)} options={["SIM","NÃO"]} required/></Field>
                <Field label="Possui Orçamento" required><Select value={s.possuiOrcamento} onChange={v => set("possuiOrcamento", v)} options={["S","N"]} required/></Field>
                <Field label="Finalidade" span={4}>
                  <textarea rows="2" value={s.finalidade}
                    onChange={e => set("finalidade", e.target.value.slice(0,500))}/>
                </Field>
                <Field label="Taxa Média (cond/und)"><div className="calc-val">{fmtBRL(r?.taxaMedia)}</div></Field>
                <Field label="Financ./Unidade"><div className="calc-val">{fmtBRL(r?.finUnd)}</div></Field>
                <Field label="Financ./Receita"><div className="calc-val">{fmtX(r?.financRec)}</div></Field>
              </div>
            </div>
          </div>

          {/* SEÇÃO 6 */}
          <div className="section">
            <div className="section-head"><div className="num">6</div><div className="title">Resultados por Prazo</div></div>
            <div className="section-body" style={{padding: 0, overflowX: "auto"}}>
              <table className="results">
                <thead>
                  <tr>
                    <th>Prazo</th>
                    <th>Prestação (PMT)</th>
                    <th>CET a.m.</th>
                    <th>CET a.a.</th>
                    <th>Total Financiado</th>
                    <th>Compr. Receita Total</th>
                    <th>Compr. Receita Ord.</th>
                    <th>Comissão</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {prazos.map(p => {
                    const pmt = r?.pmts?.[p];
                    const cT = r?.compT?.[p];
                    const cO = r?.compO?.[p];
                    const co = r?.comiss?.[p];
                    const st = r?.statusPrazo?.[p];
                    return (
                      <tr key={p}>
                        <td className="prazo">{p}m</td>
                        <td>{fmtBRL(pmt?.pmt)}</td>
                        <td>{pmt?.cetAm != null && pmt.cetAm <= 10 ? fmtPct4(pmt.cetAm) : "—"}</td>
                        <td>{pmt?.cetAm != null && pmt.cetAm <= 10 && pmt?.cetAa != null ? fmtPct(pmt.cetAa) : "—"}</td>
                        <td>{fmtBRL(pmt?.totalFinanciado)}</td>
                        <td className={cT >= 0.30 ? "bad" : "good"}>{fmtPct(cT)}</td>
                        <td className={cO >= 0.30 ? "bad" : "good"}>{fmtPct(cO)}</td>
                        <td>{fmtPct(co)}</td>
                        <td style={{textAlign: "left"}}>{st && <StatusPill status={st}/>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* SEÇÃO 7 */}
          <div className="section">
            <div className="section-head"><div className="num">7</div><div className="title">Status Consolidado</div></div>
            <div className="section-body">
              <div className="status-block">
                <div className="lbl">Status Geral de Elegibilidade</div>
                {r?.statusGeral && <StatusPill status={r.statusGeral} big/>}
              </div>

              {r?.comiteInv && (
                <div className="alert alert-amber">
                  <span className="icon">⚠</span>
                  <div><strong>COMITÊ INVESTIDORES</strong> — Caso requer análise pelo comitê de investidores (unidades &lt; 25, Serasa positivo ou risco tomado &gt; receita anual).</div>
                </div>
              )}
              {r?.necRg && (
                <div className="alert alert-amber">
                  <span className="icon">⚠</span>
                  <div><strong>NECESSÁRIO RG</strong> — Pelo menos um prazo possui Total Financiado ≥ R$ 300.000 e o condomínio não possui RG.</div>
                </div>
              )}
              {r?.inelRisco && (
                <div className="alert alert-red">
                  <span className="icon">🚫</span>
                  <div><strong>INELEGÍVEL — RISCO TOMADO MAIOR QUE A RECEITA ANUAL</strong> — A soma do risco SCR + vencido/prejuízo + total financiado supera a receita anual.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
