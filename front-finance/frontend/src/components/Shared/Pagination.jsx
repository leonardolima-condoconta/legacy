import React from 'react';

const btnBase = {
  height: 32,
  minWidth: 32,
  border: '1px solid var(--border-strong)',
  borderRadius: 5,
  fontFamily: 'inherit',
  fontSize: 12,
  background: '#fff',
  color: 'var(--text)',
};

export default function Pagination({
  page,
  totalPages,
  itemCount,
  pageSize,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onPage,
}) {
  if (totalPages <= 1) return null;

  const pageButtons = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    let p;
    if (totalPages <= 7) p = i;
    else if (page < 3) p = i;
    else if (page > totalPages - 4) p = totalPages - 7 + i;
    else p = page - 3 + i;
    return (
      <button
        key={p}
        onClick={() => onPage(p)}
        style={{
          ...btnBase,
          background: p === page ? 'var(--sidebar)' : '#fff',
          color: p === page ? '#fff' : 'var(--text)',
          cursor: 'pointer',
          fontWeight: p === page ? 600 : 400,
        }}
      >
        {p + 1}
      </button>
    );
  });

  const navBtn = (disabled, onClick, label) => (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{ ...btnBase, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1 }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
        fontSize: 13,
      }}
    >
      <span style={{ color: 'var(--text-3)' }}>
        Mostrando {page * pageSize + 1}–{Math.min((page + 1) * pageSize, itemCount)} de {itemCount}
      </span>
      <div style={{ display: 'flex', gap: 4 }}>
        {navBtn(page === 0, onFirst, '«')}
        {navBtn(page === 0, onPrev, '‹')}
        {pageButtons}
        {navBtn(page >= totalPages - 1, onNext, '›')}
        {navBtn(page >= totalPages - 1, onLast, '»')}
      </div>
    </div>
  );
}
