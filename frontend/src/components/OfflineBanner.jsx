import React from 'react';
import { useNetwork } from '../context/NetworkContext';

const OfflineBanner = () => {
  const { isOnline } = useNetwork();

  if (isOnline) return null;

  return (
    <div style={{
      backgroundColor: '#EF4444',
      color: 'white',
      textAlign: 'center',
      padding: '8px',
      fontWeight: 'bold',
      fontSize: '14px',
      position: 'sticky',
      top: 0,
      zIndex: 9999
    }}>
      ⚠️ Offline Mode - You are viewing cached data. Some features may be restricted.
    </div>
  );
};

export default OfflineBanner;
