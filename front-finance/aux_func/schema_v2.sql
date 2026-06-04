 -- ============================================================                                                                                              
  -- MVP - Condo Financing Schema (condopay)                                                                                                                   
  -- ============================================================                                                                                              
   
  -- Main table: FINANCING (original: financiamento)                                                                                                           
  CREATE TABLE condopay.financing (
      id                          SERIAL PRIMARY KEY,                         -- original: id
      reference_month             DATE NOT NULL,                              -- original: mes_ano                                                             
      credit_decision             VARCHAR(50),                                -- original: parecer
      rejection_reason            TEXT,                                       -- original: motivo_rejeicao                                                     
      credit_assessment           TEXT,                                       -- original: parecer_credito
      condo_name                  VARCHAR(255) NOT NULL,                      -- original: condominio                                                          
      cnpj                        VARCHAR(18) NOT NULL,                       -- original: cnpj                                                                
      state                       VARCHAR(2),                                 -- original: uf
      condo_onboarded_at       DATE,                                       -- original: implantacao_condominio                                              
      has_rg                      BOOLEAN DEFAULT FALSE,                      -- original: RG  informacao deve vir de join com tabela condopay.condominium                                                                
      units                       INTEGER,                                    -- original: unidades - informacao deve vir da tabela condopay.unit
      delinquency_abs_3m          NUMERIC(15,2),                              -- original: inadimplencia_abs_3m                                                
      delinquency_abs_12m         NUMERIC(15,2),                              -- original: inadimplencia_abs_12m                                               
      delinquency_pct_3m          NUMERIC(5,2),                               -- original: inadimplencia_pct_3m
      delinquency_pct_12m         NUMERIC(5,2),                               -- original: inadimplencia_pct_12m                                               
      is_delinquent_condoconta    BOOLEAN DEFAULT FALSE,                      -- original: inadimplente_condoconta                                             
      average_rate                NUMERIC(5,4),                               -- original: taxa_media                                                          
      max_extra_rate              NUMERIC(5,4),                               -- original: taxa_extra_maxima                                                   
      avg_total_revenue           NUMERIC(15,2),                              -- original: receita_total_media
      avg_ordinary_revenue        NUMERIC(15,2),                              -- original: receita_ordinaria_media                                             
      avg_expenses                NUMERIC(15,2),                              -- original: despesas_media                                                      
      requested_amount            NUMERIC(15,2),                              -- original: solicitado
      approved_amount             NUMERIC(15,2),                              -- original: aprovado                                                            
      declined_amount             NUMERIC(15,2),                              -- original: declinado
      extra_rate                  NUMERIC(5,4),                               -- original: taxa_extra                                                          
      grace_period                INTEGER,                                    -- original: carencia (em meses)                                                 
      nominal_rate                NUMERIC(5,4),                               -- original: taxa_nominal
      spread                      NUMERIC(5,4),                               -- original: spread                                                              
      commission                  NUMERIC(5,4),                               -- original: comissao                                                            
      purpose                     TEXT,                                       -- original: finalidade
      budget                      NUMERIC(15,2),                              -- original: orcamento                                                           
      financing_to_revenue_ratio  NUMERIC(5,4),                               -- original: financiamento_receita                                               
      created_at                  TIMESTAMP DEFAULT NOW()                     -- original: created_at
  );                                                                                                                                                           
                  
  -- ============================================================
  -- Table: FINANCING_CONDITIONS (original: condicoes_financiamento)
  -- ============================================================                                                                                              
  CREATE TABLE condopay.financing_conditions (
      id                  SERIAL PRIMARY KEY,                                 -- original: id                                                                  
      financing_id        INTEGER NOT NULL REFERENCES condopay.financing(id) ON DELETE CASCADE, -- original: financiamento_id
                                                                                                                                                               
      -- 12 months (12 meses)
      pmt_12              NUMERIC(15,2),                                      -- original: pmt_12                                                              
      cet_12m             NUMERIC(5,4),                                       -- original: cet_12x                                                             
      pmt_to_revenue_12   NUMERIC(5,4),                                       -- original: pmt_receita_12
      financed_amount_12  NUMERIC(15,2),                                      -- original: valor_financiado_12                                                 
                                                                                                                                                               
      -- 24 months (24 meses)
      pmt_24              NUMERIC(15,2),                                      -- original: pmt_24                                                              
      cet_24m             NUMERIC(5,4),                                       -- original: cet_24x
      pmt_to_revenue_24   NUMERIC(5,4),                                       -- original: pmt_receita_24                                                      
      financed_amount_24  NUMERIC(15,2),                                      -- original: valor_financiado_24
                                                                                                                                                               
      -- 36 months (36 meses)
      pmt_36              NUMERIC(15,2),                                      -- original: pmt_36                                                              
      cet_36m             NUMERIC(5,4),                                       -- original: cet_36x
      pmt_to_revenue_36   NUMERIC(5,4),                                       -- original: pmt_receita_36                                                      
      financed_amount_36  NUMERIC(15,2),                                      -- original: valor_financiado_36
                                                                                                                                                               
      -- 48 months (48 meses)
      pmt_48              NUMERIC(15,2),                                      -- original: pmt_48                                                              
      cet_48m             NUMERIC(5,4),                                       -- original: cet_48x
      pmt_to_revenue_48   NUMERIC(5,4),                                       -- original: pmt_receita_48                                                      
      financed_amount_48  NUMERIC(15,2),                                      -- original: valor_financiado_48
                                                                                                                                                               
      -- 60 months (60 meses)
      pmt_60              NUMERIC(15,2),                                      -- original: pmt_60                                                              
      cet_60m             NUMERIC(5,4),                                       -- original: cet_60x
      pmt_to_revenue_60   NUMERIC(5,4),                                       -- original: pmt_receita_60                                                      
      financed_amount_60  NUMERIC(15,2)                                       -- original: valor_financiado_60
  );                                                                                                                                                           
                  
  -- ============================================================
  -- Table: financing_compliance_info (original: informacoes_financeiras_compliance)
  -- ============================================================
  CREATE TABLE condopay.financing_compliance_info (
      id                          SERIAL PRIMARY KEY,                         -- original: id
      financing_id                INTEGER NOT NULL REFERENCES condopay.financing(id) ON DELETE CASCADE, -- original: financiamento_id                          
  
      -- Average Total Revenue (Receita Total Média)                                                                                                           
      avg_total_revenue_m1        NUMERIC(15,2),                              -- original: receita_total_media_m1
      avg_total_revenue_m2        NUMERIC(15,2),                              -- original: receita_total_media_m2                                              
      avg_total_revenue_m3        NUMERIC(15,2),                              -- original: receita_total_media_m3                                              
      avg_total_revenue_yearly    NUMERIC(15,2),                              -- original: receita_total_media_anual                                           
                                                                                                                                                               
      -- Average Ordinary Revenue (Receita Ordinária Média)
      avg_ordinary_revenue_m1     NUMERIC(15,2),                              -- original: receita_ord_media_m1                                                
      avg_ordinary_revenue_m2     NUMERIC(15,2),                              -- original: receita_ord_media_m2                                                
      avg_ordinary_revenue_m3     NUMERIC(15,2),                              -- original: receita_ord_media_m3
      avg_ordinary_revenue_yearly NUMERIC(15,2),                              -- original: receita_ord_media_anual                                             
                  
      -- Expenses (Despesas)                                                                                                                                   
      avg_expenses_m1             NUMERIC(15,2),                              -- original: despesas_media_m1
      avg_expenses_m2             NUMERIC(15,2),                              -- original: despesas_media_m2                                                   
      avg_expenses_m3             NUMERIC(15,2),                              -- original: despesas_media_m3
      avg_expenses_yearly         NUMERIC(15,2),                              -- original: despesas_media_anual                                                
                  
      -- Balances (Saldos)                                                                                                                                     
      total_balance               NUMERIC(15,2),                              -- original: saldo_total
      ordinary_balance            NUMERIC(15,2),                              -- original: saldo_ordinarias                                                    
  
      -- CNPJ Compliance (Compliance CNPJ)                                                                                                                     
      serasa_cnpj                 TEXT,                                       -- original: serasa_cnpj
      scr_cnpj                    TEXT,                                       -- original: scr_cnpj                                                            
      scr_cnpj_overdue            NUMERIC(15,2),                              -- original: scr_cnpj_vencido
      active_debt_risk            TEXT,                                       -- original: divida_ativa_risco                                                  
      vadu_cnpj_defendant         TEXT                                        -- original: vadu_cnpj_polo_passivo
  );                                                                                                                                                           
                  
  -- ============================================================                                                                                              
  -- Table: CONDO_MANAGER (original: sindico)
  -- ============================================================
  CREATE TABLE condopay.user (
      id                      SERIAL PRIMARY KEY,                             -- original: id
      financing_id            INTEGER NOT NULL REFERENCES condopay.financing(id) ON DELETE CASCADE, -- original: financiamento_id                              
      name                    VARCHAR(255),                                   -- original: nome
      cpf                     VARCHAR(14),                                    -- original: cpf                                                                 
      serasa_cpf              TEXT,                                           -- original: serasa_cpf                                                          
      scr_cpf                 TEXT,                                           -- original: scr_cpf
      scr_cpf_overdue         NUMERIC(15,2),                                  -- original: scr_cpf_vencido                                                     
      vadu_cpf_defendant      TEXT,                                           -- original: vadu_cpf_polo_passivo
      rfb_manager             TEXT,                                           -- original: rfb_sindico                                                         
      debt_to_revenue_ratio   NUMERIC(5,4),                                    -- original: endividamento_receita
      bank_user_id            int
  );                                                                                                                                                           
                                                                                                                                                               
  -- ============================================================
  -- Table: CCB - Bank Credit Certificate (original: CCB - Cédula de Crédito Bancário)                                                                         
  -- ============================================================
  CREATE TABLE condopay.financing_ccb (
      id                  SERIAL PRIMARY KEY,                                 -- original: id
      financing_id        INTEGER NOT NULL REFERENCES condopay.financing(id) ON DELETE CASCADE, -- original: financiamento_id                                  
      allocation_status   VARCHAR(100),                                       -- original: status_alocacao
      investor            VARCHAR(255),                                       -- original: investidor                                                          
      ccb_number          VARCHAR(100),                                       -- original: num_ccb
      due_day             INTEGER CHECK (due_day BETWEEN 1 AND 31),           -- original: dia_vencimento                                                      
      payment_method      VARCHAR(100)                                        -- original: forma_pagamento                                                     
  );
                                                                                                                                                               
  -- ============================================================
  -- Indexes (Índices)
  -- ============================================================                                                                                              
  CREATE INDEX idx_financing_cnpj             ON condopay.financing(cnpj);            -- original: idx_financiamento_cnpj
  CREATE INDEX idx_financing_reference_month  ON condopay.financing(reference_month);  -- original: idx_financiamento_mes_ano                                  
  CREATE INDEX idx_ccb_financing              ON condopay.financing_ccb(financing_id);           -- original: idx_ccb_financiamento                                      
  CREATE INDEX idx_condo_manager_financing    ON condopay.condo_manager(financing_id); -- original: idx_sindico_financiamento
