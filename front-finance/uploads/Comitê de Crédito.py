# Databricks notebook source
"""
Comitê de Crédito - Reprodução das fórmulas da aba "Front" em Python.

Replica toda a lógica das abas: Front, PMT (12/24/36/48/60), Aux IOF, Elegibilidade.

Dependências: pip install numpy-financial python-dateutil
"""

import numpy_financial as nf
import numpy as np
from dataclasses import dataclass
from typing import Optional
from datetime import date, timedelta
from dateutil.relativedelta import relativedelta


# ── helpers ──────────────────────────────────────────────────────────────────

def safe_avg(*vals):
    nums = [v for v in vals if v is not None and v != 0]
    return sum(nums) / len(nums) if nums else 0

def irr(cashflows: list):
    try:
        return float(nf.irr(cashflows))
    except Exception:
        return None

def edate(d: date, months: int) -> date:
    return d + relativedelta(months=months)


# ── IOF (replica abas Aux IOF 12/24/36/48/60) ───────────────────────────────

def calc_iof(valor_solicitado, spread, comissao_embaixador, comissao_partner,
             moneyplus_pct, prazo, data_contratacao, carencia_dias):
    tarifa = (valor_solicitado * comissao_embaixador
              + valor_solicitado * comissao_partner
              + valor_solicitado * spread
              + moneyplus_pct * (valor_solicitado
                                 + valor_solicitado * comissao_embaixador
                                 + valor_solicitado * comissao_partner
                                 + valor_solicitado * spread) + 2)
    valor_operacao = valor_solicitado + tarifa
    iof_adicional = valor_operacao * 0.0038  # PJ

    amort = valor_operacao / prazo
    primeiro_venc = data_contratacao + timedelta(days=carencia_dias)
    datas_venc = [primeiro_venc] + [edate(primeiro_venc, i) for i in range(1, prazo)]

    iof_parcelas = 0.0
    for i in range(prazo):
        dias = (datas_venc[i] - data_contratacao).days
        iof_parcelas += amort * 0.03 if dias > 365 else dias * (0.03 / 365) * amort

    return iof_adicional + iof_parcelas


# ── PMT / CET (replica abas PMT 12/24/36/48/60) ────────────────────────────

@dataclass
class PMTResult:
    prazo: int
    total_financiado: float
    taxa_am: float
    pmt: float
    total_divida: float
    cet_am: float
    cet_aa: float
    taxa_nominal_am: float

def calc_pmt(valor_aprovado, spread, taxa_nominal_am, comissao_embaixador,
             comissao_partner, moneyplus_pct, prazo, data_contratacao, carencia_dias):
    iof = calc_iof(valor_aprovado, spread, comissao_embaixador, comissao_partner,
                   moneyplus_pct, prazo, data_contratacao, carencia_dias)
    tarifa = (valor_aprovado * comissao_embaixador
              + valor_aprovado * comissao_partner
              + valor_aprovado * spread
              + moneyplus_pct * (valor_aprovado + valor_aprovado * comissao_embaixador
                                 + valor_aprovado * comissao_partner
                                 + valor_aprovado * spread) + 2)
    total_financiado = valor_aprovado + iof + tarifa

    primeiro_venc = data_contratacao + timedelta(days=carencia_dias)
    datas_venc = [primeiro_venc] + [edate(primeiro_venc, i) for i in range(1, prazo)]

    dias = [carencia_dias] + [(datas_venc[i] - datas_venc[i-1]).days for i in range(1, prazo)]
    dias_acum = [dias[0]]
    for i in range(1, prazo):
        dias_acum.append(dias_acum[-1] + dias[i])

    # Fator de desconto acumulado (método da planilha, colunas K e L)
    indices = [(1 / (1 + taxa_nominal_am)) ** (d / 30) for d in dias_acum]
    indices_acum = [indices[0]]
    for i in range(1, prazo):
        indices_acum.append(indices_acum[-1] + indices[i])

    pmt = total_financiado / indices_acum[-1]
    total_divida = prazo * pmt

    try:
        taxa_nom = float(nf.rate(prazo, pmt, -total_financiado))
    except:
        taxa_nom = 0.0

    # CET via IRR (fluxo ajustado pela carência)
    skip = carencia_dias // 30 - 1  # 30dd→0, 60dd→1, 90dd→2
    cashflows = [-valor_aprovado] + [0] * skip + [pmt] * prazo
    cet_am = irr(cashflows) or 0.0
    cet_aa = (1 + cet_am) ** 12 - 1

    return PMTResult(prazo, total_financiado, taxa_nominal_am, pmt,
                     total_divida, cet_am, cet_aa, taxa_nom)


