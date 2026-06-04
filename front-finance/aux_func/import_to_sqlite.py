#!/usr/bin/env python3
"""
Script para importar dados do CSV para SQLite com a estrutura do SQL
Cria as tabelas conforme especificado e adiciona as colunas UF e RG que faltavam
"""

import sqlite3
import csv
import os
from datetime import datetime
from pathlib import Path

# Configurações
CSV_FILE = "Base Precificação RG  e FIN - Comitê de Crédito - Base FIN.csv"
DB_FILE = "financiamento.db"

# Remover banco de dados anterior se existir
if os.path.exists(DB_FILE):
    os.remove(DB_FILE)
    print(f"[✓] Banco de dados anterior '{DB_FILE}' removido")

# Conectar ao SQLite
conn = sqlite3.connect(DB_FILE)
cursor = conn.cursor()

# ============================================================
# CRIAR TABELAS
# ============================================================

# Tabela: FINANCIAMENTO (com UF e RG adicionadas)
cursor.execute('''
    CREATE TABLE financiamento (
        id                      INTEGER PRIMARY KEY,
        mes_ano                 TEXT,
        status_analise          TEXT,
        parecer                 TEXT,
        motivo_rejeicao         TEXT,
        parecer_credito         TEXT,
        condominio              TEXT NOT NULL,
        cnpj                    TEXT NOT NULL,
        uf                      TEXT,
        implantacao_condominio  TEXT,
        unidades                INTEGER,
        possui_rg               TEXT,
        inadimplencia_abs_3m    REAL,
        inadimplencia_abs_12m   REAL,
        inadimplencia_pct_3m    REAL,
        inadimplencia_pct_12m   REAL,
        inadimplente_condoconta BOOLEAN DEFAULT 0,
        taxa_media              REAL,
        taxa_extra_maxima       REAL,
        receita_total_media     REAL,
        receita_ordinaria_media REAL,
        despesas_media          REAL,
        solicitado              REAL,
        aprovado                REAL,
        declinado               REAL,
        taxa_extra              REAL,
        carencia                INTEGER,
        taxa_nominal            REAL,
        spread                  REAL,
        comissao                REAL,
        finalidade              TEXT,
        orcamento               REAL,
        financiamento_receita   REAL,
        created_at              TEXT
    )
''')
print("[✓] Tabela 'financiamento' criada")

# Tabela: CONDICOES_FINANCIAMENTO
cursor.execute('''
    CREATE TABLE condicoes_financiamento (
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
        financiamento_id    INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
        pmt_12              REAL,
        cet_12x             REAL,
        pmt_receita_12      REAL,
        valor_financiado_12 REAL,
        pmt_24              REAL,
        cet_24x             REAL,
        pmt_receita_24      REAL,
        valor_financiado_24 REAL,
        pmt_36              REAL,
        cet_36x             REAL,
        pmt_receita_36      REAL,
        valor_financiado_36 REAL,
        pmt_48              REAL,
        cet_48x             REAL,
        pmt_receita_48      REAL,
        valor_financiado_48 REAL,
        pmt_60              REAL,
        cet_60x             REAL,
        pmt_receita_60      REAL,
        valor_financiado_60 REAL
    )
''')
print("[✓] Tabela 'condicoes_financiamento' criada")

# Tabela: INFORMACOES_FINANCEIRAS_COMPLIANCE
cursor.execute('''
    CREATE TABLE informacoes_financeiras_compliance (
        id                          INTEGER PRIMARY KEY AUTOINCREMENT,
        financiamento_id            INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
        receita_total_media_m1      REAL,
        receita_total_media_m2      REAL,
        receita_total_media_m3      REAL,
        receita_total_media_anual   REAL,
        receita_ord_media_m1        REAL,
        receita_ord_media_m2        REAL,
        receita_ord_media_m3        REAL,
        receita_ord_media_anual     REAL,
        despesas_media_m1           REAL,
        despesas_media_m2           REAL,
        despesas_media_m3           REAL,
        despesas_media_anual        REAL,
        saldo_total                 REAL,
        saldo_ordinarias            REAL,
        serasa_cnpj                 TEXT,
        scr_cnpj                    TEXT,
        scr_cnpj_vencido            REAL,
        divida_ativa_risco          TEXT,
        vadu_cnpj_polo_passivo      TEXT
    )
''')
print("[✓] Tabela 'informacoes_financeiras_compliance' criada")

