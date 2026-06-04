from typing import Optional

from sqlmodel import Field, SQLModel


class Financiamento(SQLModel, table=True):
    __tablename__ = "financiamento"

    id: Optional[int] = Field(default=None, primary_key=True)
    mes_ano: Optional[str] = None
    parecer: Optional[str] = None
    motivo_rejeicao: Optional[str] = None
    parecer_credito: Optional[str] = None
    condominio: Optional[str] = None
    cnpj: Optional[str] = None
    uf: Optional[str] = None
    implantacao_condominio: Optional[str] = None
    possui_rg: Optional[int] = None
    unidades: Optional[int] = None
    inadimplencia_abs_3m: Optional[float] = None
    inadimplencia_abs_12m: Optional[float] = None
    inadimplencia_pct_3m: Optional[float] = None
    inadimplencia_pct_12m: Optional[float] = None
    inadimplente_condoconta: Optional[int] = None
    taxa_media: Optional[float] = None
    taxa_extra_maxima: Optional[float] = None
    receita_total_media: Optional[float] = None
    receita_ordinaria_media: Optional[float] = None
    despesas_media: Optional[float] = None
    solicitado: Optional[float] = None
    aprovado: Optional[float] = None
    declinado: Optional[float] = None
    taxa_extra: Optional[str] = None
    carencia: Optional[int] = None
    taxa_nominal: Optional[float] = None
    spread: Optional[float] = None
    comissao: Optional[str] = None
    finalidade: Optional[str] = None
    orcamento: Optional[str] = None
    financiamento_receita: Optional[float] = None
    created_at: Optional[str] = None


class CondicaoFinanciamento(SQLModel, table=True):
    __tablename__ = "condicoes_financiamento"

    id: Optional[int] = Field(default=None, primary_key=True)
    financiamento_id: int = Field(foreign_key="financiamento.id")
    pmt_12: Optional[float] = None
    cet_12x: Optional[float] = None
    pmt_receita_12: Optional[float] = None
    valor_financiado_12: Optional[float] = None
    pmt_24: Optional[float] = None
    cet_24x: Optional[float] = None
    pmt_receita_24: Optional[float] = None
    valor_financiado_24: Optional[float] = None
    pmt_36: Optional[float] = None
    cet_36x: Optional[float] = None
    pmt_receita_36: Optional[float] = None
    valor_financiado_36: Optional[float] = None
    pmt_48: Optional[float] = None
    cet_48x: Optional[float] = None
    pmt_receita_48: Optional[float] = None
    valor_financiado_48: Optional[float] = None
    pmt_60: Optional[float] = None
    cet_60x: Optional[float] = None
    pmt_receita_60: Optional[float] = None
    valor_financiado_60: Optional[float] = None


class InfoFinanceiraCompliance(SQLModel, table=True):
    __tablename__ = "informacoes_financeiras_compliance"

    id: Optional[int] = Field(default=None, primary_key=True)
    financiamento_id: int = Field(foreign_key="financiamento.id")
    receita_total_media_m1: Optional[float] = None
    receita_total_media_m2: Optional[float] = None
    receita_total_media_m3: Optional[float] = None
    receita_total_media_anual: Optional[float] = None
    receita_ord_media_m1: Optional[float] = None
    receita_ord_media_m2: Optional[float] = None
    receita_ord_media_m3: Optional[float] = None
    receita_ord_media_anual: Optional[float] = None
    despesas_media_m1: Optional[float] = None
    despesas_media_m2: Optional[float] = None
    despesas_media_m3: Optional[float] = None
    despesas_media_anual: Optional[float] = None
    saldo_total: Optional[float] = None
    saldo_ordinarias: Optional[float] = None
    serasa_cnpj: Optional[str] = None
    scr_cnpj: Optional[str] = None
    scr_cnpj_vencido: Optional[float] = None
    divida_ativa_risco: Optional[str] = None
    vadu_cnpj_polo_passivo: Optional[str] = None