# ── Comissionamento (I34:I38) ────────────────────────────────────────────────

def calc_comissionamento(tipo: str, prazo: int) -> float:
    t = (tipo or "").strip().upper()
    tabelas = {
        "EMBAIXADOR":           {12: 0.015, 24: 0.015, 36: 0.02, 48: 0.025, 60: 0.03},
        "ADM":                  {12: 0.015, 24: 0.015, 36: 0.015, 48: 0.015, 60: 0.015},
        "CAMPANHA EMBAIXADOR":  {12: 0.01, 24: 0.01, 36: 0.01, 48: 0.01, 60: 0.01},
        "CAMPANHA ADM":         {12: 0.01, 24: 0.01, 36: 0.01, 48: 0.01, 60: 0.01},
    }
    return tabelas.get(t, {}).get(prazo, 0.0)


# ── Comprometimento (E34:F38) ────────────────────────────────────────────────

def calc_comprometimento(pmt, receita, risco_scr, vencido, taxa_extra: bool):
    num = pmt + vencido / 12 + risco_scr / 12
    den = (receita + pmt) if taxa_extra else receita
    return num / den if den else 0


# ── Elegibilidade (aba Elegibilidade) ────────────────────────────────────────

def calc_status_geral(d3, d5, d7, d9, d_pmt_flags, d_rg_flags):
    d16, d23 = sum(d_pmt_flags), sum(d_rg_flags)
    if d3==0 and d5==0 and d7==0 and d9==0 and d16==0 and d23==0: return "ELEGÍVEL"
    if d5==1 or d9==1 or d7==1 or d16==5: return "INELEGÍVEL"
    if d3==1: return "COMITÊ INVESTIDORES"
    if d16>=1 and d16<5 and d23==0: return "PARCIALMENTE ELEGÍVEL"
    if d3==0 and d5==0 and d7==0 and d9==0 and d16==0 and d23==5: return "ELEGÍVEL COM RG"
    if d16<5 and d23<=5 and d23>0: return "PARCIALMENTE ELEGÍVEL COM RG"
    return "INELEGÍVEL"

def calc_status_prazo(d3, d5, d7, d9, d_pmt, d_rg):
    if d3==0 and d5==0 and d7==0 and d9==0 and d_pmt==0 and d_rg==0: return "ELEGÍVEL"
    if d5==1 or d9==1 or d7==1 or d_pmt==1: return "INELEGÍVEL"
    if d3==1: return "COMITÊ INVESTIDORES"
    if d3==0 and d5==0 and d7==0 and d9==0 and d_pmt==0 and d_rg==1: return "ELEGÍVEL COM RG"
    return "INELEGÍVEL"


# ══════════════════════════════════════════════════════════════════════════════
# FUNÇÃO PRINCIPAL
# ══════════════════════════════════════════════════════════════════════════════

