from pydantic import BaseModel


class SimulacaoInput(BaseModel):
    valor_solicitado: float
    inadimplencia: float
    receita_media: float
    despesa_media: float
    serasa_score: int
    prazo: int


class SimulacaoResult(BaseModel):
    pmt: float
    cet: float
    parecer: str
    iof: float
    total_financiado: float
    total_divida: float
