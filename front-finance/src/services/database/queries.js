// All SQL query functions — separated from the store bootstrap logic

export function execToRows(result) {
  if (!result[0]) return [];
  return result[0].values.map(v => {
    const obj = {};
    result[0].columns.forEach((c, i) => {
      obj[c] = v[i];
    });
    return obj;
  });
}

function execToMap(db, sql) {
  const map = {};
  execToRows(db.exec(sql)).forEach(obj => {
    map[obj.financiamento_id] = obj;
  });
  return map;
}

export const queryConditions = db => execToMap(db, 'SELECT * FROM condicoes_financiamento');
export const queryInfoMap = db => execToMap(db, 'SELECT * FROM informacoes_financeiras_compliance');
export const querySindicoMap = db => execToMap(db, 'SELECT * FROM sindico');
