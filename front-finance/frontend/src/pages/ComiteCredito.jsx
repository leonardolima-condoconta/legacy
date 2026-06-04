import React, { useState, useRef } from 'react';
import { Sidebar, Topbar, Toast } from '../components/Shared';
import { ComiteCreditoForm, SimulationTable, StatusBlock } from '../components/ComiteCredito';
import { useSimulation } from '../hooks/useSimulation';
import { DBStore } from '../services/database/store';
import { validateComiteForm } from '../services/calculations/validators';

const INITIAL = {
  dataAnalise: new Date(),
  nomeCondominio: '',
  cnpj: '',
  sindico: '',
  cpfSindico: '',
  dataImplantacao: '',
  uf: '',
  qtdUnd: 25,
  rg: 'S',
  inadCondoconta: 'NÃO',
  rt1: 0,
  rt2: 0,
  rt3: 0,
  ro1: 0,
  ro2: 0,
  ro3: 0,
  dp1: 0,
  dp2: 0,
  dp3: 0,
  serasaCnpj: 0,
  riscoScrCnpj: 0,
  vencidoCnpj: 0,
  dividaAtivaCnpj: 0,
  poloPassivoCnpj: 0,
  serasaCpf: 0,
  riscoScrCpf: 0,
  vencidoCpf: 0,
  poloPassivoCpf: 0,
  inad3m: 0,
  inad12m: 0,
  saldoBanco: 0,
  dataSaldoBanco: '',
  valorSolicitado: 0,
  valorAprovado: 0,
  taxaNominalAm: 0.024,
  spread: 0.07,
  carencia: '30dd',
  tipoComissao: 'NÃO',
  taxaExtraStr: 'SIM',
  possuiOrcamento: 'S',
  finalidade: '',
};

export default function ComiteCredito() {
  const [s, setS] = useState(INITIAL);
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));

  const r = useSimulation(s);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (type, msg) => {
    clearTimeout(toastTimer.current);
    setToast({ type, msg, start: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 10000);
  };

  const handleSave = async () => {
    if (!r) {
      showToast('error', 'Aguarde o cálculo ser concluído antes de salvar.');
      return;
    }
    const { isValid, errors } = validateComiteForm(s);
    if (!isValid) {
      showToast('error', Object.values(errors)[0]);
      return;
    }
    setSaving(true);
    try {
      const db = await DBStore.initDB();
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
        rt1: s.rt1,
        rt2: s.rt2,
        rt3: s.rt3,
        raTotal: r.raTotal,
        ro1: s.ro1,
        ro2: s.ro2,
        ro3: s.ro3,
        raOrd: r.raOrd,
        dp1: s.dp1,
        dp2: s.dp2,
        dp3: s.dp3,
        da: r.da,
        saldoTotal: r.saldoTotal,
        saldoOrd: r.saldoOrd,
        serasaCnpj: s.serasaCnpj,
        riscoScrCnpj: s.riscoScrCnpj,
        vencidoCnpj: s.vencidoCnpj,
        dividaAtivaCnpj: s.dividaAtivaCnpj,
        poloPassivoCnpj: s.poloPassivoCnpj,
        serasaCpf: s.serasaCpf,
        riscoScrCpf: s.riscoScrCpf,
        vencidoCpf: s.vencidoCpf,
        poloPassivoCpf: s.poloPassivoCpf,
        sindico: s.sindico,
        cpfSindico: s.cpfSindico,
        pmt12: r.pmts[12].pmt,
        cet12: r.pmts[12].cetAm,
        pmtRec12: r.compT[12],
        vf12: r.pmts[12].totalFinanciado,
        pmt24: r.pmts[24].pmt,
        cet24: r.pmts[24].cetAm,
        pmtRec24: r.compT[24],
        vf24: r.pmts[24].totalFinanciado,
        pmt36: r.pmts[36].pmt,
        cet36: r.pmts[36].cetAm,
        pmtRec36: r.compT[36],
        vf36: r.pmts[36].totalFinanciado,
        pmt48: r.pmts[48].pmt,
        cet48: r.pmts[48].cetAm,
        pmtRec48: r.compT[48],
        vf48: r.pmts[48].totalFinanciado,
        pmt60: r.pmts[60].pmt,
        cet60: r.pmts[60].cetAm,
        pmtRec60: r.compT[60],
        vf60: r.pmts[60].totalFinanciado,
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

  return (
    <div className="app">
      <Sidebar activePage="comite" />
      <div className="main">
        <Topbar />
        <div className="page">
          <div
            className="page-header"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div>
              <h1 className="page-title">Comitê de Crédito</h1>
              <p className="page-sub">
                Calculadora de elegibilidade para financiamento de condomínios
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0, paddingTop: 2 }}>
              <button
                className="btn"
                onClick={() => {
                  setS(INITIAL);
                  showToast('success', 'Formulário limpo com sucesso.');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
                Limpar
              </button>
              <a
                href="/Base de Financiamentos.html"
                className="btn"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
                Ver Base
              </a>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                {saving ? 'Salvando…' : 'Salvar Simulação'}
              </button>
            </div>
          </div>

          {toast && (
            <Toast
              type={toast.type}
              msg={toast.msg}
              start={toast.start}
              onClose={() => setToast(null)}
            />
          )}

          <ComiteCreditoForm data={s} onChange={set} result={r} />

          <SimulationTable result={r} />
          <StatusBlock result={r} />
        </div>
      </div>
    </div>
  );
}
