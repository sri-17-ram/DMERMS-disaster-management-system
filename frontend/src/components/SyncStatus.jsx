import React from 'react';
import { useNetwork } from '../context/NetworkContext';

const SyncStatus = () => {
  const { isOnline, isSyncing, lastSyncTime } = useNetwork();

  return (
    <div style={{
      fontSize: '11px',
      color: 'var(--text-secondary)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}>
      {isOnline ? (
        isSyncing ? (
          <span style={{ color: '#3b82f6' }}>🔄 Synchronizing...</span>
        ) : (
          <span style={{ color: '#10b981' }}>● Online (Last sync: {new Date(lastSyncTime).toLocaleTimeString()})</span>
        )
      ) : (
        <span style={{ color: '#ef4444' }}>● Offline</span>
      )}
    </div>
  );
};

export default SyncStatus;
