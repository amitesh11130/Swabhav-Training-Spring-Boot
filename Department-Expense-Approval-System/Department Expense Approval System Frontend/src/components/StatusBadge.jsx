import React from 'react';
import './StatusBadge.css';

export default function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status.toLowerCase()}`}>{status}</span>;
}