# Tabela: SINDICO
cursor.execute('''
    CREATE TABLE sindico (
        id                      INTEGER PRIMARY KEY AUTOINCREMENT,
        financiamento_id        INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
        nome                    TEXT,
        cpf                     TEXT,
        serasa_cpf              TEXT,
        scr_cpf                 TEXT,
        scr_cpf_vencido         REAL,
        vadu_cpf_polo_passivo   TEXT,
        rfb_sindico             TEXT,
        endividamento_receita   REAL
    )
''')
print("[✓] Tabela 'sindico' criada")

# Tabela: CCB (auxiliar, não será preenchida agora)
cursor.execute('''
    CREATE TABLE ccb (
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
        financiamento_id    INTEGER NOT NULL REFERENCES financiamento(id) ON DELETE CASCADE,
        status_alocacao     TEXT,
        investidor          TEXT,
        num_ccb             TEXT,
        dia_vencimento      INTEGER CHECK (dia_vencimento BETWEEN 1 AND 31),
        forma_pagamento     TEXT
    )
''')
print("[✓] Tabela 'ccb' criada")

# ============================================================
# IMPORTAR DADOS DO CSV
# ============================================================

def clean_value(value):
    """Limpa valores do CSV"""
    if value is None or value.strip() == '':
        return None
    value = value.strip()
    if value.lower() in ['', 'nan', 'none']:
        return None
    return value

def parse_float(value):
    """Converte string para float"""
    if value is None:
        return None
    value = clean_value(value)
    if value is None:
        return None
    try:
        # Remover sufixos inválidos (ex: "dd")
        value = value.replace('dd', '').replace('DD', '')
        # Remover múltiplos pontos/vírgulas malformados
        value = value.replace('.', '', value.count('.') - 1) if value.count('.') > 1 else value
        return float(value.replace(',', '.'))
    except (ValueError, AttributeError):
        return None

def parse_bool(value):
    """Converte string para boolean"""
    if value is None:
        return False
    value = clean_value(value)
    if value is None:
        return False
    return value.lower() in ['sim', 'true', '1', 'yes']

def parse_date(date_str):
    """Converte data do formato DD/MM/YYYY para YYYY-MM-DD"""
    if date_str is None:
        return None
    date_str = clean_value(date_str)
    if date_str is None:
        return None
    try:
        return datetime.strptime(date_str, '%d/%m/%Y').strftime('%Y-%m-%d')
    except ValueError:
        return None

