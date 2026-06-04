-- ============================================================
-- MVP - Schema de Financiamento de Condomínios
-- ============================================================

-- Tabela principal: FINANCIAMENTO
CREATE TABLE financiamento (
    id                      SERIAL PRIMARY KEY,
    mes_ano                 DATE NOT NULL,
    parecer                 VARCHAR(50),             -- ex: 'Aprovado', 'Declinado', 'Em análise'
    motivo_rejeicao         TEXT,
    parecer_credito         TEXT,
    condominio              VARCHAR(255) NOT NULL,
    cnpj                    VARCHAR(18) NOT NULL,
    uf                      VARCHAR(2),
    implantacao_condominio  DATE,
    RG                      BOOLEAN DEFAULT FALSE,
    unidades                INTEGER,
    inadimplencia_abs_3m    NUMERIC(15,2),
    inadimplencia_abs_12m   NUMERIC(15,2),
    inadimplencia_pct_3m    NUMERIC(5,2),
    inadimplencia_pct_12m   NUMERIC(5,2),
    inadimplente_condoconta BOOLEAN DEFAULT FALSE,
    taxa_media              NUMERIC(5,4),
    taxa_extra_maxima       NUMERIC(5,4),
    receita_total_media     NUMERIC(15,2),
    receita_ordinaria_media NUMERIC(15,2),
    despesas_media          NUMERIC(15,2),
    solicitado              NUMERIC(15,2),
    aprovado                NUMERIC(15,2),
    declinado               NUMERIC(15,2),
    taxa_extra              NUMERIC(5,4),
    carencia                INTEGER,                 -- em meses
    taxa_nominal            NUMERIC(5,4),
    spread                  NUMERIC(5,4),
    comissao                NUMERIC(5,4),
    finalidade              TEXT,
    orcamento               NUMERIC(15,2),
    financiamento_receita   NUMERIC(5,4),            -- razão financiamento/receita
    created_at              TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- Tabela: CONDICOES_FINANCIAMENTO
-- ============================================================
CREATE TABLE condicoes_financiamento (
    id                  SERIAL PRIMARY KEY,
    financiamento_id    INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,

    -- 12 meses
    pmt_12              NUMERIC(15,2),
    cet_12x             NUMERIC(5,4),
    pmt_receita_12      NUMERIC(5,4),
    valor_financiado_12 NUMERIC(15,2),

    -- 24 meses
    pmt_24              NUMERIC(15,2),
    cet_24x             NUMERIC(5,4),
    pmt_receita_24      NUMERIC(5,4),
    valor_financiado_24 NUMERIC(15,2),

    -- 36 meses
    pmt_36              NUMERIC(15,2),
    cet_36x             NUMERIC(5,4),
    pmt_receita_36      NUMERIC(5,4),
    valor_financiado_36 NUMERIC(15,2),

    -- 48 meses
    pmt_48              NUMERIC(15,2),
    cet_48x             NUMERIC(5,4),
    pmt_receita_48      NUMERIC(5,4),
    valor_financiado_48 NUMERIC(15,2),

    -- 60 meses
    pmt_60              NUMERIC(15,2),
    cet_60x             NUMERIC(5,4),
    pmt_receita_60      NUMERIC(5,4),
    valor_financiado_60 NUMERIC(15,2)
);

-- ============================================================
-- Tabela: INFORMACOES_FINANCEIRAS_COMPLIANCE
-- ============================================================
CREATE TABLE informacoes_financeiras_compliance (
    id                          SERIAL PRIMARY KEY,
    financiamento_id            INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,

    -- Receita Total Média
    receita_total_media_m1      NUMERIC(15,2),
    receita_total_media_m2      NUMERIC(15,2),
    receita_total_media_m3      NUMERIC(15,2),
    receita_total_media_anual   NUMERIC(15,2),

    -- Receita Ordinária Média
    receita_ord_media_m1        NUMERIC(15,2),
    receita_ord_media_m2        NUMERIC(15,2),
    receita_ord_media_m3        NUMERIC(15,2),
    receita_ord_media_anual     NUMERIC(15,2),

    -- Despesas
    despesas_media_m1           NUMERIC(15,2),
    despesas_media_m2           NUMERIC(15,2),
    despesas_media_m3           NUMERIC(15,2),
    despesas_media_anual        NUMERIC(15,2),

    -- Saldos
    saldo_total                 NUMERIC(15,2),
    saldo_ordinarias            NUMERIC(15,2),

    -- Compliance CNPJ
    serasa_cnpj                 TEXT,
    scr_cnpj                    TEXT,
    scr_cnpj_vencido            NUMERIC(15,2),
    divida_ativa_risco          TEXT,
    vadu_cnpj_polo_passivo      TEXT
);

-- ============================================================
-- Tabela: SINDICO
-- ============================================================
CREATE TABLE sindico (
    id                      SERIAL PRIMARY KEY,
    financiamento_id        INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
    nome                    VARCHAR(255),
    cpf                     VARCHAR(14),
    serasa_cpf              TEXT,
    scr_cpf                 TEXT,
    scr_cpf_vencido         NUMERIC(15,2),
    vadu_cpf_polo_passivo   TEXT,
    rfb_sindico             TEXT,
    endividamento_receita   NUMERIC(5,4)             -- razão endividamento/receita anual
);

-- ============================================================
-- Tabela: CCB (Cédula de Crédito Bancário)
-- ============================================================
CREATE TABLE ccb (
    id                  SERIAL PRIMARY KEY,
    financiamento_id    INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
    status_alocacao     VARCHAR(100),
    investidor          VARCHAR(255),
    num_ccb             VARCHAR(100),
    dia_vencimento      INTEGER CHECK (dia_vencimento BETWEEN 1 AND 31),
    forma_pagamento     VARCHAR(100)
);

-- ============================================================
-- Índices básicos para performance no MVP
-- ============================================================
CREATE INDEX idx_financiamento_cnpj    ON financiamento(cnpj);
CREATE INDEX idx_financiamento_mes_ano ON financiamento(mes_ano);
CREATE INDEX idx_ccb_financiamento     ON ccb(financiamento_id);
CREATE INDEX idx_sindico_financiamento ON sindico(financiamento_id);
