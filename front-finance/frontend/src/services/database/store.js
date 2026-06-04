// SQLite persistence via IndexedDB
import initSqlJs from 'sql.js';

const DB_NAME = 'condosuite';
const STORE_NAME = 'sqlite';
const DB_KEY = 'financiamento';

function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveToIDB(uint8) {
  const idb = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(uint8, DB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function loadFromIDB() {
  const idb = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(DB_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function initDB() {
  const SQL = await initSqlJs({
    locateFile: f => (f.endsWith('.wasm') ? '/sql-wasm.wasm' : f),
  });

  const cached = await loadFromIDB();
  if (cached) return new SQL.Database(new Uint8Array(cached));

  const buf = await fetch('/data/financiamento.db').then(r => r.arrayBuffer());
  const db = new SQL.Database(new Uint8Array(buf));
  await saveToIDB(db.export());
  return db;
}

export async function persistDB(db) {
  await saveToIDB(db.export());
}

function getNextId(db) {
  const r = db.exec('SELECT COALESCE(MAX(id), 0) + 1 FROM financiamento');
  return r[0]?.values[0][0] || 1;
}

export function insertSimulacao(db, data) {
  const nextId = getNextId(db);

  db.run('BEGIN TRANSACTION');
  try {
    db.run(
      `INSERT INTO financiamento (
    id, mes_ano, parecer, motivo_rejeicao, parecer_credito,
    condominio, cnpj, uf, implantacao_condominio, possui_rg, unidades,
    inadimplencia_abs_3m, inadimplencia_abs_12m, inadimplencia_pct_3m, inadimplencia_pct_12m,
    inadimplente_condoconta, taxa_media, taxa_extra_maxima,
    receita_total_media, receita_ordinaria_media, despesas_media,
    solicitado, aprovado, declinado, taxa_extra, carencia,
    taxa_nominal, spread, comissao, finalidade, orcamento,
    financiamento_receita, created_at
  ) VALUES (
    ?, ?, 'Simulação', '', '',
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?,
    ?, ?, ?,
    ?, ?, 0, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?
  )`,
      [
        nextId,
        data.mesAno || new Date().toISOString().slice(0, 10),
        data.condominio || '',
        data.cnpj || '',
        data.uf || '',
        data.implantacao || null,
        data.rg === 'S' ? 1 : 0,
        data.unidades || 0,
        data.inad3m || 0,
        data.inad12m || 0,
        data.inad3mPct || 0,
        data.inad12mPct || 0,
        data.inadCondoconta === 'SIM' ? 1 : 0,
        data.taxaMedia || 0,
        0,
        data.receitaTotalMedia || 0,
        data.receitaOrdMedia || 0,
        data.despesasMedia || 0,
        data.solicitado || 0,
        data.aprovado || 0,
        data.taxaExtra || '',
        data.carencia || 30,
        data.taxaNominal || 0,
        data.spread || 0,
        data.comissao || '',
        data.finalidade || '',
        data.orcamento || '',
        data.financRec || 0,
        data.createdAt || new Date().toISOString().slice(0, 10),
      ]
    );

    db.run(
      `INSERT INTO condicoes_financiamento (
    financiamento_id,
    pmt_12, cet_12x, pmt_receita_12, valor_financiado_12,
    pmt_24, cet_24x, pmt_receita_24, valor_financiado_24,
    pmt_36, cet_36x, pmt_receita_36, valor_financiado_36,
    pmt_48, cet_48x, pmt_receita_48, valor_financiado_48,
    pmt_60, cet_60x, pmt_receita_60, valor_financiado_60
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nextId,
        data.pmt12,
        data.cet12,
        data.pmtRec12,
        data.vf12,
        data.pmt24,
        data.cet24,
        data.pmtRec24,
        data.vf24,
        data.pmt36,
        data.cet36,
        data.pmtRec36,
        data.vf36,
        data.pmt48,
        data.cet48,
        data.pmtRec48,
        data.vf48,
        data.pmt60,
        data.cet60,
        data.pmtRec60,
        data.vf60,
      ]
    );

    db.run(
      `INSERT INTO informacoes_financeiras_compliance (
    financiamento_id,
    receita_total_media_m1, receita_total_media_m2, receita_total_media_m3, receita_total_media_anual,
    receita_ord_media_m1, receita_ord_media_m2, receita_ord_media_m3, receita_ord_media_anual,
    despesas_media_m1, despesas_media_m2, despesas_media_m3, despesas_media_anual,
    saldo_total, saldo_ordinarias,
    serasa_cnpj, scr_cnpj, scr_cnpj_vencido, divida_ativa_risco, vadu_cnpj_polo_passivo
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nextId,
        data.rt1,
        data.rt2,
        data.rt3,
        data.raTotal,
        data.ro1,
        data.ro2,
        data.ro3,
        data.raOrd,
        data.dp1,
        data.dp2,
        data.dp3,
        data.da,
        data.saldoTotal,
        data.saldoOrd,
        data.serasaCnpj > 0 ? String(data.serasaCnpj) : '-',
        data.riscoScrCnpj > 0 ? String(data.riscoScrCnpj) : '-',
        data.vencidoCnpj || 0,
        data.dividaAtivaCnpj > 0 ? String(data.dividaAtivaCnpj) : '-',
        data.poloPassivoCnpj > 0 ? String(data.poloPassivoCnpj) : '-',
      ]
    );

    db.run(
      `INSERT INTO sindico (
    financiamento_id, nome, cpf,
    serasa_cpf, scr_cpf, scr_cpf_vencido, vadu_cpf_polo_passivo,
    rfb_sindico, endividamento_receita
  ) VALUES (?, ?, ?, ?, ?, ?, ?, '', 0)`,
      [
        nextId,
        data.sindico || '',
        data.cpfSindico || '',
        data.serasaCpf > 0 ? String(data.serasaCpf) : '-',
        data.riscoScrCpf > 0 ? String(data.riscoScrCpf) : '-',
        data.vencidoCpf || 0,
        data.poloPassivoCpf > 0 ? String(data.poloPassivoCpf) : '-',
      ]
    );

    db.run('COMMIT');
  } catch (e) {
    db.run('ROLLBACK');
    throw e;
  }

  return nextId;
}

export const DBStore = { initDB, persistDB, insertSimulacao };
