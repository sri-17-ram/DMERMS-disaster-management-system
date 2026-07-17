export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const getSeverityColor = (severity) => {
  const map = { CRITICAL: '#FF3B3B', HIGH: '#FFA500', MEDIUM: '#EAB308', LOW: '#22C55E' };
  return map[severity] || '#8B949E';
};

export const getSeverityClass = (severity) => {
  const map = { CRITICAL: 'critical', HIGH: 'high', MEDIUM: 'medium', LOW: 'low' };
  return map[severity] || 'low';
};

export const getStatusClass = (status) => {
  const map = {
    ACTIVE: 'active', RESOLVED: 'resolved', MONITORING: 'monitoring',
    AVAILABLE: 'available', DEPLOYED: 'deployed', RETURNING: 'returning',
    ONGOING: 'ongoing', COMPLETED: 'completed', ABORTED: 'aborted',
    SENT: 'sent', FAILED: 'failed', PENDING: 'pending',
  };
  return map[status] || 'pending';
};

export const formatRole = (role) => {
  const map = {
    ADMIN: 'Admin',
    RESCUE_TEAM: 'Rescue Team',
    VOLUNTEER: 'Volunteer',
  };
  return map[role] || role;
};

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};
