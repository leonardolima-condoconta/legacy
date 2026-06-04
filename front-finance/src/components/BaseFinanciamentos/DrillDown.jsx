import React from 'react';
import Dot from '../Shared/Dot';
import DataTable from '../Shared/DataTable';
import {
  fmtBRL,
  fmtPct,
  fmtDate,
  parseNumBR,
  complianceColor,
  rgColor,
  saldoColor,
} from '../../utils/formatters';
import { PRAZOS } from '../../utils/constants';

const inadCondoColor = v => {
  if (v === null || v === undefined) return 'gray';
  return v === 1 || v === true || String(v).toUpperCase() === 'SIM' || String(v) === '1'
    ? 'red'
    : 'green';
};

const DetailRow = ({ label, value, color }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '180px 1fr',
      gap: 8,
      padding: '4px 0',
      fontSize: 12.5,
      borderBottom: '1px solid var(--border)',
    }}
  >
    <span style={{ color: 'var(--text-3)', fontWeight: 500 }}>{label}</span>
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      {color && <Dot color={color} size={8} />}
      <span>{value ?? '—'}</span>
    </span>
  </div>
);

export default function DrillDown({ row, cond, info, sind }) {
  const sectionStyle = { marginBottom: 14 };
  const headStyle = {
    fontSize: 11,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    color: 'var(--text-3)',
    marginBottom: 6,
    paddingBottom: 4,
    borderBottom: '1px solid var(--border-strong)',
  };

  return (
    <div
      style={{
        padding: '16px 20px',
        background: 'var(--muted-bg)',
        borderTop: '1px solid var(--border)',
      }}
    >
      {row.parecer_credito && (
        <div style={sectionStyle}>
          <div style={headStyle}>Parecer de Crédito</div>
          <div
            style={{
              fontSize: 12,
              whiteSpace: 'pre-wrap',
              color: 'var(--text-2)',
              maxHeight: 200,
              overflow: 'auto',
              background: '#fff',
              padding: 10,
              borderRadius: 5,
              border: '1px solid var(--border)',
            }}
          >
            {row.parecer_credito}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        <div>
          <div style={headStyle}>Informações Gerais</div>
          <DetailRow label="Condomínio" value={row.condominio} />
          <DetailRow label="CNPJ" value={row.cnpj} />
          <DetailRow label="UF" value={row.uf} />
          <DetailRow label="Implantação" value={fmtDate(row.implantacao_condominio)} />
          <DetailRow label="Unidades" value={row.unidades} />
          <DetailRow label="Possui RG?" value={row.possui_rg} color={rgColor(row.possui_rg)} />
          <DetailRow
            label="Inad. CondoConta"
            value={row.inadimplente_condoconta ? 'SIM' : 'NÃO'}
            color={inadCondoColor(row.inadimplente_condoconta)}
          />
          <DetailRow
            label="Taxa Média"
            value={row.taxa_media ? fmtBRL(parseNumBR(row.taxa_media)) : '—'}
          />
          <DetailRow label="Finalidade" value={row.finalidade} />
          <DetailRow label="Solicitado" value={fmtBRL(parseNumBR(row.solicitado))} />
          <DetailRow label="Aprovado" value={fmtBRL(parseNumBR(row.aprovado))} />
          {parseNumBR(row.declinado) > 0 && (
            <DetailRow label="Declinado" value={fmtBRL(parseNumBR(row.declinado))} />
          )}
          <DetailRow label="Carência" value={row.carencia ? row.carencia + 'dd' : '—'} />
          <DetailRow
            label="Fin./Receita"
            value={row.financiamento_receita ? row.financiamento_receita + 'x' : '—'}
          />
        </div>

        <div>
          <div style={headStyle}>Compliance CNPJ</div>
          <DetailRow
            label="Serasa CNPJ"
            value={info?.serasa_cnpj}
            color={complianceColor(info?.serasa_cnpj)}
          />
          <DetailRow
            label="SCR CNPJ"
            value={info?.scr_cnpj}
            color={complianceColor(info?.scr_cnpj)}
          />
          <DetailRow
            label="SCR Vencido CNPJ"
            value={info?.scr_cnpj_vencido != null ? fmtBRL(info.scr_cnpj_vencido) : '—'}
            color={info?.scr_cnpj_vencido > 0 ? 'red' : 'green'}
          />
          <DetailRow
            label="Dívida Ativa"
            value={info?.divida_ativa_risco}
            color={complianceColor(info?.divida_ativa_risco)}
          />
          <DetailRow
            label="VADU Polo Passivo"
            value={info?.vadu_cnpj_polo_passivo}
            color={complianceColor(info?.vadu_cnpj_polo_passivo)}
          />

          <div style={{ ...headStyle, marginTop: 14 }}>Compliance CPF — {sind?.nome || '—'}</div>
          <DetailRow label="CPF" value={sind?.cpf} />
          <DetailRow
            label="Serasa CPF"
            value={sind?.serasa_cpf}
            color={complianceColor(sind?.serasa_cpf)}
          />
          <DetailRow label="SCR CPF" value={sind?.scr_cpf} color={complianceColor(sind?.scr_cpf)} />
          <DetailRow
            label="SCR Vencido CPF"
            value={sind?.scr_cpf_vencido != null ? fmtBRL(sind.scr_cpf_vencido) : '—'}
            color={sind?.scr_cpf_vencido > 0 ? 'red' : 'green'}
          />
          <DetailRow
            label="VADU CPF"
            value={sind?.vadu_cpf_polo_passivo}
            color={complianceColor(sind?.vadu_cpf_polo_passivo)}
          />
          <DetailRow label="RFB Síndico" value={sind?.rfb_sindico} />
          <DetailRow
            label="Endivid./Receita"
            value={sind?.endividamento_receita != null ? fmtPct(sind.endividamento_receita) : '—'}
          />
        </div>

        <div>
          <div style={headStyle}>Receitas e Despesas</div>
          <DetailRow
            label="Receita Ord. Média"
            value={fmtBRL(parseNumBR(row.receita_ordinaria_media))}
          />
          <DetailRow label="Despesas Média" value={fmtBRL(parseNumBR(row.despesas_media))} />
          <DetailRow
            label="Saldo Total"
            value={info?.saldo_total != null ? fmtBRL(info.saldo_total) : '—'}
            color={saldoColor(info?.saldo_total)}
          />
          <DetailRow
            label="Saldo Ordinárias"
            value={info?.saldo_ordinarias != null ? fmtBRL(info.saldo_ordinarias) : '—'}
            color={saldoColor(info?.saldo_ordinarias)}
          />
          <DetailRow
            label="Inadimpl. 3m"
            value={
              row.inadimplencia_abs_3m != null ? fmtBRL(parseNumBR(row.inadimplencia_abs_3m)) : '—'
            }
          />
          <DetailRow
            label="Inadimpl. 12m"
            value={
              row.inadimplencia_abs_12m != null
                ? fmtBRL(parseNumBR(row.inadimplencia_abs_12m))
                : '—'
            }
          />

          {cond && (
            <div style={{ marginTop: 14 }}>
              <div style={headStyle}>Condições por Prazo</div>
              <DataTable
                sortable={false}
                data={PRAZOS.map(p => ({
                  id: p,
                  prazo: `${p}m`,
                  pmt: cond[`pmt_${p}`],
                  cet: cond[`cet_${p}x`],
                  pmtRec: cond[`pmt_receita_${p}`],
                  vf: cond[`valor_financiado_${p}`],
                }))}
                columns={[
                  { key: 'prazo', label: 'Prazo', align: 'left' },
                  { key: 'pmt', label: 'PMT', render: v => (v != null ? fmtBRL(v) : '—') },
                  { key: 'cet', label: 'CET', render: v => (v != null ? fmtPct(v) : '—') },
                  { key: 'pmtRec', label: 'PMT/Rec', render: v => (v != null ? fmtPct(v) : '—') },
                  { key: 'vf', label: 'V. Financ.', render: v => (v != null ? fmtBRL(v) : '—') },
                ]}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
