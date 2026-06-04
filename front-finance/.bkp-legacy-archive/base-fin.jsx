// Base de Financiamentos — UI Component
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { DBStore } from './db-store.js';

// ─── Formatters ──────────────────────────────────────────────────────────
const fmtBRL = v => {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
const fmtPct = v => {
  if (v === null || v === undefined || v === "" || v === "-") return "—";
  if (typeof v === "string") return v;
  if (!isFinite(v)) return "—";
  return (v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
};
const fmtDate = v => {
  if (!v) return "—";
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) {
    const [y, m, d] = v.split(/[-T]/);
    return `${d}/${m}/${y}`;
  }
  return v;
};
const parseNumBR = v => {
  if (v === null || v === undefined || v === "" || v === "-") return null;
  if (typeof v === "number") return v;
  const s = String(v).trim();
  if (s === "-" || s === "Nada Consta" || s.toUpperCase() === "NULL") return null;
  // Handle "1.234,56" or "1234.56" or "1234,56"
  const cleaned = s.replace(/[^\d,.\-]/g, "");
  // If has comma and dot, determine which is decimal
  if (cleaned.includes(",") && cleaned.includes(".")) {
    // "1.234,56" → 1234.56
    return parseFloat(cleaned.replace(/\./g, "").replace(",", "."));
  }
  if (cleaned.includes(",")) {
    return parseFloat(cleaned.replace(",", "."));
  }
  return parseFloat(cleaned);
};

// ─── Indicator logic ─────────────────────────────────────────────────────
const hasValue = v => {
  if (v === null || v === undefined || v === "" || v === "-" || v === "Nada Consta") return false;
  const n = parseNumBR(v);
  return n !== null && n > 0;
};

const parecerColor = p => {
  if (!p) return "gray";
  const u = p.trim().toLowerCase();
  if (u === "aprovado") return "green";
  if (u === "reprovado") return "red";
  if (u.includes("parcial")) return "amber";
  if (u === "simulação" || u === "simulacao") return "blue";
  if (u === "cancelado") return "gray";
  return "gray";
};

const saldoColor = v => {
  const n = parseNumBR(v);
  if (n === null) return "gray";
  return n >= 0 ? "green" : "red";
};

const inadColor = pct => {
  if (!pct && pct !== 0) return "gray";
  const s = String(pct).replace(",", ".").replace("%", "");
  const n = parseFloat(s);
  if (isNaN(n)) return "gray";
  if (n < 5) return "green";
  if (n <= 10) return "amber";
  return "red";
};

const complianceColor = v => {
  return hasValue(v) ? "red" : "green";
};

const rgColor = v => {
  if (!v) return "gray";
  return v.trim().toUpperCase() === "S" ? "green" : "red";
};

const inadCondoColor = v => {
  if (v === null || v === undefined) return "gray";
  return (v === 1 || v === true || String(v).toUpperCase() === "SIM" || String(v) === "1") ? "red" : "green";
};

// ─── Dot component ───────────────────────────────────────────────────────
const Dot = ({ color, size = 10, tooltip }) => {
  const colorMap = {
    green: "#16a34a", red: "#dc2626", amber: "#d97706",
    blue: "#2563eb", gray: "#9ca3af", purple: "#7c3aed",
  };
  return (
    <span title={tooltip || ""} style={{
      display: "inline-block", width: size, height: size, borderRadius: "50%",
      background: colorMap[color] || colorMap.gray, flexShrink: 0,
    }}></span>
  );
};

// ─── Sidebar ─────────────────────────────────────────────────────────────
const SidebarIcon = ({ name }) => {
  const p = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const map = {
    grid: <svg {...p}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
    doc: <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>,
    calc: <svg {...p}><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11"/><line x1="12" y1="11" x2="12" y2="11"/><line x1="16" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="8" y2="15"/></svg>,
    list: <svg {...p}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    chev: <svg {...p}><polyline points="6 9 12 15 18 9"/></svg>,
    chevL: <svg {...p}><polyline points="15 18 9 12 15 6"/></svg>,
    chevR: <svg {...p}><polyline points="9 18 15 12 9 6"/></svg>,
    chevD: <svg {...p}><polyline points="6 9 12 15 18 9"/></svg>,
    search: <svg {...p}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  };
  return map[name] || null;
};

const baseSidebar = () => (
  <aside className="sidebar">
    <div className="sidebar-brand">CondoSuite</div>
    <div className="sidebar-section"><span>Documentos</span><span className="chev"><SidebarIcon name="chev"/></span></div>
    <nav className="sidebar-nav">
      <a className="nav-item" href="#"><SidebarIcon name="grid"/><span>Panorama Geral</span></a>
      <a className="nav-item" href="#"><SidebarIcon name="doc"/><span>Gestão de Documentação</span></a>
    </nav>
    <div className="sidebar-section" style={{marginTop: 8}}><span>Crédito</span><span className="chev"><SidebarIcon name="chev"/></span></div>
    <nav className="sidebar-nav">
      <a className="nav-item" href="/Comite de Credito.html"><SidebarIcon name="calc"/><span>Comitê de Crédito</span></a>
      <a className="nav-item active"><SidebarIcon name="list"/><span>Base de Financiamentos</span></a>
    </nav>
    <div className="sidebar-foot"><SidebarIcon name="chevL"/><span>Recolher</span></div>
  </aside>
);

const baseTopbar = () => (
  <div className="topbar">
    <div className="user-chip">
      <div className="user-avatar">LD</div>
      <span>Leonardo de <span className="user-name">Lima</span></span>
      <SidebarIcon name="chev"/>
    </div>
  </div>
);

// ─── Drill-down detail ──────────────────────────────────────────────────
const DetailRow = ({ label, value, color }) => (
  <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8, padding: "4px 0", fontSize: 12.5, borderBottom: "1px solid var(--border)" }}>
    <span style={{ color: "var(--text-3)", fontWeight: 500 }}>{label}</span>
    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
      {color && <Dot color={color} size={8}/>}
      <span>{value ?? "—"}</span>
    </span>
  </div>
);