@dataclass
class FrontResult:
    media_receita_total: float
    receita_total_anual: float
    media_receita_ordinaria: float
    receita_ordinaria_anual: float
    media_despesas: float
    despesa_anual: float
    taxa_media: float           # C29
    fin_und: float              # E29
    financ_receita: float       # I29
    saldo_ordinario: float      # G13
    saldo_total: float          # I13
    superavit_deficit: str      # G12
    inad_3m_pct: float          # I8
    inad_12m_pct: float         # I11
    pmts: dict                  # {12: PMTResult, ...}
    comprometimento_total: dict
    comprometimento_ordinario: dict
    comissionamento_pct: dict
    status_geral: str
    status_por_prazo: dict
    comite_investidores: str    # B41
    necessario_rg: str          # B40
    inelegivel_risco: str       # B42


def comite_credito(
    # Receita total (3 meses)
    receita_total_1: float, receita_total_2: float, receita_total_3: float,
    # Receita ordinária (3 meses)
    receita_ord_1: float, receita_ord_2: float, receita_ord_3: float,
    # Despesas (3 meses)
    despesa_1: float, despesa_2: float, despesa_3: float,
    # Consultas CNPJ
    serasa_cnpj: float, risco_scr_cnpj: float,
    vencido_prejuizo_cnpj: float, divida_ativa_cnpj: float,
    polo_passivo_cnpj: float,
    # Consultas CPF
    serasa_cpf: float, risco_scr_cpf: float,
    vencido_prejuizo_cpf: float, polo_passivo_cpf: float,
    # Condomínio
    qtd_und: int,
    inad_condoconta: str,       # "SIM" / "NÃO"
    rg: str,                    # "S" / "N"
    # Financiamento
    valor_solicitado: float,
    valor_aprovado: float,
    taxa_nominal_am: float,     # ex: 0.024
    spread: float,              # ex: 0.07
    carencia: str,              # "30dd" / "60dd" / "90dd"
    tipo_comissao: str,         # "Embaixador"/"ADM"/"Campanha Embaixador"/"Campanha ADM"/"NÃO"
    necessita_taxa_extra: str,  # "SIM" / "NÃO"
    # Inadimplência
    inad_3m: float,
    inad_12m: float,
    # Opcionais
    moneyplus_pct: float = 0.005,
    data_contratacao: Optional[date] = None,
) -> FrontResult:

    if data_contratacao is None:
        data_contratacao = date.today()

    carencia_dias = {"30dd": 30, "60dd": 60, "90dd": 90}.get(carencia.strip(), 30)
    taxa_extra = necessita_taxa_extra.strip().upper() == "SIM"
    prazos = [12, 24, 36, 48, 60]

    # Médias
    mr_total = safe_avg(receita_total_1, receita_total_2, receita_total_3)
    mr_ord   = safe_avg(receita_ord_1, receita_ord_2, receita_ord_3)
    m_desp   = safe_avg(despesa_1, despesa_2, despesa_3)

    # Anuais
    ra_total = mr_total * 12
    ra_ord   = mr_ord * 12
    da       = m_desp * 12

    # Indicadores
    taxa_media    = mr_total / qtd_und if qtd_und else 0
    fin_und       = valor_aprovado / qtd_und if qtd_und else 0
    financ_rec    = valor_aprovado / mr_total if mr_total else 0
    saldo_ord     = mr_ord - m_desp
    saldo_total   = mr_total - m_desp
    sup_def       = "Superavit" if saldo_total >= 1 else "Déficit"
    inad_3m_pct   = inad_3m / mr_total if mr_total else 0
    inad_12m_pct  = inad_12m / mr_total if mr_total else 0

    # PMTs
    pmts = {}
    for p in prazos:
        pmts[p] = calc_pmt(valor_aprovado, spread, taxa_nominal_am, 0, 0,
                           moneyplus_pct, p, data_contratacao, carencia_dias)

    # Comprometimento
    comp_t = {p: calc_comprometimento(pmts[p].pmt, mr_total, risco_scr_cnpj,
              vencido_prejuizo_cnpj, taxa_extra) for p in prazos}
    comp_o = {p: calc_comprometimento(pmts[p].pmt, mr_ord, risco_scr_cnpj,
              vencido_prejuizo_cnpj, taxa_extra) for p in prazos}

    # Comissionamento
    comiss = {p: calc_comissionamento(tipo_comissao, p) for p in prazos}

    # Elegibilidade
    d3 = 0 if qtd_und >= 25 else 1
    fin_60 = pmts[60].total_financiado
    pmt_60 = pmts[60].pmt
    if taxa_extra:
        d5 = 0 if (risco_scr_cnpj + vencido_prejuizo_cnpj + fin_60
                    < ra_total + pmt_60 * 12) else 1
    else:
        d5 = 0 if (risco_scr_cnpj + vencido_prejuizo_cnpj + fin_60
                    < ra_total) else 1
    d7 = 1 if serasa_cnpj > 0 else 0
    d9 = 1 if inad_condoconta.strip().upper() == "SIM" else 0

    d_pmt = [1 if comp_o[p] >= 0.30 else 0 for p in prazos]
    d_rg  = [0 if pmts[p].total_financiado < 300000
             else (0 if rg.strip().upper() == "S" else 1) for p in prazos]

    status_g = calc_status_geral(d3, d5, d7, d9, d_pmt, d_rg)
    status_p = {p: calc_status_prazo(d3, d5, d7, d9, d_pmt[i], d_rg[i])
                for i, p in enumerate(prazos)}

    # Flags
    comite_inv = "COMITÊ INVESTIDORES" if (
        qtd_und < 25 or serasa_cnpj > 0 or serasa_cpf > 0
        or (vencido_prejuizo_cnpj + risco_scr_cnpj) > ra_total) else ""
    nec_rg = "NECESSÁRIO RG" if sum(d_rg) != 0 else ""
    inel_risco = "INELEGÍVEL - RISCO TOMADO MAIOR QUE A RECEITA ANUAL" if d5 == 1 else ""

    return FrontResult(
        media_receita_total=mr_total, receita_total_anual=ra_total,
        media_receita_ordinaria=mr_ord, receita_ordinaria_anual=ra_ord,
        media_despesas=m_desp, despesa_anual=da,
        taxa_media=taxa_media, fin_und=fin_und, financ_receita=financ_rec,
        saldo_ordinario=saldo_ord, saldo_total=saldo_total,
        superavit_deficit=sup_def, inad_3m_pct=inad_3m_pct,
        inad_12m_pct=inad_12m_pct, pmts=pmts,
        comprometimento_total=comp_t, comprometimento_ordinario=comp_o,
        comissionamento_pct=comiss, status_geral=status_g,
        status_por_prazo=status_p, comite_investidores=comite_inv,
        necessario_rg=nec_rg, inelegivel_risco=inel_risco,
    )

