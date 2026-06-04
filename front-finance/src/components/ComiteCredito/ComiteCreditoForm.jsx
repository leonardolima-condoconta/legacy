import React from 'react';
import { Field, TextField, MoneyField, PctField, SelectField } from '../Shared';
import { fmtBRL, fmtPct, fmtDate, maskCNPJ, maskCPF } from '../../utils/formatters';
import { UFS, CARENCIAS, TIPOS_COMISSAO } from '../../utils/constants';

export default function ComiteCreditoForm({ data, onChange, result }) {
  const set = (k, v) => onChange(k, v);
  const r = result;
  const negCls = v => (v != null && v < 0 ? 'neg' : '');
  const supCls = r?.supDef === 'Superávit' ? 'pos' : 'neg';

  return (
    <>
      {/* Seção 1 — Informações Gerais */}
      <div className="section">
        <div className="section-head">
          <div className="num">1</div>
          <div className="title">Informações Gerais</div>
        </div>
        <div className="section-body">
          <div className="grid grid-4">
            <Field label="Data da Análise">
              <input type="text" readOnly className="readonly" value={fmtDate(data.dataAnalise)} />
            </Field>
            <Field label="Nome do Condomínio" required span={2}>
              <TextField
                value={data.nomeCondominio}
                onChange={v => set('nomeCondominio', v.slice(0, 200))}
                required
              />
            </Field>
            <Field label="CNPJ" required>
              <TextField
                value={data.cnpj}
                onChange={v => set('cnpj', maskCNPJ(v))}
                required
                placeholder="00.000.000/0000-00"
              />
            </Field>
            <Field label="Síndico" required span={2}>
              <TextField
                value={data.sindico}
                onChange={v => set('sindico', v.slice(0, 200))}
                required
              />
            </Field>
            <Field label="CPF Síndico" required>
              <TextField
                value={data.cpfSindico}
                onChange={v => set('cpfSindico', maskCPF(v))}
                required
                placeholder="000.000.000-00"
              />
            </Field>
            <Field label="Data Implantação">
              <input
                type="date"
                value={data.dataImplantacao}
                onChange={e => set('dataImplantacao', e.target.value)}
              />
            </Field>
            <Field label="Estado/UF" required>
              <SelectField value={data.uf} onChange={v => set('uf', v)} options={UFS} required />
            </Field>
            <Field label="Qtd. Unidades" required>
              <input
                type="number"
                min="1"
                step="1"
                value={data.qtdUnd}
                onChange={e => set('qtdUnd', Math.max(1, parseInt(e.target.value || '1', 10)))}
              />
            </Field>
            <Field label="Possui RG?" required>
              <SelectField
                value={data.rg}
                onChange={v => set('rg', v)}
                options={['S', 'N']}
                required
              />
            </Field>
            <Field label="Inadimplência CondoConta" required>
              <SelectField
                value={data.inadCondoconta}
                onChange={v => set('inadCondoconta', v)}
                options={['SIM', 'NÃO']}
                required
              />
            </Field>
          </div>
        </div>
      </div>

      {/* Seção 2 — Receitas e Despesas */}
      <div className="section">
        <div className="section-head">
          <div className="num">2</div>
          <div className="title">Receitas e Despesas (3 meses)</div>
        </div>
        <div className="section-body">
          <div className="rd6">
            <div className="rd6-k">Mês 1</div>
            <MoneyField value={data.rt1} onChange={v => set('rt1', v)} />
            <div className="rd6-k">Mês 1</div>
            <MoneyField value={data.ro1} onChange={v => set('ro1', v)} />
            <div className="rd6-k">Mês 1</div>
            <MoneyField value={data.dp1} onChange={v => set('dp1', v)} />

            <div className="rd6-k">Mês 2</div>
            <MoneyField value={data.rt2} onChange={v => set('rt2', v)} />
            <div className="rd6-k">Mês 2</div>
            <MoneyField value={data.ro2} onChange={v => set('ro2', v)} />
            <div className="rd6-k">Mês 2</div>
            <MoneyField value={data.dp2} onChange={v => set('dp2', v)} />

            <div className="rd6-k">Mês 3</div>
            <MoneyField value={data.rt3} onChange={v => set('rt3', v)} />
            <div className="rd6-k">Mês 3</div>
            <MoneyField value={data.ro3} onChange={v => set('ro3', v)} />
            <div className="rd6-k">Mês 3</div>
            <MoneyField value={data.dp3} onChange={v => set('dp3', v)} />

            <div className="rd6-k strong">MÉDIA RECEITA TOTAL</div>
            <div className="rd6-v">{fmtBRL(r?.mrTotal)}</div>
            <div className="rd6-k strong">MÉDIA RECEITA ORDINÁRIA</div>
            <div className="rd6-v">{fmtBRL(r?.mrOrd)}</div>
            <div className="rd6-k strong">MÉDIA DESPESAS</div>
            <div className="rd6-v">{fmtBRL(r?.mDesp)}</div>

            <div className="rd6-k strong">RECEITA TOTAL ANUAL</div>
            <div className="rd6-v">{fmtBRL(r?.raTotal)}</div>
            <div className="rd6-k strong">RECEITA ORDINÁRIA ANUAL</div>
            <div className="rd6-v">{fmtBRL(r?.raOrd)}</div>
            <div className="rd6-k strong">DESPESA ANUAL</div>
            <div className="rd6-v">{fmtBRL(r?.da)}</div>
          </div>

          <div className="rd6 rd6-foot">
            <div className="rd6-k strong">SALDO TOTAL</div>
            <div className={`rd6-v ${negCls(r?.saldoTotal)}`}>{fmtBRL(r?.saldoTotal)}</div>
            <div className="rd6-k strong">SALDO ORDIN.</div>
            <div className={`rd6-v ${negCls(r?.saldoOrd)}`}>{fmtBRL(r?.saldoOrd)}</div>
            <div className="rd6-k strong">Resultado</div>
            <div className={`rd6-v ${supCls}`}>{r?.supDef || '—'}</div>
          </div>
        </div>
      </div>

      {/* Seção 3 — Consultas de Crédito */}
      <div className="section">
        <div className="section-head">
          <div className="num">3</div>
          <div className="title">Consultas de Crédito</div>
        </div>
        <div className="section-body">
          <div className="grid grid-2">
            <div>
              <div className="subsection-head">Consultas CNPJ</div>
              <div className="grid grid-2">
                <Field label="Valor Serasa CNPJ" required>
                  <MoneyField value={data.serasaCnpj} onChange={v => set('serasaCnpj', v)} />
                </Field>
                <Field label="Risco SCR CNPJ" required>
                  <MoneyField value={data.riscoScrCnpj} onChange={v => set('riscoScrCnpj', v)} />
                </Field>
                <Field label="Vencido/Prejuízo CNPJ" required>
                  <MoneyField value={data.vencidoCnpj} onChange={v => set('vencidoCnpj', v)} />
                </Field>
                <Field label="Dív. Ativa / Risco Pré-Existente" required>
                  <MoneyField
                    value={data.dividaAtivaCnpj}
                    onChange={v => set('dividaAtivaCnpj', v)}
                  />
                </Field>
                <Field label="Polo Passivo CNPJ" required span={2}>
                  <MoneyField
                    value={data.poloPassivoCnpj}
                    onChange={v => set('poloPassivoCnpj', v)}
                  />
                </Field>
              </div>
            </div>
            <div>
              <div className="subsection-head">Consultas CPF</div>
              <div className="grid grid-2">
                <Field label="Valor Serasa CPF" required>
                  <MoneyField value={data.serasaCpf} onChange={v => set('serasaCpf', v)} />
                </Field>
                <Field label="Risco SCR CPF" required>
                  <MoneyField value={data.riscoScrCpf} onChange={v => set('riscoScrCpf', v)} />
                </Field>
                <Field label="Vencido/Prejuízo CPF" required>
                  <MoneyField value={data.vencidoCpf} onChange={v => set('vencidoCpf', v)} />
                </Field>
                <Field label="Polo Passivo CPF" required>
                  <MoneyField
                    value={data.poloPassivoCpf}
                    onChange={v => set('poloPassivoCpf', v)}
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seção 4 — Inadimplência */}
      <div className="section">
        <div className="section-head">
          <div className="num">4</div>
          <div className="title">Inadimplência</div>
        </div>
        <div className="section-body">
          <div className="grid grid-4">
            <Field label="Inadimplência 3M (R$)" required>
              <MoneyField value={data.inad3m} onChange={v => set('inad3m', v)} />
            </Field>
            <Field label="Inadimplência 12M (R$)" required>
              <MoneyField value={data.inad12m} onChange={v => set('inad12m', v)} />
            </Field>
            <Field label="Saldo Banco">
              <MoneyField value={data.saldoBanco} onChange={v => set('saldoBanco', v)} />
            </Field>
            <Field label="Data Saldo Banco">
              <input
                type="date"
                value={data.dataSaldoBanco}
                onChange={e => set('dataSaldoBanco', e.target.value)}
              />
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

      {/* Seção 5 — Parâmetros do Financiamento */}
      <div className="section">
        <div className="section-head">
          <div className="num">5</div>
          <div className="title">Parâmetros do Financiamento</div>
        </div>
        <div className="section-body">
          <div className="grid grid-4">
            <Field label="Valor Solicitado" required>
              <MoneyField value={data.valorSolicitado} onChange={v => set('valorSolicitado', v)} />
            </Field>
            <Field label="Valor Aprovado" required>
              <MoneyField value={data.valorAprovado} onChange={v => set('valorAprovado', v)} />
            </Field>
            <Field label="Taxa Nominal a.m. (%)" required>
              <PctField value={data.taxaNominalAm} onChange={v => set('taxaNominalAm', v)} />
            </Field>
            <Field label="Spread (%)" required>
              <PctField value={data.spread} onChange={v => set('spread', v)} />
            </Field>
            <Field label="Carência" required>
              <SelectField
                value={data.carencia}
                onChange={v => set('carencia', v)}
                options={CARENCIAS}
                required
              />
            </Field>
            <Field label="Comissionamento" required>
              <SelectField
                value={data.tipoComissao}
                onChange={v => set('tipoComissao', v)}
                options={TIPOS_COMISSAO}
                required
              />
            </Field>
            <Field label="Necessário Taxa Extra" required>
              <SelectField
                value={data.taxaExtraStr}
                onChange={v => set('taxaExtraStr', v)}
                options={['SIM', 'NÃO']}
                required
              />
            </Field>
            <Field label="Possui Orçamento" required>
              <SelectField
                value={data.possuiOrcamento}
                onChange={v => set('possuiOrcamento', v)}
                options={['S', 'N']}
                required
              />
            </Field>
            <Field label="Finalidade" span={4}>
              <textarea
                rows="2"
                value={data.finalidade}
                onChange={e => set('finalidade', e.target.value.slice(0, 500))}
              />
            </Field>
            <Field label="Taxa Média (cond/und)">
              <div className="calc-val">{fmtBRL(r?.taxaMedia)}</div>
            </Field>
            <Field label="Financ./Unidade">
              <div className="calc-val">{fmtBRL(r?.finUnd)}</div>
            </Field>
            <Field label="Financ./Receita">
              <div className="calc-val">
                {r?.financRec != null && isFinite(r.financRec)
                  ? r.financRec.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }) + 'x'
                  : '—'}
              </div>
            </Field>
          </div>
        </div>
      </div>
    </>
  );
}
