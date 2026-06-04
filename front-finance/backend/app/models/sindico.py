from typing import Optional

from sqlmodel import Field, SQLModel


class Sindico(SQLModel, table=True):
    __tablename__ = "sindico"

    id: Optional[int] = Field(default=None, primary_key=True)
    financiamento_id: int = Field(foreign_key="financiamento.id")
    nome: Optional[str] = None
    cpf: Optional[str] = None
    serasa_cpf: Optional[str] = None
    scr_cpf: Optional[str] = None
    scr_cpf_vencido: Optional[float] = None
    vadu_cpf_polo_passivo: Optional[str] = None
    rfb_sindico: Optional[str] = None
    endividamento_receita: Optional[float] = None
