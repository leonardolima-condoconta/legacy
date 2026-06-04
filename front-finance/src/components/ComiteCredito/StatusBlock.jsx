import React from 'react';
import StatusPill from './StatusPill';

export default function StatusBlock({ result }) {
  if (!result) return null;
  const { statusGeral, comiteInv, necRg, inelRisco } = result;

  return (
    <div className="section">
      <div className="section-head">
        <div className="num">7</div>
        <div className="title">Status Consolidado</div>
      </div>
      <div className="section-body">
        <div className="status-block">
          <div className="lbl">Status Geral de Elegibilidade</div>
          {statusGeral && <StatusPill status={statusGeral} big />}
        </div>

        {comiteInv && (
          <div className="alert alert-amber">
            <span className="icon">⚠</span>
            <div>
              <strong>COMITÊ INVESTIDORES</strong> — Caso requer análise pelo comitê de investidores
              (unidades &lt; 25, Serasa positivo ou risco tomado &gt; receita anual).
            </div>
          </div>
        )}
        {necRg && (
          <div className="alert alert-amber">
            <span className="icon">⚠</span>
            <div>
              <strong>NECESSÁRIO RG</strong> — Pelo menos um prazo possui Total Financiado ≥ R$
              300.000 e o condomínio não possui RG.
            </div>
          </div>
        )}
        {inelRisco && (
          <div className="alert alert-red">
            <span className="icon">🚫</span>
            <div>
              <strong>INELEGÍVEL — RISCO TOMADO MAIOR QUE A RECEITA ANUAL</strong> — A soma do risco
              SCR + vencido/prejuízo + total financiado supera a receita anual.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
