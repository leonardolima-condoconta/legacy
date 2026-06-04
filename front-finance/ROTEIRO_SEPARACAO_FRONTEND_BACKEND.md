# Roteiro: Separação Frontend / Backend

## Contexto

O projeto `front-finance` é atualmente um SPA 100% client-side: todo o SQLite roda no browser via WASM (sql.js), sem nenhum servidor. O objetivo é separar o frontend do backend para que as regras de negócio (cálculos de PMT, CET, elegibilidade do Comitê de Crédito) rodem em Python server-side.

**Stack definida:**
- **Frontend:** Vite + React + JavaScript (sem mudanças de stack)
- **Backend:** Python + FastAPI + Pydantic + Pydantic-Settings + SQLModel
- **Banco:** SQLite (arquivo `data/financiamento.db` reutilizado)
- **Infra:** Docker Compose (monorepo)

---

## Protocolo do Loop de Execução

### Sinalização de Progresso

Antes de iniciar **cada fase**, emita exatamente este sinal no output:

```
=== INICIANDO FASE X/5: [NOME DA FASE] ===
```

Ao concluir cada fase:

```
=== FASE X/5 CONCLUÍDA ===
```

Exemplo para a Fase 1:
```bash
echo "=== INICIANDO FASE 1/5: REORGANIZAR REPOSITÓRIO ==="
# ... executa os passos ...
echo "=== FASE 1/5 CONCLUÍDA ==="
```

### Critério de Encerramento do Loop

Ao final de **cada iteração**, execute o comando de verificação abaixo.
Se o resultado for `TESTES: 100% OK`, o loop **deve ser encerrado imediatamente**.

```bash
echo "=== VERIFICANDO TESTES ===" && \
cd backend && python -m pytest tests/ -q --tb=no 2>&1 | tail -1 && cd .. && \
cd frontend && npx vitest run --reporter=dot --run 2>&1 | tail -3 && cd .. && \
echo "=== TESTES: 100% OK — LOOP ENCERRADO ==="
```

O loop encerra quando:
1. `pytest` exibe `X passed` (sem `failed` ou `error`)
2. `vitest` exibe `X passed` (sem `failed` ou `error`)

Se qualquer teste falhar, o loop continua para a próxima iteração corrigindo os erros.

---

## Estrutura Final do Repositório

```
front-finance/
├── frontend/                   ← código atual movido para cá
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── Dockerfile
├── backend/
│   ├── app/
│   │   ├── main.py             # FastAPI app, CORS, lifespan
│   │   ├── config.py           # pydantic-settings BaseSettings
│   │   ├── database.py         # engine SQLite + get_session() dep
│   │   ├── models/
│   │   │   ├── financiamento.py  # SQLModel table=True models
│   │   │   └── sindico.py
│   │   ├── schemas/
│   │   │   ├── financiamento.py  # FinanciamentoCreate, FinanciamentoRead
│   │   │   └── simulation.py     # SimulacaoInput, SimulacaoResult
│   │   ├── routers/
│   │   │   ├── financiamentos.py # CRUD endpoints
│   │   │   └── simulation.py     # POST /simulate
│   │   └── services/
│   │       └── comite_credito.py # port do financing.js → Python puro
│   ├── tests/
│   │   ├── conftest.py           # TestClient + SQLite in-memory
│   │   ├── test_calculos.py      # testes unitários das funções financeiras
│   │   └── test_api.py           # testes de integração dos endpoints
│   ├── pyproject.toml
│   └── Dockerfile
├── data/
│   └── financiamento.db        ← banco existente reutilizado via volume Docker
└── docker-compose.yml
```

---

## Fluxo de Dados

```
Browser → Vite dev server (5173) → proxy /api/* → FastAPI (8000) → SQLite
```

Em desenvolvimento, o Vite faz proxy transparente. Em produção, Nginx faz o mesmo roteamento.

