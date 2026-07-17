import React, { useEffect, useState, useRef } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import { disasterService } from '../services/disasterService';
import { IconWave, IconBell } from './Icons';

const EmergencyBanner = () => {
  const { disasterUpdates } = useWebSocket();
  const [criticalDisaster, setCriticalDisaster] = useState(null);
  const [muted, setMuted] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    disasterService.getAll().then(res => {
      const activeCritical = (res.data || []).find(d => d.severity === 'CRITICAL' && d.status === 'ACTIVE');
      if (activeCritical) setCriticalDisaster(activeCritical);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (disasterUpdates) {
      if (disasterUpdates.severity === 'CRITICAL' && disasterUpdates.status === 'ACTIVE') {
        setCriticalDisaster(disasterUpdates);
        if (!muted && audioRef.current) audioRef.current.play().catch(()=>{});
      } else if (criticalDisaster && disasterUpdates.id === criticalDisaster.id && disasterUpdates.status !== 'ACTIVE') {
        setCriticalDisaster(null);
      }
    }
  }, [disasterUpdates, criticalDisaster, muted]);

  if (!criticalDisaster) return null;

  return (
    <div className="animate-slide-up" style={{
      background: 'var(--severity-critical)', color: 'white',
      padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 4px 12px rgba(225, 29, 72, 0.4)', zIndex: 9999, position: 'relative'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="pulse" style={{ background: 'white', color: 'var(--severity-critical)', padding: 6, borderRadius: '50%', display: 'flex' }}><IconWave size={16} /></span>
        <div>
          <div style={{ fontWeight: 800, fontFamily: 'var(--font-ui)', fontSize: 16, letterSpacing: '1px', textTransform: 'uppercase' }}>CRITICAL EMERGENCY: {criticalDisaster.title}</div>
          <div style={{ fontSize: 13, opacity: 0.9 }}>Location: {criticalDisaster.location} | Declared: {new Date(criticalDisaster.createdAt || Date.now()).toLocaleTimeString()}</div>
        </div>
      </div>
      <button className="btn btn-ghost" onClick={() => setMuted(!muted)} style={{ color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '6px 12px' }}>
        <IconBell size={16} /> {muted ? 'Unmute Alarm' : 'Mute Alarm'}
      </button>
      <audio ref={audioRef} loop src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=" />
    </div>
  );
};
export default EmergencyBanner;