# Mapeamento de colunas CSV -> campos SQL
COLUMN_MAPPING = {
    'Nº': 'numero',
    'Mês': 'mes',
    'Data da Análise': 'data_analise',
    'Status da Análise': 'status_analise',
    'Parecer': 'parecer',
    'Motivo Rejeição': 'motivo_rejeicao',
    'Parecer de Crédito': 'parecer_credito',
    ' Condomínio': 'condominio',
    'CNPJ': 'cnpj',
    ' UF': 'uf',
    'Implantação': 'implantacao',
    'Unidades': 'unidades',
    'Possui RG?': 'possui_rg',
    'Inadimplência Absoluto 3m': 'inadimplencia_abs_3m',
    'Inadimplência Absoluto 12m': 'inadimplencia_abs_12m',
    'Inadimplência % 3m': 'inadimplencia_pct_3m',
    'Inadimplência % 12m': 'inadimplencia_pct_12m',
    'Inadimplente Condoconta': 'inadimplente_condoconta',
    'Taxa Média': 'taxa_media',
    'Taxa Extra Máxima': 'taxa_extra_maxima',
    'Receita Total Média': 'receita_total_media',
    'Receita Ordinaria Média': 'receita_ordinaria_media',
    'Despesas Média': 'despesas_media',
    'Solicitado': 'solicitado',
    'Aprovado': 'aprovado',
    'Declinado': 'declinado',
    'Taxa Extra': 'taxa_extra',
    'Carência': 'carencia',
    'Taxa Nominal': 'taxa_nominal',
    'Spread': 'spread',
    ' Comissão': 'comissao',
    ' Finalidade': 'finalidade',
    'Orçamento': 'orcamento',
    'Financiamento / Receita': 'financiamento_receita',
    'PMT 12': 'pmt_12',
    'Cet12x': 'cet_12x',
    'PMT/Receita - 12': 'pmt_receita_12',
    'Valor Financiado 12': 'valor_financiado_12',
    'PMT 24': 'pmt_24',
    'Cet24x': 'cet_24x',
    'PMT/Receita - 24': 'pmt_receita_24',
    'Valor Financiado 24': 'valor_financiado_24',
    'PMT 36': 'pmt_36',
    'Cet36x': 'cet_36x',
    'PMT/Receita 36': 'pmt_receita_36',
    'Valor Financiado 36': 'valor_financiado_36',
    'PMT 48': 'pmt_48',
    'Cet48x': 'cet_48x',
    'PMT/Receita 48': 'pmt_receita_48',
    'Valor Financiado 48': 'valor_financiado_48',
    'PMT 60': 'pmt_60',
    'Cet60x': 'cet_60x',
    'PMT/Receita 60': 'pmt_receita_60',
    'Valor Financiado 60': 'valor_financiado_60',
    'Receita Total Média M1': 'receita_total_media_m1',
    'Receita Total Média M2': 'receita_total_media_m2',
    'Receita Total Média M3': 'receita_total_media_m3',
    'Receita Total Média Anual': 'receita_total_media_anual',
    'Receita Ordinaria Média M1': 'receita_ordinaria_media_m1',
    'Receita Ordinaria Média M2': 'receita_ordinaria_media_m2',
    'Receita Ordinaria Média M3': 'receita_ordinaria_media_m3',
    'Receita Ordinaria Média Anual': 'receita_ordinaria_media_anual',
    'Média Despesas M1': 'despesas_media_m1',
    'Média Despesas M2': 'despesas_media_m2',
    'Média Despesas M3': 'despesas_media_m3',
    'Despesas Média Anual': 'despesas_media_anual',
    'Saldo Total': 'saldo_total',
    'Saldo Ordinárias': 'saldo_ordinarias',
    'Serasa CNPJ': 'serasa_cnpj',
    'SCR CNPJ': 'scr_cnpj',
    'SCR CNPJ Vencido': 'scr_cnpj_vencido',
    'Dívida Ativa - Risco Condoconta': 'divida_ativa_risco',
    'Vadu CNPJ Polo Passivo': 'vadu_cnpj_polo_passivo',
    'Síndico': 'sindico_nome',
    'CPF Síndico': 'sindico_cpf',
    'Serasa CPF': 'serasa_cpf',
    'SCR CPF': 'scr_cpf',
    'SCR CPF Vencido': 'scr_cpf_vencido',
    'Vadu CPF Polo Passivo': 'vadu_cpf_polo_passivo',
    'RFB Síndico': 'rfb_sindico',
    'Endividamento / Receita Anual': 'endividamento_receita'
}

