from fastapi import APIRouter

from app.schemas.simulation import SimulacaoInput, SimulacaoResult
from app.services.comite_credito import calcular_elegibilidade

router = APIRouter(prefix="/api/v1")


@router.post("/simulate", response_model=SimulacaoResult)
def simulate(input: SimulacaoInput) -> SimulacaoResult:
    return calcular_elegibilidade(input)