const DrillDown = ({ row, cond, info, sind }) => {
  const sectionStyle = { marginBottom: 14 };
  const headStyle = { fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", color: "var(--text-3)", marginBottom: 6, paddingBottom: 4, borderBottom: "1px solid var(--border-strong)" };

  return (
    <div style={{ padding: "16px 20px", background: "var(--muted-bg)", borderTop: "1px solid var(--border)" }}>
      {/* Parecer */}
      {row.parecer_credito && (
        <div style={sectionStyle}>
          <div style={headStyle}>Parecer de Crédito</div>
          <div style={{ fontSize: 12, whiteSpace: "pre-wrap", color: "var(--text-2)", maxHeight: 200, overflow: "auto", background: "#fff", padding: 10, borderRadius: 5, border: "1px solid var(--border)" }}>
            {row.parecer_credito}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {/* Col 1 — Informações Gerais */}
        <div>
          <div style={headStyle}>Informações Gerais</div>
          <DetailRow label="Condomínio" value={row.condominio}/>
          <DetailRow label="CNPJ" value={row.cnpj}/>
          <DetailRow label="UF" value={row.uf}/>
          <DetailRow label="Implantação" value={fmtDate(row.implantacao_condominio)}/>
          <DetailRow label="Unidades" value={row.unidades}/>
          <DetailRow label="Possui RG?" value={row.possui_rg} color={rgColor(row.possui_rg)}/>
          <DetailRow label="Inad. CondoConta" value={row.inadimplente_condoconta ? "SIM" : "NÃO"} color={inadCondoColor(row.inadimplente_condoconta)}/>
          <DetailRow label="Taxa Média" value={row.taxa_media ? fmtBRL(parseNumBR(row.taxa_media)) : "—"}/>
          <DetailRow label="Finalidade" value={row.finalidade}/>
          <DetailRow label="Solicitado" value={fmtBRL(parseNumBR(row.solicitado))}/>
          <DetailRow label="Aprovado" value={fmtBRL(parseNumBR(row.aprovado))}/>
          {parseNumBR(row.declinado) > 0 && <DetailRow label="Declinado" value={fmtBRL(parseNumBR(row.declinado))}/>}
          <DetailRow label="Carência" value={row.carencia ? row.carencia + "dd" : "—"}/>
          <DetailRow label="Fin./Receita" value={row.financiamento_receita ? row.financiamento_receita + "x" : "—"}/>
        </div>

        {/* Col 2 — Compliance */}
        <div>
          <div style={headStyle}>Compliance CNPJ</div>
          <DetailRow label="Serasa CNPJ" value={info?.serasa_cnpj} color={complianceColor(info?.serasa_cnpj)}/>
          <DetailRow label="SCR CNPJ" value={info?.scr_cnpj} color={complianceColor(info?.scr_cnpj)}/>
          <DetailRow label="SCR Vencido CNPJ" value={info?.scr_cnpj_vencido != null ? fmtBRL(info.scr_cnpj_vencido) : "—"} color={info?.scr_cnpj_vencido > 0 ? "red" : "green"}/>
          <DetailRow label="Dívida Ativa" value={info?.divida_ativa_risco} color={complianceColor(info?.divida_ativa_risco)}/>
          <DetailRow label="VADU Polo Passivo" value={info?.vadu_cnpj_polo_passivo} color={complianceColor(info?.vadu_cnpj_polo_passivo)}/>

          <div style={{ ...headStyle, marginTop: 14 }}>Compliance CPF — {sind?.nome || "—"}</div>
          <DetailRow label="CPF" value={sind?.cpf}/>
          <DetailRow label="Serasa CPF" value={sind?.serasa_cpf} color={complianceColor(sind?.serasa_cpf)}/>
          <DetailRow label="SCR CPF" value={sind?.scr_cpf} color={complianceColor(sind?.scr_cpf)}/>
          <DetailRow label="SCR Vencido CPF" value={sind?.scr_cpf_vencido != null ? fmtBRL(sind.scr_cpf_vencido) : "—"} color={sind?.scr_cpf_vencido > 0 ? "red" : "green"}/>
          <DetailRow label="VADU CPF" value={sind?.vadu_cpf_polo_passivo} color={complianceColor(sind?.vadu_cpf_polo_passivo)}/>
          <DetailRow label="RFB Síndico" value={sind?.rfb_sindico}/>
          <DetailRow label="Endivid./Receita" value={sind?.endividamento_receita != null ? fmtPct(sind.endividamento_receita) : "—"}/>
        </div>

        {/* Col 3 — Financeiras + Condições */}
        <div>
          <div style={headStyle}>Receitas e Despesas</div>
          <DetailRow label="Receita Ord. Média" value={fmtBRL(parseNumBR(row.receita_ordinaria_media))}/>
          <DetailRow label="Despesas Média" value={fmtBRL(parseNumBR(row.despesas_media))}/>
          <DetailRow label="Saldo Total" value={info?.saldo_total != null ? fmtBRL(info.saldo_total) : "—"} color={saldoColor(info?.saldo_total)}/>
          <DetailRow label="Saldo Ordinárias" value={info?.saldo_ordinarias != null ? fmtBRL(info.saldo_ordinarias) : "—"} color={saldoColor(info?.saldo_ordinarias)}/>
          <DetailRow label="Inadimpl. 3m" value={row.inadimplencia_abs_3m != null ? fmtBRL(parseNumBR(row.inadimplencia_abs_3m)) : "—"}/>
          <DetailRow label="Inadimpl. 12m" value={row.inadimplencia_abs_12m != null ? fmtBRL(parseNumBR(row.inadimplencia_abs_12m)) : "—"}/>

          {cond && (
            <div style={{ marginTop: 14 }}>
              <div style={headStyle}>Condições por Prazo</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11.5 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border-strong)" }}>
                    <th style={{ textAlign: "left", padding: "4px 6px", color: "var(--text-3)", fontWeight: 600 }}>Prazo</th>
                    <th style={{ textAlign: "right", padding: "4px 6px", color: "var(--text-3)", fontWeight: 600 }}>PMT</th>
                    <th style={{ textAlign: "right", padding: "4px 6px", color: "var(--text-3)", fontWeight: 600 }}>CET</th>
                    <th style={{ textAlign: "right", padding: "4px 6px", color: "var(--text-3)", fontWeight: 600 }}>PMT/Rec</th>
                    <th style={{ textAlign: "right", padding: "4px 6px", color: "var(--text-3)", fontWeight: 600 }}>V. Financ.</th>
                  </tr>
                </thead>
                <tbody>
                  {[12,24,36,48,60].map(p => {
                    const pmt = cond[`pmt_${p}`];
                    const cet = cond[`cet_${p}x`];
                    const pmtR = cond[`pmt_receita_${p}`];
                    const vf = cond[`valor_financiado_${p}`];
                    return (
                      <tr key={p} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "4px 6px", fontWeight: 600 }}>{p}m</td>
                        <td style={{ padding: "4px 6px", textAlign: "right" }}>{pmt != null ? fmtBRL(pmt) : "—"}</td>
                        <td style={{ padding: "4px 6px", textAlign: "right" }}>{cet != null ? fmtPct(cet) : "—"}</td>
                        <td style={{ padding: "4px 6px", textAlign: "right" }}>{pmtR != null ? fmtPct(pmtR) : "—"}</td>
                        <td style={{ padding: "4px 6px", textAlign: "right" }}>{vf != null ? fmtBRL(vf) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Parecer pill ────────────────────────────────────────────────────────
const parecerPillStyles = {
  green: { background: "var(--green-bg)", color: "var(--green)" },
  red: { background: "var(--red-bg)", color: "var(--red)" },
  amber: { background: "var(--amber-bg)", color: "var(--amber)" },
  blue: { background: "var(--blue-bg)", color: "#2563eb" },
  gray: { background: "#f3f4f6", color: "#6b7280" },
};
const ParecerPill = ({ parecer }) => {
  const c = parecerColor(parecer);
  const st = parecerPillStyles[c] || parecerPillStyles.gray;
  return (
    <span style={{ ...st, padding: "3px 8px", borderRadius: 999, fontSize: 11, fontWeight: 600, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 5 }}>
      <Dot color={c} size={6}/>{parecer || "—"}
    </span>
  );
};

// ─── Main App ───────────────────────────────────────────────────────────
function BaseFinApp() {
  const [db, setDb] = useState(null);
  const [rows, setRows] = useState([]);
  const [condMap, setCondMap] = useState({});
  const [infoMap, setInfoMap] = useState({});
  const [sindMap, setSindMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterParecer, setFilterParecer] = useState("Todos");
  const [expandedId, setExpandedId] = useState(null);
  const [sortCol, setSortCol] = useState("id");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 20;

  // Load DB
  useEffect(() => {
    (async () => {
      const database = await DBStore.initDB();

      // Financiamento
      const fin = database.exec("SELECT * FROM financiamento ORDER BY id DESC");
      const finRows = fin[0] ? fin[0].values.map(v => {
        const obj = {};
        fin[0].columns.forEach((c, i) => obj[c] = v[i]);
        return obj;
      }) : [];

      // Condicoes
      const cond = database.exec("SELECT * FROM condicoes_financiamento");
      const cm = {};
      if (cond[0]) cond[0].values.forEach(v => {
        const obj = {};
        cond[0].columns.forEach((c, i) => obj[c] = v[i]);
        cm[obj.financiamento_id] = obj;
      });

      // Info financeiras
      const inf = database.exec("SELECT * FROM informacoes_financeiras_compliance");
      const im = {};
      if (inf[0]) inf[0].values.forEach(v => {
        const obj = {};
        inf[0].columns.forEach((c, i) => obj[c] = v[i]);
        im[obj.financiamento_id] = obj;
      });

      // Sindico
      const sin = database.exec("SELECT * FROM sindico");
      const sm = {};
      if (sin[0]) sin[0].values.forEach(v => {
        const obj = {};
        sin[0].columns.forEach((c, i) => obj[c] = v[i]);
        sm[obj.financiamento_id] = obj;
      });

      setRows(finRows);
      setCondMap(cm);
      setInfoMap(im);
      setSindMap(sm);
      setLoading(false);
    })();
  }, []);

  // Filter + sort
  const filtered = useMemo(() => {
    let f = rows;
    if (search) {
      const s = search.toLowerCase();
      f = f.filter(r => (r.condominio || "").toLowerCase().includes(s) || (r.cnpj || "").includes(s) || String(r.id).includes(s));
    }
    if (filterParecer !== "Todos") {
      f = f.filter(r => (r.parecer || "") === filterParecer);
    }
    // Reset page when filters change is handled via effect
    // Sort
    f = [...f].sort((a, b) => {
      let va = a[sortCol], vb = b[sortCol];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va == null) va = "";
      if (vb == null) vb = "";
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return f;
  }, [rows, search, filterParecer, sortCol, sortDir]);

  // Reset page on filter/search change
  useEffect(() => { setPage(0); }, [search, filterParecer, sortCol, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSort = col => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  };

  const SortHead = ({ col, children, align }) => (
    <th onClick={() => toggleSort(col)} style={{ cursor: "pointer", textAlign: align || "left", userSelect: "none" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
        {children}
        {sortCol === col && <span style={{ fontSize: 10 }}>{sortDir === "asc" ? "▲" : "▼"}</span>}
      </span>
    </th>
  );

  const pareceres = ["Todos", "Aprovado", "Reprovado", "Aprovado Parcialmente", "Simulação", "Cancelado"];

  return (
    <div className="app">
      {baseSidebar()}
      <div className="main">
        {baseTopbar()}
        <div className="page">
          <div className="page-header">
            <h1 className="page-title">Base de Financiamentos</h1>
            <p className="page-sub">Acompanhe todas as análises de crédito realizadas — {rows.length} registros</p>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
            <div style={{ position: "relative", flex: 1, maxWidth: 400 }}>
              <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", opacity: 0.4 }}><SidebarIcon name="search"/></span>
              <input
                type="text" placeholder="Buscar por CNPJ, nome ou Nº"
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ width: "100%", height: 36, paddingLeft: 32, border: "1px solid var(--border-strong)", borderRadius: 6, fontSize: 13, fontFamily: "inherit" }}
              />
            </div>
            <select value={filterParecer} onChange={e => setFilterParecer(e.target.value)}
              style={{ height: 36, border: "1px solid var(--border-strong)", borderRadius: 6, fontSize: 13, padding: "0 10px", fontFamily: "inherit", minWidth: 160 }}>
              {pareceres.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            {(search || filterParecer !== "Todos") && (
              <button onClick={() => { setSearch(""); setFilterParecer("Todos"); }}
                style={{ height: 36, border: "1px solid var(--border-strong)", borderRadius: 6, fontSize: 12, padding: "0 12px", fontFamily: "inherit", cursor: "pointer", background: "#fff", color: "var(--red)" }}>
                ✕ Limpar
              </button>
            )}
            <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-3)" }}>
              {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Table */}
          <div className="section" style={{ overflow: "hidden" }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: "center", color: "var(--text-3)" }}>Carregando base de dados…</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="results" style={{ minWidth: 1000 }}>
                  <thead>
                    <tr>
                      <SortHead col="id">Nº</SortHead>
                      <th style={{ textAlign: "left" }}>CNPJ</th>
                      <SortHead col="condominio">Condomínio</SortHead>
                      <SortHead col="created_at" align="center">Data Análise</SortHead>
                      <SortHead col="uf" align="center">UF</SortHead>
                      <SortHead col="unidades">Und.</SortHead>
                      <SortHead col="parecer" align="center">Parecer</SortHead>
                      <th style={{ textAlign: "center" }}>Saldo</th>
                      <th style={{ textAlign: "center" }}>Inad.</th>
                      <th style={{ textAlign: "center" }}>Serasa</th>
                      <th style={{ textAlign: "center" }}>SCR</th>
                      <th style={{ textAlign: "center" }}>RG</th>
                      <SortHead col="aprovado" align="right">Aprovado</SortHead>
                      <th style={{ textAlign: "center", width: 40 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map(row => {
                      const info = infoMap[row.id];
                      const sind = sindMap[row.id];
                      const cond = condMap[row.id];
                      const isOpen = expandedId === row.id;

                      // Indicator computations
                      const saldoC = saldoColor(info?.saldo_total);
                      const inadC = inadColor(row.inadimplencia_pct_3m);
                      const serasaC = (complianceColor(info?.serasa_cnpj) === "red" || complianceColor(sind?.serasa_cpf) === "red") ? "red" : "green";
                      const scrC = (complianceColor(info?.scr_cnpj) === "red" || complianceColor(sind?.scr_cpf) === "red" || (info?.scr_cnpj_vencido > 0) || (sind?.scr_cpf_vencido > 0)) ? "red" : "green";
                      const rgC = rgColor(row.possui_rg);

                      return (
                        <React.Fragment key={row.id}>
                          <tr onClick={() => setExpandedId(isOpen ? null : row.id)}
                            style={{ cursor: "pointer", background: isOpen ? "var(--muted-bg)" : undefined, transition: "background .1s" }}
                            onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background = "#fafbfc"; }}
                            onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background = ""; }}>
                            <td className="prazo">{row.id}</td>
                            <td style={{ fontSize: 12, fontFamily: "monospace", whiteSpace: "nowrap", textAlign: "left" }}>{row.cnpj}</td>
                            <td style={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500, textAlign: "left" }} title={row.condominio}>{row.condominio}</td>
                            <td style={{ textAlign: "center" }}>{fmtDate(row.created_at)}</td>
                            <td style={{ textAlign: "center" }}>{row.uf || "—"}</td>
                            <td style={{ textAlign: "left" }}>{row.unidades || "—"}</td>
                            <td style={{ textAlign: "center" }}><ParecerPill parecer={row.parecer}/></td>
                            <td style={{ textAlign: "center" }}><Dot color={saldoC} tooltip={info?.saldo_total != null ? "Saldo: " + info.saldo_total : ""}/></td>
                            <td style={{ textAlign: "center" }}><Dot color={inadC} tooltip={row.inadimplencia_pct_3m ? "3m: " + row.inadimplencia_pct_3m : ""}/></td>
                            <td style={{ textAlign: "center" }}><Dot color={serasaC} tooltip="Serasa CNPJ/CPF"/></td>
                            <td style={{ textAlign: "center" }}><Dot color={scrC} tooltip="SCR CNPJ/CPF"/></td>
                            <td style={{ textAlign: "center" }}><Dot color={rgC} tooltip={row.possui_rg || ""}/></td>
                            <td style={{ textAlign: "right", fontWeight: 500 }}>{row.aprovado ? fmtBRL(parseNumBR(row.aprovado)) : "—"}</td>
                            <td style={{ textAlign: "center" }}>
                              <span style={{ display: "inline-flex", transition: "transform .2s", transform: isOpen ? "rotate(180deg)" : "rotate(0)" }}>
                                <SidebarIcon name="chevD"/>
                              </span>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr><td colSpan={14} style={{ padding: 0 }}>
                              <DrillDown row={row} cond={cond} info={info} sind={sind}/>
                            </td></tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, fontSize: 13 }}>
              <span style={{ color: "var(--text-3)" }}>
                Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} de {filtered.length}
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                <button disabled={page === 0} onClick={() => setPage(0)}
                  style={{ height: 32, minWidth: 32, border: "1px solid var(--border-strong)", borderRadius: 5, background: "#fff", cursor: page === 0 ? "default" : "pointer", opacity: page === 0 ? 0.4 : 1, fontFamily: "inherit", fontSize: 12 }}>
                  «
                </button>
                <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                  style={{ height: 32, minWidth: 32, border: "1px solid var(--border-strong)", borderRadius: 5, background: "#fff", cursor: page === 0 ? "default" : "pointer", opacity: page === 0 ? 0.4 : 1, fontFamily: "inherit", fontSize: 12 }}>
                  ‹
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let p;
                  if (totalPages <= 7) p = i;
                  else if (page < 3) p = i;
                  else if (page > totalPages - 4) p = totalPages - 7 + i;
                  else p = page - 3 + i;
                  return (
                    <button key={p} onClick={() => setPage(p)}
                      style={{
                        height: 32, minWidth: 32, border: "1px solid var(--border-strong)", borderRadius: 5,
                        background: p === page ? "var(--sidebar)" : "#fff",
                        color: p === page ? "#fff" : "var(--text)",
                        cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: p === page ? 600 : 400,
                      }}>
                      {p + 1}
                    </button>
                  );
                })}
                <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}
                  style={{ height: 32, minWidth: 32, border: "1px solid var(--border-strong)", borderRadius: 5, background: "#fff", cursor: page >= totalPages - 1 ? "default" : "pointer", opacity: page >= totalPages - 1 ? 0.4 : 1, fontFamily: "inherit", fontSize: 12 }}>
                  ›
                </button>
                <button disabled={page >= totalPages - 1} onClick={() => setPage(totalPages - 1)}
                  style={{ height: 32, minWidth: 32, border: "1px solid var(--border-strong)", borderRadius: 5, background: "#fff", cursor: page >= totalPages - 1 ? "default" : "pointer", opacity: page >= totalPages - 1 ? 0.4 : 1, fontFamily: "inherit", fontSize: 12 }}>
                  »
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BaseFinApp;
