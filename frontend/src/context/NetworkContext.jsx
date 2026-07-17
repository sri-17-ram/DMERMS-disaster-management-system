import React, { createContext, useState, useEffect, useContext } from 'react';
import { getPendingSOS, clearPendingSOS } from '../services/db';
import api from '../services/axiosInstance';
import { toast } from 'react-toastify';

const NetworkContext = createContext(null);

export const NetworkProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toISOString());

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      await syncData();
    };
    
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncData = async () => {
    setIsSyncing(true);
    try {
      // 1. Sync pending SOS
      const pendingSOS = await getPendingSOS();
      for (const sos of pendingSOS) {
        try {
          await api.post('/sos', sos.data); // We assume sos.data contains the payload
          await clearPendingSOS(sos.localId);
          toast.success('Offline SOS request sent!');
        } catch (err) {
          console.error('Failed to sync SOS', err);
        }
      }
      // 2. Add other sync logic here if needed (e.g. uploading offline damage assessments)
      setLastSyncTime(new Date().toISOString());
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <NetworkContext.Provider value={{ isOnline, isSyncing, lastSyncTime, syncData }}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetwork = () => useContext(NetworkContext);
