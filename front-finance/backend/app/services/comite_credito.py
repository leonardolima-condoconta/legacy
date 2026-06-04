import math
from datetime import date, timedelta

from app.schemas.simulation import SimulacaoInput, SimulacaoResult

LIMITE_INADIMPLENCIA = 0.10
LIMITE_COMPROMETIMENTO = 0.30
LIMITE_SERASA = 500


def calcular_iof(principal: float, prazo: int) -> float:
    """Calculates IOF for a loan.

    Uses simplified IOF model: 0.0038 adicional + daily rate of 0.03/365 per installment.
    """
    if principal <= 0 or prazo <= 0:
        return 0.0

    amort = principal / prazo
    hoje = date.today()

    iof_parcelado = 0.0
    for i in range(prazo):
        dias = 30 * (i + 1)
        if dias > 365:
            iof_parcelado += amort * 0.03
        else:
            iof_parcelado += dias * (0.03 / 365) * amort

    iof_adicional = principal * 0.0038
    return iof_adicional + iof_parcelado


def calcular_pmt(principal: float, taxa: float, prazo: int) -> float:
    """Calculates PMT (monthly payment) using standard amortization formula."""
    if taxa == 0:
        return principal / prazo
    return principal * taxa / (1 - math.pow(1 + taxa, -prazo))


def calcular_cet(pmt: float, principal: float, prazo: int, iof: float) -> float:
    """Calculates CET (effective total cost) using IRR on cash flows.

    Returns monthly CET rate.
    """
    total_financiado = principal + iof
    fluxos = [-total_financiado] + [pmt] * prazo

    r = 0.03
    tol = 1e-12
    max_iter = 200

    for _ in range(max_iter):
        f = sum(fluxos[k] / math.pow(1 + r, k) for k in range(len(fluxos)))
        df = sum(-k * fluxos[k] / math.pow(1 + r, k + 1) for k in range(len(fluxos)))
        if df == 0:
            break
        nr = r - f / df
        if abs(nr - r) < tol:
            return nr
        r = nr

    return r


def calcular_elegibilidade(input: SimulacaoInput) -> SimulacaoResult:
    """Determines loan eligibility and calculates PMT/CET for the requested term."""
    principal = input.valor_solicitado
    prazo = input.prazo
    taxa = 0.015

    iof = calcular_iof(principal, prazo)
    pmt = calcular_pmt(principal + iof, taxa, prazo)
    cet = calcular_cet(pmt, principal, prazo, iof)

    total_financiado = principal + iof
    total_divida = pmt * prazo

    motivos_reprovacao = []

    if input.inadimplencia > LIMITE_INADIMPLENCIA:
        motivos_reprovacao.append("inadimplência acima do limite")

    saldo = input.receita_media - input.despesa_media
    if saldo <= 0:
        motivos_reprovacao.append("saldo negativo")

    comprometimento = pmt / input.receita_media if input.receita_media > 0 else 1
    if comprometimento >= LIMITE_COMPROMETIMENTO:
        motivos_reprovacao.append("comprometimento de renda acima do limite")

    if input.serasa_score < LIMITE_SERASA:
        motivos_reprovacao.append("score Serasa abaixo do mínimo")

    parecer = "REPROVADO" if motivos_reprovacao else "APROVADO"

    return SimulacaoResult(
        pmt=round(pmt, 2),
        cet=round(cet, 6),
        parecer=parecer,
        iof=round(iof, 2),
        total_financiado=round(total_financiado, 2),
        total_divida=round(total_divida, 2),
    )
