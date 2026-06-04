export const fmtBRL = v => {
  if (v === null || v === undefined || !isFinite(v)) return '—';
  return v.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const fmtPct = (v, dig = 2) => {
  if (v === null || v === undefined || v === '' || v === '-') return '—';
  if (typeof v === 'string') return v;
  if (!isFinite(v)) return '—';
  return (
    (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: dig, maximumFractionDigits: dig }) +
    '%'
  );
};

export const fmtPct4 = v => fmtPct(v, 4);

export const fmtDate = v => {
  if (!v) return '—';
  if (v instanceof Date) return v.toLocaleDateString('pt-BR');
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) {
    const [y, m, d] = v.split(/[-T]/);
    return `${d}/${m}/${y}`;
  }
  return v;
};

export const parseNum = s => {
  if (s === '' || s === null || s === undefined) return 0;
  if (typeof s === 'number') return s;
  const cleaned = String(s)
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
};

export const parseNumBR = v => {
  if (v === null || v === undefined || v === '' || v === '-') return null;
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  if (s === '-' || s === 'Nada Consta' || s.toUpperCase() === 'NULL') return null;
  const cleaned = s.replace(/[^\d,.-]/g, '');
  if (cleaned.includes(',') && cleaned.includes('.')) {
    return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
  }
  if (cleaned.includes(',')) return parseFloat(cleaned.replace(',', '.'));
  return parseFloat(cleaned);
};

export const maskCNPJ = v => {
  const d = (v || '').replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

export const maskCPF = v => {
  const d = (v || '').replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
};

export const hasValue = v => {
  if (v === null || v === undefined || v === '' || v === '-' || v === 'Nada Consta') return false;
  const n = parseNumBR(v);
  return n !== null && n > 0;
};

export const complianceColor = v => (hasValue(v) ? 'red' : 'green');

export const rgColor = v => (!v ? 'gray' : v.trim().toUpperCase() === 'S' ? 'green' : 'red');

export const saldoColor = v => {
  const n = parseNumBR(v);
  return n === null ? 'gray' : n >= 0 ? 'green' : 'red';
};

export const inadColor = pct => {
  if (!pct && pct !== 0) return 'gray';
  const n = parseFloat(String(pct).replace(',', '.').replace('%', ''));
  if (isNaN(n)) return 'gray';
  if (n < 5) return 'green';
  if (n <= 10) return 'amber';
  return 'red';
};