resultado = comite_credito(
    receita_total_1=9112.02, receita_total_2=9915.49, receita_total_3=8809.94,
    receita_ord_1=5889.10, receita_ord_2=5889.10, receita_ord_3=5889.10,
    despesa_1=9569.98, despesa_2=9099.50, despesa_3=8201.73,
    serasa_cnpj=0, risco_scr_cnpj=0, vencido_prejuizo_cnpj=0,
    divida_ativa_cnpj=0, polo_passivo_cnpj=0,
    serasa_cpf=0, risco_scr_cpf=0, vencido_prejuizo_cpf=0, polo_passivo_cpf=0,
    qtd_und=18, inad_condoconta="NÃO", rg="S",
    valor_solicitado=58000, valor_aprovado=120000,
    taxa_nominal_am=0.024, spread=0.07,
    carencia="30dd", tipo_comissao="NÃO",
    necessita_taxa_extra="SIM",
    inad_3m=720.40, inad_12m=0,
)

# Acessar resultados:
print(resultado.pmts[12].pmt)           # ~12785.85
print(resultado.comprometimento_total[24])  # ~0.4423
print(resultado.status_geral)            # "INELEGÍVEL"
import json
import jsonfrom dataclasses import asdict
print(json.dumps(asdict(resultado), indent=2))
