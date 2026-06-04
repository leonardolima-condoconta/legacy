import React from 'react';
import Dot from '../Shared/Dot';

const parecerColor = p => {
  if (!p) return 'gray';
  const u = p.trim().toLowerCase();
  if (u === 'aprovado') return 'green';
  if (u === 'reprovado') return 'red';
  if (u.includes('parcial')) return 'amber';
  if (u === 'simulação' || u === 'simulacao') return 'blue';
  if (u === 'cancelado') return 'gray';
  return 'gray';
};

const PILL_STYLES = {
  green: { background: 'var(--green-bg)', color: 'var(--green)' },
  red: { background: 'var(--red-bg)', color: 'var(--red)' },
  amber: { background: 'var(--amber-bg)', color: 'var(--amber)' },
  blue: { background: 'var(--blue-bg)', color: '#2563eb' },
  gray: { background: '#f3f4f6', color: '#6b7280' },
};

export default function ParecerPill({ parecer }) {
  const c = parecerColor(parecer);
  const st = PILL_STYLES[c] || PILL_STYLES.gray;
  return (
    <span
      style={{
        ...st,
        padding: '3px 8px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <Dot color={c} size={6} />
      {parecer || '—'}
    </span>
  );
}
