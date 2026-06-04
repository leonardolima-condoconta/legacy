import React, { useState, useEffect } from 'react';

export default function Toast({ type, msg, start, onClose }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => {
      const e = Date.now() - start;
      setElapsed(e);
      if (e >= 10000) {
        clearInterval(iv);
        onClose();
      }
    }, 50);
    return () => clearInterval(iv);
  }, [start, onClose]);

  const pct = Math.max(0, 1 - elapsed / 10000);
  const isErr = type === 'error';
  const bg = isErr ? '#fef2f2' : '#f0fdf4';
  const border = isErr ? '#fecaca' : '#bbf7d0';
  const barColor = isErr ? '#dc2626' : '#16a34a';
  const textColor = isErr ? '#991b1b' : '#14532d';
  const iconColor = isErr ? '#dc2626' : '#16a34a';

  return (
    <div
      style={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 9999,
        width: 380,
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 8,
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
        animation: 'toast-in 0.3s ease',
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px 10px' }}
      >
        <span style={{ fontSize: 18, lineHeight: 1, color: iconColor, flexShrink: 0 }}>
          {isErr ? '✕' : '✓'}
        </span>
        <div style={{ flex: 1, fontSize: 13, color: textColor, lineHeight: 1.4 }}>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>{isErr ? 'Erro' : 'Sucesso'}</div>
          {msg}
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 2,
            color: textColor,
            opacity: 0.6,
            fontSize: 16,
            lineHeight: 1,
          }}
        >
          ×
        </button>
      </div>
      <div
        style={{
          height: 3,
          background: barColor,
          transition: 'width 50ms linear',
          width: `${pct * 100}%`,
          borderRadius: '0 0 0 8px',
        }}
      />
      <style>{`@keyframes toast-in { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }`}</style>
    </div>
  );
}
