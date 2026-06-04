import React from 'react';
import { Dot } from '../Shared';
import ParecerPill from './ParecerPill';
import DrillDown from './DrillDown';
import {
  fmtBRL,
  fmtDate,
  parseNumBR,
  complianceColor,
  rgColor,
  saldoColor,
  inadColor,
} from '../../utils/formatters';

const ChevIcon = () => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export default function FinancingTable({
  rows,
  condMap,
  infoMap,
  sindMap,
  loading,
  sortCol,
  sortDir,
  onToggleSort,
  expandedId,
  onToggleExpand,
}) {
  const SortHead = ({ col, children, align }) => (
    <th
      onClick={() => onToggleSort(col)}
      style={{ cursor: 'pointer', textAlign: align || 'left', userSelect: 'none' }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
        {children}
        {sortCol === col && <span style={{ fontSize: 10 }}>{sortDir === 'asc' ? '▲' : '▼'}</span>}
      </span>
    </th>
  );

  if (loading) {
    return (
      <div className="section">
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
          Carregando base de dados…
        </div>
      </div>
    );
  }

  return (
    <div className="section" style={{ overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table className="results" style={{ minWidth: 1000 }}>
          <thead>
            <tr>
              <SortHead col="id">Nº</SortHead>
              <th style={{ textAlign: 'left' }}>CNPJ</th>
              <SortHead col="condominio">Condomínio</SortHead>
              <SortHead col="created_at" align="center">
                Data Análise
              </SortHead>
              <SortHead col="uf" align="center">
                UF
              </SortHead>
              <SortHead col="unidades">Und.</SortHead>
              <SortHead col="parecer" align="center">
                Parecer
              </SortHead>
              <th style={{ textAlign: 'center' }}>Saldo</th>
              <th style={{ textAlign: 'center' }}>Inad.</th>
              <th style={{ textAlign: 'center' }}>Serasa</th>
              <th style={{ textAlign: 'center' }}>SCR</th>
              <th style={{ textAlign: 'center' }}>RG</th>
              <SortHead col="aprovado" align="right">
                Aprovado
              </SortHead>
              <th style={{ textAlign: 'center', width: 40 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const info = infoMap[row.id];
              const sind = sindMap[row.id];
              const cond = condMap[row.id];
              const isOpen = expandedId === row.id;

              const saldoC = saldoColor(info?.saldo_total);
              const inadC = inadColor(row.inadimplencia_pct_3m);
              const serasaC =
                complianceColor(info?.serasa_cnpj) === 'red' ||
                complianceColor(sind?.serasa_cpf) === 'red'
                  ? 'red'
                  : 'green';
              const scrC =
                complianceColor(info?.scr_cnpj) === 'red' ||
                complianceColor(sind?.scr_cpf) === 'red' ||
                info?.scr_cnpj_vencido > 0 ||
                sind?.scr_cpf_vencido > 0
                  ? 'red'
                  : 'green';
              const rgC = rgColor(row.possui_rg);

              return (
                <React.Fragment key={row.id}>
                  <tr
                    onClick={() => onToggleExpand(row.id)}
                    style={{
                      cursor: 'pointer',
                      background: isOpen ? 'var(--muted-bg)' : undefined,
                      transition: 'background .1s',
                    }}
                    onMouseEnter={e => {
                      if (!isOpen) e.currentTarget.style.background = '#fafbfc';
                    }}
                    onMouseLeave={e => {
                      if (!isOpen) e.currentTarget.style.background = '';
                    }}
                  >
                    <td className="prazo">{row.id}</td>
                    <td
                      style={{
                        fontSize: 12,
                        fontFamily: 'monospace',
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                      }}
                    >
                      {row.cnpj}
                    </td>
                    <td
                      style={{
                        maxWidth: 220,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontWeight: 500,
                        textAlign: 'left',
                      }}
                      title={row.condominio}
                    >
                      {row.condominio}
                    </td>
                    <td style={{ textAlign: 'center' }}>{fmtDate(row.created_at)}</td>
                    <td style={{ textAlign: 'center' }}>{row.uf || '—'}</td>
                    <td style={{ textAlign: 'left' }}>{row.unidades || '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <ParecerPill parecer={row.parecer} />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Dot
                        color={saldoC}
                        tooltip={info?.saldo_total != null ? 'Saldo: ' + info.saldo_total : ''}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Dot
                        color={inadC}
                        tooltip={row.inadimplencia_pct_3m ? '3m: ' + row.inadimplencia_pct_3m : ''}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Dot color={serasaC} tooltip="Serasa CNPJ/CPF" />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Dot color={scrC} tooltip="SCR CNPJ/CPF" />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Dot color={rgC} tooltip={row.possui_rg || ''} />
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 500 }}>
                      {row.aprovado ? fmtBRL(parseNumBR(row.aprovado)) : '—'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          transition: 'transform .2s',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
                        }}
                      >
                        <ChevIcon />
                      </span>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={14} style={{ padding: 0 }}>
                        <DrillDown row={row} cond={cond} info={info} sind={sind} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