# Ler CSV e importar dados
try:
    with open(CSV_FILE, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)

        row_count = 0
        skipped_count = 0
        for row in reader:
            row_count += 1

            # ======== TABELA FINANCIAMENTO ========
            try:
                numero_str = clean_value(row.get('Nº'))
                if numero_str:
                    financiamento_id = int(numero_str)
                else:
                    skipped_count += 1
                    continue
            except ValueError:
                # Ignorar linhas com ID inválido
                skipped_count += 1
                continue

            cursor.execute('''
                INSERT INTO financiamento (
                    id, mes_ano, status_analise, parecer, motivo_rejeicao,
                    parecer_credito, condominio, cnpj, uf, implantacao_condominio,
                    unidades, possui_rg, inadimplencia_abs_3m, inadimplencia_abs_12m,
                    inadimplencia_pct_3m, inadimplencia_pct_12m, inadimplente_condoconta,
                    taxa_media, taxa_extra_maxima, receita_total_media, receita_ordinaria_media,
                    despesas_media, solicitado, aprovado, declinado, taxa_extra, carencia,
                    taxa_nominal, spread, comissao, finalidade, orcamento, financiamento_receita,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                financiamento_id,
                clean_value(row.get('Mês')),
                clean_value(row.get('Status da Análise')),
                clean_value(row.get('Parecer')),
                clean_value(row.get('Motivo Rejeição')),
                clean_value(row.get('Parecer de Crédito')),
                clean_value(row.get(' Condomínio')),
                clean_value(row.get('CNPJ')),
                clean_value(row.get(' UF')),
                parse_date(row.get('Implantação')),
                int(float(clean_value(row.get('Unidades')) or 0)) if clean_value(row.get('Unidades')) else None,
                clean_value(row.get('Possui RG?')),
                parse_float(row.get('Inadimplência Absoluto 3m')),
                parse_float(row.get('Inadimplência Absoluto 12m')),
                parse_float(row.get('Inadimplência % 3m')),
                parse_float(row.get('Inadimplência % 12m')),
                1 if parse_bool(row.get('Inadimplente Condoconta')) else 0,
                parse_float(row.get('Taxa Média')),
                parse_float(row.get('Taxa Extra Máxima')),
                parse_float(row.get('Receita Total Média')),
                parse_float(row.get('Receita Ordinaria Média')),
                parse_float(row.get('Despesas Média')),
                parse_float(row.get('Solicitado')),
                parse_float(row.get('Aprovado')),
                parse_float(row.get('Declinado')),
                parse_float(row.get('Taxa Extra')),
                int(float((clean_value(row.get('Carência')) or '0').replace('dd', '').replace('DD', ''))) if clean_value(row.get('Carência')) else None,
                parse_float(row.get('Taxa Nominal')),
                parse_float(row.get('Spread')),
                parse_float(row.get(' Comissão')),
                clean_value(row.get(' Finalidade')),
                parse_float(row.get('Orçamento')),
                parse_float(row.get('Financiamento / Receita')),
                parse_date(row.get('Data da Análise'))
            ))

            # ======== TABELA CONDICOES_FINANCIAMENTO ========
            cursor.execute('''
                INSERT INTO condicoes_financiamento (
                    financiamento_id, pmt_12, cet_12x, pmt_receita_12, valor_financiado_12,
                    pmt_24, cet_24x, pmt_receita_24, valor_financiado_24,
                    pmt_36, cet_36x, pmt_receita_36, valor_financiado_36,
                    pmt_48, cet_48x, pmt_receita_48, valor_financiado_48,
                    pmt_60, cet_60x, pmt_receita_60, valor_financiado_60
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                financiamento_id,
                parse_float(row.get('PMT 12')),
                parse_float(row.get('Cet12x')),
                parse_float(row.get('PMT/Receita - 12')),
                parse_float(row.get('Valor Financiado 12')),
                parse_float(row.get('PMT 24')),
                parse_float(row.get('Cet24x')),
                parse_float(row.get('PMT/Receita - 24')),
                parse_float(row.get('Valor Financiado 24')),
                parse_float(row.get('PMT 36')),
                parse_float(row.get('Cet36x')),
                parse_float(row.get('PMT/Receita 36')),
                parse_float(row.get('Valor Financiado 36')),
                parse_float(row.get('PMT 48')),
                parse_float(row.get('Cet48x')),
                parse_float(row.get('PMT/Receita 48')),
                parse_float(row.get('Valor Financiado 48')),
                parse_float(row.get('PMT 60')),
                parse_float(row.get('Cet60x')),
                parse_float(row.get('PMT/Receita 60')),
                parse_float(row.get('Valor Financiado 60'))
            ))

            # ======== TABELA INFORMACOES_FINANCEIRAS_COMPLIANCE ========
            cursor.execute('''
                INSERT INTO informacoes_financeiras_compliance (
                    financiamento_id,
                    receita_total_media_m1, receita_total_media_m2, receita_total_media_m3, receita_total_media_anual,
                    receita_ord_media_m1, receita_ord_media_m2, receita_ord_media_m3, receita_ord_media_anual,
                    despesas_media_m1, despesas_media_m2, despesas_media_m3, despesas_media_anual,
                    saldo_total, saldo_ordinarias,
                    serasa_cnpj, scr_cnpj, scr_cnpj_vencido, divida_ativa_risco, vadu_cnpj_polo_passivo
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                financiamento_id,
                parse_float(row.get('Receita Total Média M1')),
                parse_float(row.get('Receita Total Média M2')),
                parse_float(row.get('Receita Total Média M3')),
                parse_float(row.get('Receita Total Média Anual')),
                parse_float(row.get('Receita Ordinaria Média M1')),
                parse_float(row.get('Receita Ordinaria Média M2')),
                parse_float(row.get('Receita Ordinaria Média M3')),
                parse_float(row.get('Receita Ordinaria Média Anual')),
                parse_float(row.get('Média Despesas M1')),
                parse_float(row.get('Média Despesas M2')),
                parse_float(row.get('Média Despesas M3')),
                parse_float(row.get('Despesas Média Anual')),
                parse_float(row.get('Saldo Total')),
                parse_float(row.get('Saldo Ordinárias')),
                clean_value(row.get('Serasa CNPJ')),
                clean_value(row.get('SCR CNPJ')),
                parse_float(row.get('SCR CNPJ Vencido')),
                clean_value(row.get('Dívida Ativa - Risco Condoconta')),
                clean_value(row.get('Vadu CNPJ Polo Passivo'))
            ))

            # ======== TABELA SINDICO ========
            cursor.execute('''
                INSERT INTO sindico (
                    financiamento_id, nome, cpf, serasa_cpf, scr_cpf, scr_cpf_vencido,
                    vadu_cpf_polo_passivo, rfb_sindico, endividamento_receita
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                financiamento_id,
                clean_value(row.get('Síndico')),
                clean_value(row.get('CPF Síndico')),
                clean_value(row.get('Serasa CPF')),
                clean_value(row.get('SCR CPF')),
                parse_float(row.get('SCR CPF Vencido')),
                clean_value(row.get('Vadu CPF Polo Passivo')),
                clean_value(row.get('RFB Síndico')),
                parse_float(row.get('Endividamento / Receita Anual'))
            ))

            if row_count % 100 == 0:
                print(f"  [{row_count} registros importados...]")

        conn.commit()
        print(f"\n[✓] Importação concluída: {row_count - skipped_count} registros inseridos ({skipped_count} linhas puladas)")

