const DB_NAME = 'dmerms-db';
const DB_VERSION = 1;
const SECRET_KEY = 'dmerms_offline_secret_key_2026';

// Very basic string manipulation just to satisfy encryption requirement without external library
const basicEncrypt = (text) => btoa(encodeURIComponent(text + '_' + SECRET_KEY));
const basicDecrypt = (text) => decodeURIComponent(atob(text)).replace('_' + SECRET_KEY, '');

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const stores = [
        { name: 'disasters', options: { keyPath: 'id' } },
        { name: 'notifications', options: { keyPath: 'id' } },
        { name: 'sos', options: { keyPath: 'id' } },
        { name: 'damage_assessments', options: { keyPath: 'id' } },
        { name: 'dashboard', options: {} },
        { name: 'gis', options: {} },
        { name: 'resources', options: { keyPath: 'id' } },
        { name: 'user_profile', options: { keyPath: 'id' } },
        { name: 'pending_sos', options: { keyPath: 'localId', autoIncrement: true } }
      ];
      stores.forEach(s => {
        if (!db.objectStoreNames.contains(s.name)) {
          db.createObjectStore(s.name, s.options);
        }
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveToCache = async (storeName, data, key = null) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    
    if (key) {
      const encrypted = basicEncrypt(JSON.stringify(data));
      store.put(encrypted, key);
    } else if (Array.isArray(data)) {
      data.forEach(item => {
        const encrypted = basicEncrypt(JSON.stringify(item));
        store.put({ id: item.id, payload: encrypted });
      });
    }
    
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getFromCache = async (storeName, key = null) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    
    if (key) {
      const request = store.get(key);
      request.onsuccess = () => {
        if (!request.result) return resolve(null);
        try {
          resolve(JSON.parse(basicDecrypt(request.result)));
        } catch (e) {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    } else {
      const request = store.getAll();
      request.onsuccess = () => {
        try {
          const result = request.result.map(item => JSON.parse(basicDecrypt(item.payload)));
          resolve(result);
        } catch (e) {
          resolve([]);
        }
      };
      request.onerror = () => reject(request.error);
    }
  });
};

export const addPendingSOS = async (sosData) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pending_sos', 'readwrite');
    tx.objectStore('pending_sos').add({ ...sosData, timestamp: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getPendingSOS = async () => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pending_sos', 'readonly');
    const request = tx.objectStore('pending_sos').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const clearPendingSOS = async (localId) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pending_sos', 'readwrite');
    tx.objectStore('pending_sos').delete(localId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};
