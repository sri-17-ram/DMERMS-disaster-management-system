import React, { useEffect } from 'react';
import api from '../services/axiosInstance';
import { saveToCache } from '../services/db';
import { useNetwork } from '../context/NetworkContext';
import { useAuth } from '../context/AuthContext';

const OfflineDataManager = () => {
  const { isOnline } = useNetwork();
  const { user } = useAuth();

  useEffect(() => {
    if (!isOnline || !user) return;

    const cacheData = async () => {
      try {
        // Cache Disasters (All authenticated users can view)
        const dRes = await api.get('/disasters');
        if (dRes.data) await saveToCache('disasters', dRes.data);

        const isAdminOrResponder = user.role !== 'CITIZEN';

        if (isAdminOrResponder) {
          // Cache SOS
          const sRes = await api.get('/sos');
          if (sRes.data) await saveToCache('sos', sRes.data);

          // Cache Resources
          const rRes = await api.get('/resources');
          if (rRes.data) await saveToCache('resources', rRes.data);

          // Cache Dashboard
          const dashRes = await api.get('/dashboard/stats');
          if (dashRes.data) await saveToCache('dashboard', dashRes.data, 'stats');
        }

        // Cache Damage Assessments
        const daRes = await api.get('/ai/damage-assessment');
        if (daRes.data) await saveToCache('damage_assessments', daRes.data);

      } catch (err) {
        if (err.response?.status !== 403 && err.response?.status !== 401) {
          console.error('Offline sync background error', err);
        }
      }
    };

    cacheData();
    // Re-cache periodically
    const interval = setInterval(cacheData, 60000);
    return () => clearInterval(interval);
  }, [isOnline, user]);

  return null;
};

export default OfflineDataManager;
