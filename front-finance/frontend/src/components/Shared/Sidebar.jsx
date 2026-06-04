import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Icon = ({ name }) => {
  const props = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  const map = {
    panorama: (
      <svg {...props}>
        <rect x="3" y="3" width="7" height="9" />
        <rect x="14" y="3" width="7" height="5" />
        <rect x="14" y="12" width="7" height="9" />
        <rect x="3" y="16" width="7" height="5" />
      </svg>
    ),
    doc: (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="15" y2="17" />
      </svg>
    ),
    calc: (
      <svg {...props}>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="8" y1="11" x2="8" y2="11" />
        <line x1="12" y1="11" x2="12" y2="11" />
        <line x1="16" y1="11" x2="16" y2="11" />
        <line x1="8" y1="15" x2="8" y2="15" />
        <line x1="12" y1="15" x2="16" y2="15" />
        <line x1="8" y1="19" x2="8" y2="19" />
        <line x1="12" y1="19" x2="16" y2="19" />
      </svg>
    ),
    list: (
      <svg {...props}>
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
    chev: (
      <svg {...props}>
        <polyline points="6 9 12 15 18 9" />
      </svg>
    ),
    chevL: (
      <svg {...props}>
        <polyline points="15 18 9 12 15 6" />
      </svg>
    ),
  };
  return map[name] || null;
};

export default function Sidebar({ activePage }) {
  const location = useLocation();
  const isComitePage = location.pathname === '/' || location.pathname.includes('comite');
  const isBasePage = location.pathname.includes('base');

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">CondoSuite</div>
      <div className="sidebar-section">
        <span>Documentos</span>
        <span className="chev">
          <Icon name="chev" />
        </span>
      </div>
      <nav className="sidebar-nav">
        <a className="nav-item">
          <Icon name="panorama" />
          <span>Panorama Geral</span>
        </a>
        <a className="nav-item">
          <Icon name="doc" />
          <span>Gestão de Documentação</span>
        </a>
      </nav>
      <div className="sidebar-section" style={{ marginTop: 8 }}>
        <span>Crédito</span>
        <span className="chev">
          <Icon name="chev" />
        </span>
      </div>
      <nav className="sidebar-nav">
        <Link
          to="/comite"
          className={`nav-item${isComitePage ? ' active' : ''}`}
        >
          <Icon name="calc" />
          <span>Comitê de Crédito</span>
        </Link>
        <Link
          to="/base"
          className={`nav-item${isBasePage ? ' active' : ''}`}
        >
          <Icon name="list" />
          <span>Base de Financiamentos</span>
        </Link>
      </nav>
      <div className="sidebar-foot">
        <Icon name="chevL" />
        <span>Recolher</span>
      </div>
    </aside>
  );
}
