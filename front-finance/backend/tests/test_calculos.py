from app.schemas.simulation import SimulacaoInput
from app.services.comite_credito import (
    calcular_cet,
    calcular_elegibilidade,
    calcular_iof,
    calcular_pmt,
)


def test_pmt_valor_conhecido():
    # R$100.000, taxa 1,5%/mês, 24 meses → ~R$4.871 (tolerância ±1)
    resultado = calcular_pmt(100_000, 0.015, 24)
    assert abs(resultado - 4871) < 1


def test_iof_valor_conhecido():
    # IOF para R$100.000 em 24 meses deve ser > 0
    resultado = calcular_iof(100_000, 24)
    assert resultado > 0


def test_cet_maior_que_taxa_nominal():
    # CET sempre deve ser maior que a taxa nominal (inclui IOF e custos)
    pmt = calcular_pmt(100_000, 0.015, 24)
    iof = calcular_iof(100_000, 24)
    cet = calcular_cet(pmt, 100_000, 24, iof)
    assert cet > 0.015


def test_elegibilidade_aprovado():
    # Condomínio com boa saúde financeira → parecer APROVADO
    input_ok = SimulacaoInput(
        valor_solicitado=50_000,
        inadimplencia=0.03,
        receita_media=20_000,
        despesa_media=15_000,
        serasa_score=700,
        prazo=24,
    )
    resultado = calcular_elegibilidade(input_ok)
    assert resultado.parecer == "APROVADO"


def test_elegibilidade_reprovado():
    # Condomínio com inadimplência alta → parecer REPROVADO
    input_ruim = SimulacaoInput(
        valor_solicitado=50_000,
        inadimplencia=0.30,
        receita_media=20_000,
        despesa_media=19_500,
        serasa_score=300,
        prazo=24,
    )
    resultado = calcular_elegibilidade(input_ruim)
    assert resultado.parecer == "REPROVADO"
