import React from 'react';
import { getSeverityClass, getStatusClass } from '../utils/helpers';

export const SeverityBadge = ({ severity }) => (
  <span className={`badge badge-${getSeverityClass(severity)}`}>
    {severity}
  </span>
);

export const StatusBadge = ({ status }) => (
  <span className={`badge badge-${getStatusClass(status)}`}>
    {status?.replace(/_/g, ' ')}
  </span>
);

export const RoleBadge = ({ role }) => {
  const map = { ADMIN: 'admin', RESCUE_TEAM: 'warning', VOLUNTEER: 'field' };
  return <span className={`badge badge-${map[role] || 'field'}`}>{role?.replace(/_/g, ' ')}</span>;
};
