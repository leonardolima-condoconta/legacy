import React, { useState, useEffect } from 'react';
import { parseNum } from '../../utils/formatters';

export const Field = ({ label, required, children, hint, span }) => (
  <div className="field" style={span ? { gridColumn: `span ${span}` } : undefined}>
    <label>
      {label}
      {required && <span className="req">*</span>}
    </label>
    {children}
    {hint && <div className="hint">{hint}</div>}
  </div>
);

export const TextField = ({ value, onChange, required, error, ...rest }) => (
  <input
    type="text"
    value={value ?? ''}
    onChange={e => onChange(e.target.value)}
    className={(required && !value) || error ? 'error' : ''}
    {...rest}
  />
);

export const MoneyField = ({ value, onChange, allowNegative = false, ...rest }) => {
  const [local, setLocal] = useState(value === 0 || value ? String(value).replace('.', ',') : '');

  useEffect(() => {
    if (parseNum(local) !== Number(value)) {
      setLocal(value === 0 ? '' : value ? String(value).replace('.', ',') : '');
    }
    // eslint-disable-next-line
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={local}
      onChange={e => {
        let v = e.target.value;
        if (!allowNegative) v = v.replace(/-/g, '');
        v = v.replace(/[^\d,.-]/g, '');
        setLocal(v);
        onChange(parseNum(v));
      }}
      onBlur={() => {
        const n = parseNum(local);
        if (n === 0 && local === '') return;
        setLocal(n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      }}
      onFocus={() => {
        const n = parseNum(local);
        setLocal(n ? String(n).replace('.', ',') : '');
      }}
      placeholder="0,00"
      {...rest}
    />
  );
};

export const PctField = ({ value, onChange, ...rest }) => {
  const [local, setLocal] = useState(value ? (value * 100).toString().replace('.', ',') : '');

  useEffect(() => {
    const expected = value ? (value * 100).toString().replace('.', ',') : '';
    if (parseNum(local) !== Number((value * 100).toFixed(6))) setLocal(expected);
    // eslint-disable-next-line
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={local}
      onChange={e => {
        const v = e.target.value.replace(/[^\d,.-]/g, '');
        setLocal(v);
        onChange(parseNum(v) / 100);
      }}
      placeholder="0,00"
      {...rest}
    />
  );
};

export const SelectField = ({ value, onChange, options, required }) => (
  <select
    value={value ?? ''}
    onChange={e => onChange(e.target.value)}
    className={required && !value ? 'error' : ''}
  >
    <option value="" disabled>
      Selecione…
    </option>
    {options.map(o =>
      typeof o === 'string' ? (
        <option key={o} value={o}>
          {o}
        </option>
      ) : (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      )
    )}
  </select>
);
