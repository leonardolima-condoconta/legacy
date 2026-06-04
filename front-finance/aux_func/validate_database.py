#!/usr/bin/env python3
"""
Script para validar a estrutura e conteúdo do banco de dados SQLite
"""

import sqlite3

DB_FILE = "financiamento.db"

conn = sqlite3.connect(DB_FILE)
cursor = conn.cursor()

print("="*70)
print("VALIDAÇÃO DO BANCO DE DADOS")
print("="*70)

# Listar todas as tabelas
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()

print(f"\n[✓] Tabelas criadas ({len(tables)}):")
for table in tables:
    cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
    count = cursor.fetchone()[0]
    print(f"    • {table[0]}: {count} registros")

# Validar coluna UF na tabela financiamento
print("\n[✓] Validação de colunas adicionadas:")
cursor.execute("PRAGMA table_info(financiamento)")
columns = cursor.fetchall()
column_names = [col[1] for col in columns]

if 'uf' in column_names:
    print("    • ✓ Coluna 'uf' existe na tabela financiamento")
else:
    print("    • ✗ Coluna 'uf' NÃO encontrada na tabela financiamento")

if 'possui_rg' in column_names:
    print("    • ✓ Coluna 'possui_rg' existe na tabela financiamento")
else:
    print("    • ✗ Coluna 'possui_rg' NÃO encontrada na tabela financiamento")

# Amostra de dados
print("\n[✓] Amostra de dados da tabela financiamento:")
cursor.execute("""
    SELECT id, condominio, cnpj, uf, parecer, carencia
    FROM financiamento
    LIMIT 5
""")

rows = cursor.fetchall()
print(f"\n{'ID':<5} {'Condomínio':<30} {'CNPJ':<18} {'UF':<4} {'Parecer':<15} {'Carência':<10}")
print("-" * 90)
for row in rows:
    print(f"{row[0]:<5} {str(row[1])[:30]:<30} {str(row[2]):<18} {str(row[3]):<4} {str(row[4]):<15} {str(row[5]):<10}")

# Validar relacionamentos
print("\n[✓] Validação de relacionamentos:")
cursor.execute("SELECT COUNT(*) FROM financiamento")
fin_count = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM condicoes_financiamento WHERE financiamento_id IS NOT NULL")
cond_count = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM informacoes_financeiras_compliance WHERE financiamento_id IS NOT NULL")
comp_count = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM sindico WHERE financiamento_id IS NOT NULL")
sind_count = cursor.fetchone()[0]

print(f"    • Financiamento: {fin_count} registros")
print(f"    • Condições (vinculadas): {cond_count}/{fin_count}")
print(f"    • Compliance (vinculadas): {comp_count}/{fin_count}")
print(f"    • Síndico (vinculadas): {sind_count}/{fin_count}")

if cond_count == fin_count and comp_count == fin_count and sind_count == fin_count:
    print("    • ✓ Todos os relacionamentos estão íntegros!")
else:
    print("    • ⚠ Alguns relacionamentos podem estar incompletos")

# Listar todas as colunas
print("\n[✓] Estrutura da tabela financiamento:")
cursor.execute("PRAGMA table_info(financiamento)")
columns = cursor.fetchall()
for col in columns:
    print(f"    • {col[1]:<30} ({col[2]})")

print("\n" + "="*70)
conn.close()
print("[✓] Validação concluída!")
