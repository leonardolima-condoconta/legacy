import React from 'react';

const COLOR_MAP = {
  green: '#16a34a',
  red: '#dc2626',
  amber: '#d97706',
  blue: '#2563eb',
  gray: '#9ca3af',
  purple: '#7c3aed',
};

export default function Dot({ color, size = 10, tooltip }) {
  return (
    <span
      title={tooltip || ''}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: COLOR_MAP[color] || COLOR_MAP.gray,
        flexShrink: 0,
      }}
    />
  );
}
