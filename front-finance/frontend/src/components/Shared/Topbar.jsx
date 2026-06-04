import React from 'react';

const ChevIcon = () => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export default function Topbar() {
  return (
    <div className="topbar">
      <div className="user-chip">
        <div className="user-avatar">LD</div>
        <span>
          Leonardo de <span className="user-name">Lima</span>
        </span>
        <ChevIcon />
      </div>
    </div>
  );
}
