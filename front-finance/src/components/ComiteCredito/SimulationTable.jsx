import React from 'react';
import StatusPill from './StatusPill';
import { fmtBRL, fmtPct, fmtPct4 } from '../../utils/formatters';
import { PRAZOS } from '../../utils/constants';

export default function SimulationTable({ result }) {
  if (!result) return null;
  const { pmts, compT, compO, comiss, statusPrazo } = result;

  const rows = PRAZOS.map(p => ({
    id: p,
    prazo: p,
    pmt: pmts?.[p]?.pmt,
    cetAm: pmts?.[p]?.cetAm,
    cetAa: pmts?.[p]?.cetAa,
    totalFinanciado: pmts?.[p]?.totalFinanciado,
    compT: compT?.[p],
    compO: compO?.[p],
    comissao: comiss?.[p],
    status: statusPrazo?.[p],
  }));

  return (
    <div className="section">
      <div className="section-head">
        <div className="num">6</div>
        <div className="title">Resultados por Prazo</div>
      </div>
      <div className="section-body" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="results">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Prazo</th>
              <th>Prestação (PMT)</th>
              <th>CET a.m.</th>
              <th>CET a.a.</th>
              <th>Total Financiado</th>
              <th>Compr. Receita Total</th>
              <th>Compr. Receita Ord.</th>
              <th>Comissão</th>
              <th style={{ textAlign: 'left' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.prazo}>
                <td className="prazo">{row.prazo}m</td>
                <td>{fmtBRL(row.pmt)}</td>
                <td>{row.cetAm != null && row.cetAm <= 10 ? fmtPct4(row.cetAm) : '—'}</td>
                <td>
                  {row.cetAm != null && row.cetAm <= 10 && row.cetAa != null
                    ? fmtPct(row.cetAa)
                    : '—'}
                </td>
                <td>{fmtBRL(row.totalFinanciado)}</td>
                <td className={row.compT >= 0.3 ? 'bad' : 'good'}>{fmtPct(row.compT)}</td>
                <td className={row.compO >= 0.3 ? 'bad' : 'good'}>{fmtPct(row.compO)}</td>
                <td>{fmtPct(row.comissao)}</td>
                <td style={{ textAlign: 'left' }}>
                  {row.status && <StatusPill status={row.status} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
