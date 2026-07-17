import { openDB } from 'idb';

const DB_NAME = 'dmerms-offline';
const STORE = 'pending-reports';

export const getDB = () => openDB(DB_NAME, 1, {
    upgrade(db) {
        db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
    }
});

export const saveReportOffline = async (report) => {
    const db = await getDB();
    await db.add(STORE, { ...report, timestamp: Date.now() });
};

export const getPendingReports = async () => {
    const db = await getDB();
    return db.getAll(STORE);
};

export const deleteReport = async (id) => {
    const db = await getDB();
    await db.delete(STORE, id);
};
