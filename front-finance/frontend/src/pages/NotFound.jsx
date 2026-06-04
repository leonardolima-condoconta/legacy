import React from 'react';

export default function NotFound() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 16,
        color: 'var(--text-3)',
      }}
    >
      <span style={{ fontSize: 48, fontWeight: 700, color: 'var(--border-strong)' }}>404</span>
      <p style={{ fontSize: 16, margin: 0 }}>Página não encontrada</p>
      <a href="/index.html" className="btn btn-primary" style={{ marginTop: 8 }}>
        Voltar ao início
      </a>
    </div>
  );
}
