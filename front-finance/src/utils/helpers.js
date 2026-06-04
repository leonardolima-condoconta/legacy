// General-purpose helpers not tied to domain formatting

export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function groupBy(array, keyFn) {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

export function omit(obj, keys) {
  const result = { ...obj };
  keys.forEach(k => delete result[k]);
  return result;
}

export function pick(obj, keys) {
  return keys.reduce((acc, k) => {
    if (k in obj) acc[k] = obj[k];
    return acc;
  }, {});
}

export function filterAndSort(
  rows,
  { search = '', filterParecer = 'Todos', sortCol = 'id', sortDir = 'desc' }
) {
  let f = rows;
  if (search) {
    const q = search.toLowerCase();
    f = f.filter(
      r =>
        (r.condominio || '').toLowerCase().includes(q) ||
        (r.cnpj || '').includes(q) ||
        String(r.id).includes(q)
    );
  }
  if (filterParecer !== 'Todos') {
    f = f.filter(r => (r.parecer || '') === filterParecer);
  }
  return [...f].sort((a, b) => {
    let va = a[sortCol],
      vb = b[sortCol];
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va == null) va = '';
    if (vb == null) vb = '';
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  return {
    paged: items.slice(safePage * pageSize, (safePage + 1) * pageSize),
    totalPages,
    safePage,
  };
}