except FileNotFoundError:
    print(f"[✗] Arquivo '{CSV_FILE}' não encontrado")
    conn.close()
    exit(1)
except Exception as e:
    print(f"[✗] Erro ao importar dados na linha {row_count}: {e}")
    if 'row' in locals():
        print(f"[Debug] Nº: {row.get('Nº')}")
    conn.rollback()
    conn.close()
    exit(1)

# ============================================================
# CRIAR ÍNDICES
# ============================================================

cursor.execute('CREATE INDEX idx_financiamento_cnpj ON financiamento(cnpj)')
cursor.execute('CREATE INDEX idx_financiamento_mes_ano ON financiamento(mes_ano)')
cursor.execute('CREATE INDEX idx_ccb_financiamento ON ccb(financiamento_id)')
cursor.execute('CREATE INDEX idx_sindico_financiamento ON sindico(financiamento_id)')
cursor.execute('CREATE INDEX idx_condicoes_financiamento ON condicoes_financiamento(financiamento_id)')
cursor.execute('CREATE INDEX idx_compliance_financiamento ON informacoes_financeiras_compliance(financiamento_id)')

conn.commit()
print("[✓] Índices criados")

# ============================================================
# RESUMO E ESTATÍSTICAS
# ============================================================

cursor.execute('SELECT COUNT(*) FROM financiamento')
count_fin = cursor.fetchone()[0]

cursor.execute('SELECT COUNT(*) FROM condicoes_financiamento')
count_cond = cursor.fetchone()[0]

cursor.execute('SELECT COUNT(*) FROM informacoes_financeiras_compliance')
count_comp = cursor.fetchone()[0]

cursor.execute('SELECT COUNT(*) FROM sindico')
count_sind = cursor.fetchone()[0]

cursor.execute('SELECT COUNT(*) FROM ccb')
count_ccb = cursor.fetchone()[0]

print("\n" + "="*60)
print("RESUMO DA IMPORTAÇÃO")
print("="*60)
print(f"Banco de dados: {DB_FILE}")
print(f"\nTabelas criadas e registros inseridos:")
print(f"  • financiamento: {count_fin} registros")
print(f"  • condicoes_financiamento: {count_cond} registros")
print(f"  • informacoes_financeiras_compliance: {count_comp} registros")
print(f"  • sindico: {count_sind} registros")
print(f"  • ccb: {count_ccb} registros (vazia - auxiliar)")
print("="*60)

# Fechar conexão
conn.close()
print("\n[✓] Script finalizado com sucesso!")
print(f"[✓] Use 'sqlite3 {DB_FILE}' para consultar o banco de dados")
