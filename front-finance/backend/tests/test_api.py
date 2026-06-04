PAYLOAD = {
    "mes_ano": "2024-01",
    "parecer": "Simulação",
    "condominio": "Cond Teste",
    "cnpj": "12.345.678/0001-99",
    "uf": "SP",
    "unidades": 30,
    "solicitado": 50000.0,
    "aprovado": 50000.0,
    "taxa_nominal": 0.015,
    "spread": 0.0,
    "carencia": 30,
    "receita_total_media": 20000.0,
    "receita_ordinaria_media": 18000.0,
    "despesas_media": 15000.0,
    "created_at": "2024-01-15",
}

SIMULATE_PAYLOAD = {
    "valor_solicitado": 50000,
    "inadimplencia": 0.03,
    "receita_media": 20000,
    "despesa_media": 15000,
    "serasa_score": 700,
    "prazo": 24,
}


def test_listar_financiamentos_vazio(client):
    resp = client.get("/api/v1/financiamentos")
    assert resp.status_code == 200
    assert resp.json()["items"] == []


def test_criar_e_listar_financiamento(client):
    resp = client.post("/api/v1/financiamentos", json=PAYLOAD)
    assert resp.status_code == 201
    lista = client.get("/api/v1/financiamentos").json()
    assert len(lista["items"]) == 1


def test_detalhe_financiamento(client):
    id_ = client.post("/api/v1/financiamentos", json=PAYLOAD).json()["id"]
    resp = client.get(f"/api/v1/financiamentos/{id_}")
    assert resp.status_code == 200
    assert resp.json()["id"] == id_


def test_deletar_financiamento(client):
    id_ = client.post("/api/v1/financiamentos", json=PAYLOAD).json()["id"]
    resp = client.delete(f"/api/v1/financiamentos/{id_}")
    assert resp.status_code == 204
    assert client.get(f"/api/v1/financiamentos/{id_}").status_code == 404


def test_simular(client):
    resp = client.post("/api/v1/simulate", json=SIMULATE_PAYLOAD)
    assert resp.status_code == 200
    data = resp.json()
    assert "pmt" in data
    assert "cet" in data
    assert "parecer" in data