---

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/v1/financiamentos` | Lista com paginação e filtros |
| `POST` | `/api/v1/financiamentos` | Salva nova análise |
| `GET` | `/api/v1/financiamentos/{id}` | Detalhe de uma análise |
| `DELETE` | `/api/v1/financiamentos/{id}` | Remove análise |
| `POST` | `/api/v1/simulate` | Calcula PMT/CET/elegibilidade (sem persistir) |

---

## Fases de Implementação

---

### Fase 1 — Reorganizar o Repositório

> Sinal de início: `echo "=== INICIANDO FASE 1/5: REORGANIZAR REPOSITÓRIO ==="`

**Passo 1.1 — Mover o frontend para `frontend/`**
- Mover todo conteúdo atual (`src/`, `package.json`, `vite.config.js`, `index.html`, `public/`) para `front-finance/frontend/`
- Manter `data/` na raiz (banco SQLite compartilhado com o backend)
- Remover `public/sql-wasm.wasm` (o browser não precisará mais de SQLite)

**Arquivos a mover:**
```
package.json          → frontend/package.json
vite.config.js        → frontend/vite.config.js
index.html            → frontend/index.html
src/                  → frontend/src/
public/               → frontend/public/  (sem sql-wasm.wasm)
```

> Sinal de conclusão: `echo "=== FASE 1/5 CONCLUÍDA ==="`

---

### Fase 2 — Criar o Backend Python

> Sinal de início: `echo "=== INICIANDO FASE 2/5: BACKEND PYTHON ==="`

**Passo 2.1 — Scaffolding do projeto**

Criar `backend/pyproject.toml` com dependências:
```toml
[project]
name = "front-finance-api"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi",
    "uvicorn[standard]",
    "sqlmodel",
    "pydantic-settings",
    "python-dotenv",
]

[project.optional-dependencies]
dev = ["pytest", "httpx"]
```

---

**Passo 2.2 — `app/config.py` (pydantic-settings)**

```python
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    env: str = "development"
    database_url: str = "sqlite:///./data/financiamento.db"
    cors_origins: list[str] = ["http://localhost:5173"]

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()
```

---

**Passo 2.3 — `app/database.py`**

```python
from sqlmodel import SQLModel, create_engine, Session
from app.config import settings
from typing import Generator

engine = create_engine(settings.database_url)

def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
```

---

**Passo 2.4 — `app/models/` — SQLModel table models**

Mapear as 4 tabelas existentes do `data/financiamento.db` (referência: `src/services/database/queries.js`):

- `Financiamento` — tabela principal (condominio, CNPJ, UF, parecer, etc.)
- `CondicaoFinanciamento` — PMT/CET por prazo (FK → Financiamento)
- `InfoFinanceiraCompliance` — dados financeiros mensais (FK → Financiamento)
- `Sindico` — dados do avalista (FK → Financiamento)

Cada model usa `class Modelo(SQLModel, table=True)`.

---

**Passo 2.5 — `app/schemas/` — Pydantic schemas**

```python
# schemas/financiamento.py
class FinanciamentoCreate(BaseModel): ...  # payload do POST
class FinanciamentoRead(BaseModel): ...    # response com joins

# schemas/simulation.py
class SimulacaoInput(BaseModel): ...       # campos do formulário
class SimulacaoResult(BaseModel): ...      # PMT/CET/status por prazo
```

---

**Passo 2.6 — `app/services/comite_credito.py`**

Port fiel do `src/services/calculations/financing.js`:
- `calcular_pmt(principal, taxa, prazo) -> float`
- `calcular_cet(pmt, principal, prazo, iof) -> float`
- `calcular_iof(principal, prazo) -> float`
- `calcular_elegibilidade(input: SimulacaoInput) -> SimulacaoResult`

Python puro, sem dependências externas.

> **Nota:** O comentário no `financing.js` diz "port of comite_credito.py". Verificar se existe um original Python antes de portar do JS.

---

**Passo 2.7 — `app/routers/financiamentos.py`**

```python
router = APIRouter(prefix="/api/v1/financiamentos")

@router.get("/")           # lista paginada com filtros: parecer, search, page
@router.post("/")          # cria registro + condicoes + info_financeira + sindico
@router.get("/{id}")       # detalhe com todos os relacionamentos
@router.delete("/{id}")    # remove em cascata
```

**`app/routers/simulation.py`**

```python
router = APIRouter(prefix="/api/v1")

@router.post("/simulate")  # recebe SimulacaoInput, retorna SimulacaoResult (sem gravar no DB)
```

---

**Passo 2.8 — `app/main.py`**

```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel
from app.database import engine
from app.config import settings
from app.routers import financiamentos, simulation

