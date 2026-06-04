from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.database import get_session
from app.models.financiamento import CondicaoFinanciamento, Financiamento, InfoFinanceiraCompliance
from app.models.sindico import Sindico
from app.schemas.financiamento import (
    CondicaoCreate,
    FinanciamentoCreate,
    FinanciamentoRead,
    InfoFinanceiraCreate,
    PaginatedFinanciamentos,
    SindicoCreate,
)

router = APIRouter(prefix="/api/v1/financiamentos")


def _build_read(
    fin: Financiamento,
    cond: Optional[CondicaoFinanciamento],
    info: Optional[InfoFinanceiraCompliance],
    sind: Optional[Sindico],
) -> FinanciamentoRead:
    data = fin.model_dump()
    data["condicoes"] = CondicaoCreate(**cond.model_dump()) if cond else None
    data["info_financeira"] = InfoFinanceiraCreate(**info.model_dump()) if info else None
    data["sindico"] = SindicoCreate(**sind.model_dump()) if sind else None
    return FinanciamentoRead(**data)


@router.get("", response_model=PaginatedFinanciamentos)
def list_financiamentos(
    page: int = 1,
    size: int = 20,
    parecer: Optional[str] = None,
    search: Optional[str] = None,
    session: Session = Depends(get_session),
) -> PaginatedFinanciamentos:
    query = select(Financiamento)
    if parecer:
        query = query.where(Financiamento.parecer == parecer)
    if search:
        query = query.where(Financiamento.condominio.contains(search))

    all_items = session.exec(query.order_by(Financiamento.id.desc())).all()
    total = len(all_items)
    offset = (page - 1) * size
    page_items = all_items[offset : offset + size]

    cond_map = {
        c.financiamento_id: c
        for c in session.exec(select(CondicaoFinanciamento)).all()
    }
    info_map = {
        i.financiamento_id: i
        for i in session.exec(select(InfoFinanceiraCompliance)).all()
    }
    sind_map = {
        s.financiamento_id: s
        for s in session.exec(select(Sindico)).all()
    }

    items = [
        _build_read(f, cond_map.get(f.id), info_map.get(f.id), sind_map.get(f.id))
        for f in page_items
    ]
    return PaginatedFinanciamentos(items=items, total=total, page=page, size=size)


@router.post("", response_model=FinanciamentoRead, status_code=201)
def create_financiamento(
    payload: FinanciamentoCreate,
    session: Session = Depends(get_session),
) -> FinanciamentoRead:
    fin_data = payload.model_dump(exclude={"condicoes", "info_financeira", "sindico"})
    fin = Financiamento(**fin_data)
    session.add(fin)
    session.flush()

    cond = None
    if payload.condicoes:
        cond = CondicaoFinanciamento(financiamento_id=fin.id, **payload.condicoes.model_dump())
        session.add(cond)

    info = None
    if payload.info_financeira:
        info = InfoFinanceiraCompliance(
            financiamento_id=fin.id, **payload.info_financeira.model_dump()
        )
        session.add(info)

    sind = None
    if payload.sindico:
        sind = Sindico(financiamento_id=fin.id, **payload.sindico.model_dump())
        session.add(sind)

    session.commit()
    session.refresh(fin)

    return _build_read(fin, cond, info, sind)


@router.get("/{id}", response_model=FinanciamentoRead)
def get_financiamento(id: int, session: Session = Depends(get_session)) -> FinanciamentoRead:
    fin = session.get(Financiamento, id)
    if not fin:
        raise HTTPException(status_code=404, detail="Financiamento não encontrado")

    cond = session.exec(
        select(CondicaoFinanciamento).where(CondicaoFinanciamento.financiamento_id == id)
    ).first()
    info = session.exec(
        select(InfoFinanceiraCompliance).where(InfoFinanceiraCompliance.financiamento_id == id)
    ).first()
    sind = session.exec(select(Sindico).where(Sindico.financiamento_id == id)).first()

    return _build_read(fin, cond, info, sind)


@router.delete("/{id}", status_code=204)
def delete_financiamento(id: int, session: Session = Depends(get_session)) -> None:
    fin = session.get(Financiamento, id)
    if not fin:
        raise HTTPException(status_code=404, detail="Financiamento não encontrado")

    cond = session.exec(
        select(CondicaoFinanciamento).where(CondicaoFinanciamento.financiamento_id == id)
    ).first()
    info = session.exec(
        select(InfoFinanceiraCompliance).where(InfoFinanceiraCompliance.financiamento_id == id)
    ).first()
    sind = session.exec(select(Sindico).where(Sindico.financiamento_id == id)).first()

    for obj in [cond, info, sind]:
        if obj:
            session.delete(obj)

    session.delete(fin)
    session.commit()
