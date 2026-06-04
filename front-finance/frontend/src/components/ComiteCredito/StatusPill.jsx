import React from 'react';
import { STATUS_CLASS } from '../../utils/constants';

export default function StatusPill({ status, big }) {
  return (
    <span className={`status-${big ? 'badge' : 'pill'} ${STATUS_CLASS[status] || ''}`}>
      <span className="dot" />
      {status}
    </span>
  );
}