@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)  # não recria tabelas existentes
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, ...)
app.include_router(financiamentos.router)
app.include_router(simulation.router)
```

> Sinal de conclusão: `echo "=== FASE 2/5 CONCLUÍDA ==="`

---

### Fase 3 — Adaptar o Frontend

> Sinal de início: `echo "=== INICIANDO FASE 3/5: ADAPTAR FRONTEND ==="`

**Passo 3.1 — Adicionar proxy no `vite.config.js`**

```js
export default defineConfig({
  // ...config existente...
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
```

---

**Passo 3.2 — Criar `src/services/api/`**

```
src/services/api/
├── client.js           # fetch wrapper: base URL, tratamento de erros
├── financiamentos.js   # listFinanciamentos(), createFinanciamento(), deleteFinanciamento()
└── simulation.js       # runSimulation(input)
```

Exemplo de `client.js`:
```js
const BASE = '/api/v1'

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}
```

---

**Passo 3.3 — Remover dependências de sql.js**

- Deletar `src/services/database/store.js`
- Deletar `src/services/database/queries.js`
- Remover `sql.js` do `package.json`
- Deletar `public/sql-wasm.wasm`
- Remover fetch do `.db` do startup

---

**Passo 3.4 — Atualizar hooks**

| Hook | Mudança |
|------|---------|
| `useFinancings.js` | Substituir queries SQLite por `listFinanciamentos(params)` |
| `useSimulation.js` | Substituir cálculo local por `runSimulation(input)` (manter debounce) |
| `useDatabase.js` | **Remover completamente** |

Adicionar `loading: boolean` e `error: Error | null` nos hooks que antes eram síncronos.

> Sinal de conclusão: `echo "=== FASE 3/5 CONCLUÍDA ==="`

---

### Fase 4 — Docker

> Sinal de início: `echo "=== INICIANDO FASE 4/5: DOCKER ==="`

**Passo 4.1 — `backend/Dockerfile`**

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY pyproject.toml .
RUN pip install .
COPY app/ ./app/
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Passo 4.2 — `frontend/Dockerfile`**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json .
RUN npm install
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

**Passo 4.3 — `docker-compose.yml` na raiz**

```yaml
version: "3.9"

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./data:/app/data        # banco SQLite persiste no host
    environment:
      - DATABASE_URL=sqlite:///./data/financiamento.db
      - CORS_ORIGINS=["http://localhost:5173"]

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend
```

> Sinal de conclusão: `echo "=== FASE 4/5 CONCLUÍDA ==="`

---

### Fase 5 — Testes

> Sinal de início: `echo "=== INICIANDO FASE 5/5: TESTES ==="`

Esta fase define os testes que servem como critério de encerramento do loop.
**Todos os testes abaixo devem passar para o loop ser encerrado.**

---

#### Backend — `tests/test_calculos.py` (5 testes unitários)

```python
from app.services.comite_credito import calcular_pmt, calcular_cet, calcular_iof, calcular_elegibilidade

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
    from app.schemas.simulation import SimulacaoInput
    input_ok = SimulacaoInput(
        valor_solicitado=50_000,
        inadimplencia=0.03,       # 3% — abaixo do limite
        receita_media=20_000,
        despesa_media=15_000,
        serasa_score=700,
        prazo=24,
    )
    resultado = calcular_elegibilidade(input_ok)
    assert resultado.parecer == "APROVADO"

def test_elegibilidade_reprovado():
    # Condomínio com inadimplência alta → parecer REPROVADO
    from app.schemas.simulation import SimulacaoInput
    input_ruim = SimulacaoInput(
        valor_solicitado=50_000,
        inadimplencia=0.30,       # 30% — acima do limite
        receita_media=20_000,
        despesa_media=19_500,
        serasa_score=300,
        prazo=24,
    )
    resultado = calcular_elegibilidade(input_ruim)
    assert resultado.parecer == "REPROVADO"
```

---

#### Backend — `tests/test_api.py` (5 testes de integração)

```python
from fastapi.testclient import TestClient
from sqlmodel import create_engine, Session, SQLModel
from app.main import app
from app.database import get_session
import pytest

@pytest.fixture
def client():
    test_engine = create_engine("sqlite:///:memory:")
    SQLModel.metadata.create_all(test_engine)
    def override():
        with Session(test_engine) as s:
            yield s
    app.dependency_overrides[get_session] = override
    yield TestClient(app)
    app.dependency_overrides.clear()

def test_listar_financiamentos_vazio(client):
    resp = client.get("/api/v1/financiamentos")
    assert resp.status_code == 200
    assert resp.json()["items"] == []

def test_criar_e_listar_financiamento(client):
    payload = { ... }  # payload mínimo válido conforme FinanciamentoCreate
    resp = client.post("/api/v1/financiamentos", json=payload)
    assert resp.status_code == 201
    lista = client.get("/api/v1/financiamentos").json()
    assert len(lista["items"]) == 1

def test_detalhe_financiamento(client):
    payload = { ... }
    id_ = client.post("/api/v1/financiamentos", json=payload).json()["id"]
    resp = client.get(f"/api/v1/financiamentos/{id_}")
    assert resp.status_code == 200
    assert resp.json()["id"] == id_

def test_deletar_financiamento(client):
    payload = { ... }
    id_ = client.post("/api/v1/financiamentos", json=payload).json()["id"]
    resp = client.delete(f"/api/v1/financiamentos/{id_}")
    assert resp.status_code == 204
    assert client.get(f"/api/v1/financiamentos/{id_}").status_code == 404

def test_simular(client):
    payload = {
        "valor_solicitado": 50000,
        "inadimplencia": 0.03,
        "receita_media": 20000,
        "despesa_media": 15000,
        "serasa_score": 700,
        "prazo": 24,
    }
    resp = client.post("/api/v1/simulate", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "pmt" in data
    assert "cet" in data
    assert "parecer" in data
```

---

#### Frontend — `src/services/api/client.test.js` (2 testes)

```js
import { describe, it, expect, vi } from 'vitest'
import { apiFetch } from './client'

describe('apiFetch', () => {
  it('retorna JSON em caso de sucesso', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ items: [] }),
    })
    const result = await apiFetch('/financiamentos')
    expect(result).toEqual({ items: [] })
  })

  it('lança erro em caso de status não-ok', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 })
    await expect(apiFetch('/financiamentos/999')).rejects.toThrow('API error 404')
  })
})
```

---

#### Resumo dos Testes (12 ao total)

| # | Arquivo | Teste | Tipo |
|---|---------|-------|------|
| 1 | `test_calculos.py` | `test_pmt_valor_conhecido` | unitário |
| 2 | `test_calculos.py` | `test_iof_valor_conhecido` | unitário |
| 3 | `test_calculos.py` | `test_cet_maior_que_taxa_nominal` | unitário |
| 4 | `test_calculos.py` | `test_elegibilidade_aprovado` | unitário |
| 5 | `test_calculos.py` | `test_elegibilidade_reprovado` | unitário |
| 6 | `test_api.py` | `test_listar_financiamentos_vazio` | integração |
| 7 | `test_api.py` | `test_criar_e_listar_financiamento` | integração |
| 8 | `test_api.py` | `test_detalhe_financiamento` | integração |
| 9 | `test_api.py` | `test_deletar_financiamento` | integração |
| 10 | `test_api.py` | `test_simular` | integração |
| 11 | `client.test.js` | `retorna JSON em caso de sucesso` | unitário |
| 12 | `client.test.js` | `lança erro em caso de status não-ok` | unitário |

> Sinal de conclusão: `echo "=== FASE 5/5 CONCLUÍDA ==="`

---

## Comando Final de Verificação

Execute ao final de cada iteração do loop:

```bash
echo "=== VERIFICANDO TESTES ===" && \
cd backend && python -m pytest tests/ -q --tb=no 2>&1 | tail -1 && cd .. && \
cd frontend && npx vitest run --reporter=dot 2>&1 | tail -3 && cd ..
```

**Resultado esperado quando 100% passando:**
```
10 passed
12 passed
```

Quando ambas as linhas mostrarem apenas `passed` (sem `failed` ou `error`):
```bash
echo "=== TESTES: 100% OK — IMPLEMENTAÇÃO COMPLETA — LOOP ENCERRADO ==="
```

---

## Arquivos Críticos de Referência

| Arquivo | Relevância |
|---------|-----------|
| `src/services/calculations/financing.js` | Lógica de cálculo a ser portada para Python |
| `src/services/database/queries.js` | Schema das 4 tabelas SQLite |
| `src/services/database/store.js` | Código a ser removido do frontend |
| `src/hooks/useSimulation.js` | Hook a ser adaptado para chamar `POST /simulate` |
| `src/hooks/useFinancings.js` | Hook a ser adaptado para chamar `GET /financiamentos` |
| `src/hooks/useDatabase.js` | Hook a ser removido |
| `data/financiamento.db` | Banco existente reutilizado no backend via volume |
