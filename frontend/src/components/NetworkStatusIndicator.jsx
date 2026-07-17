import React, { useState, useEffect } from 'react';

const NetworkStatusIndicator = () => {
    const [online, setOnline] = useState(navigator.onLine);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            setOnline(true);
            setSyncing(true);
            setTimeout(() => setSyncing(false), 3000);
        };
        const handleOffline = () => setOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (online && !syncing) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--severity-low)' }}>
                <span className="net-dot-online" />
                Online
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--severity-high)' }}>
            <span className="net-dot-offline" />
            {syncing ? 'Syncing…' : 'Offline'}
        </div>
    );
};

export default NetworkStatusIndicator;
