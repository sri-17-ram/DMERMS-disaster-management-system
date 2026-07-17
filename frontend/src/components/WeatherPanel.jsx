import React, { useEffect, useState } from 'react';
import { weatherService } from '../services/weatherService';
import { toast } from 'react-toastify';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Professional SVG Icons
const Icons = {
  Sun: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
  ),
  Cloud: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
  ),
  Rain: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/><path d="M16 20v-2"/><path d="M8 20v-2"/><path d="M12 22v-4"/></svg>
  ),
  Lightning: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/><polyline points="13 11 9 17 15 17 11 23"/></svg>
  ),
  Snow: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><path d="m8 16 4 4 4-4"/><path d="M12 20v-6"/></svg>
  ),
  Mist: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
  ),
  Wind: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/></svg>
  ),
  Droplet: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>
  ),
  Thermometer: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
  ),
  Eye: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  Activity: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  ),
  Sunrise: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v6"/><path d="M4.93 10.93l1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M17.66 12.34l1.41-1.41"/><path d="M12 22v-6"/><path d="M8 12a4 4 0 1 1 8 0"/></svg>
  ),
  Sunset: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 10V2"/><path d="M4.93 10.93l1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="M17.66 12.34l1.41-1.41"/><path d="M12 22v-6"/><path d="M8 12a4 4 0 1 0 8 0"/></svg>
  ),
  AlertTriangle: ({ size = 24, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  )
};

const RenderWeatherIcon = ({ type, size = 24, color = "currentColor" }) => {
  switch (type) {
    case 'sun': return <Icons.Sun size={size} color={color} />;
    case 'rain': return <Icons.Rain size={size} color={color} />;
    case 'lightning': return <Icons.Lightning size={size} color={color} />;
    case 'snow': return <Icons.Snow size={size} color={color} />;
    case 'mist': return <Icons.Mist size={size} color={color} />;
    case 'cloud': 
    default: return <Icons.Cloud size={size} color={color} />;
  }
};

const WeatherPanel = () => {
  const [weather, setWeather] = useState(null);
  const [activeOverlay, setActiveOverlay] = useState('precipitation_new');
  const [district, setDistrict] = useState('Coimbatore');

  const fetchWeather = () => {
    weatherService.getCurrentWeather(district).then(res => {
      if (!res) {
        setWeather({ error: true });
        return;
      }
      setWeather(res);
      if (res.riskLevel === 'CRITICAL' || res.riskLevel === 'HIGH') {
        toast.error(`Emergency Warning: ${res.riskLabel}. ${res.recommendation}`);
      }
    });
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 60 * 1000); 
    return () => clearInterval(interval);
  }, [district]);

  if (weather && weather.error) {
    return (
      <div className="glass-card animate-slide-up" style={{ padding: 20, gridColumn: '1 / -1', display: 'flex', gap: 16 }}>
        <Icons.AlertTriangle size={24} color="var(--severity-critical)" />
        <div style={{ color: 'var(--text-muted)', fontFamily: 'Poppins, sans-serif' }}>Weather service unavailable. HTTP 503.</div>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="glass-card animate-slide-up" style={{ padding: 20, gridColumn: '1 / -1', display: 'flex', gap: 16 }}>
        <Icons.Activity size={24} color="var(--text-primary)" />
        <div style={{ color: 'var(--text-muted)', fontFamily: 'Poppins, sans-serif' }}>Calibrating Atmospheric Sensors...</div>
      </div>
    );
  }

  const { temperature, feelsLike, windSpeed, humidity, pressure, aqi, visibility, uvIndex, cloudCoverage, sunrise, sunset, hourly, daily, icon, riskLevel, riskLabel, recommendation, alerts } = weather;
  const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;
  const riskColor = riskLevel === 'CRITICAL' ? 'var(--severity-critical)' : riskLevel === 'HIGH' ? 'var(--severity-high)' : riskLevel === 'MEDIUM' ? '#F59E0B' : 'var(--severity-low)';

  const formatTime = (ts) => {
    if (!ts) return '--:--';
    return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 24, marginBottom: 24, fontFamily: 'Poppins, sans-serif' }}>
      <style>
        {`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .weather-card-hover:hover {
            transform: translateY(-4px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05) !important;
            border-color: var(--accent-blue) !important;
          }
          .weather-list-item:hover {
            background: var(--bg-hover) !important;
          }
        `}
      </style>
      
      {/* Real-time Telemetry (Left Col) */}
      <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="glass-card animate-slide-up" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
             <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, margin: 0 }}>Government Intelligence</h3>
             <select className="form-select form-select-sm" style={{ width: '130px', fontSize: 11, padding: '2px 8px' }} value={district} onChange={(e) => {setDistrict(e.target.value); setWeather(null);}}>
                {['Coimbatore', 'Chennai', 'Madurai', 'Salem', 'Erode', 'Trichy', 'Nilgiris', 'Thanjavur', 'Tiruppur', 'Kanyakumari'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
             </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 42, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {Math.round(temperature)}°C
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Feels like: {Math.round(feelsLike)}°C</div>
            </div>
            <div style={{ color: 'var(--accent-blue)' }}>
              <RenderWeatherIcon type={weatherService.getWeatherIconType(icon)} size={64} />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <MetricBox label="Wind" value={`${Math.round(windSpeed)} km/h`} icon={<Icons.Wind size={18}/>} />
            <MetricBox label="Humidity" value={`${Math.round(humidity)}%`} icon={<Icons.Droplet size={18}/>} />
            <MetricBox label="Pressure" value={`${Math.round(pressure)} hPa`} icon={<Icons.Activity size={18}/>} />
            <MetricBox label="Visibility" value={`${(visibility/1000).toFixed(1)} km`} icon={<Icons.Eye size={18}/>} />
            <MetricBox label="AQI" value={aqi} icon={<Icons.Cloud size={18}/>} highlight={aqi > 4} />
            <MetricBox label="UV Index" value={uvIndex} icon={<Icons.Sun size={18}/>} highlight={uvIndex > 8} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <Icons.Sunrise size={16} /> {formatTime(sunrise)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <Icons.Sunset size={16} /> {formatTime(sunset)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <Icons.Cloud size={16} /> {Math.round(cloudCoverage)}% Clouds
            </div>
          </div>
        </div>

        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 24, borderTop: `4px solid ${riskColor}` }}>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, marginBottom: 12 }}>Emergency Risk Engine</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ background: riskColor, color: 'white', padding: '4px 12px', borderRadius: 16, fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>
              {riskLevel}
            </span>
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{riskLabel}</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
            {recommendation}
          </p>
          
          {alerts && alerts.length > 0 && (
             <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {alerts.map((al, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderRadius: 8 }}>
                    <Icons.AlertTriangle size={16} color="var(--severity-critical)" />
                    <span style={{ fontSize: 12, color: '#EF4444', fontWeight: 600 }}>WARNING: {al}</span>
                  </div>
                ))}
             </div>
          )}
        </div>
      </div>

      {/* Forecast & Map (Right Col) */}
      <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Hourly Timeline */}
        <div className="glass-card animate-slide-up stagger-2" style={{ padding: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, marginBottom: 16, fontWeight: 700 }}>24-HOUR OPERATIONS TIMELINE</h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', 
            gap: 12, 
            width: '100%' 
          }}>
            {hourly && hourly.slice(0, 8).map((hour, idx) => {
              const d = new Date(hour.time * 1000);
              return (
                <div 
                  key={idx} 
                  className="weather-card-hover"
                  style={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 8px',
                    background: 'var(--bg-panel)', 
                    borderRadius: '12px', 
                    border: '1px solid var(--border)',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 8, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {idx === 0 ? 'Now' : `${d.getHours().toString().padStart(2, '0')}:00`}
                  </div>
                  <div style={{ color: 'var(--accent-blue)', marginBottom: 8 }}>
                    <RenderWeatherIcon type={weatherService.getWeatherIconType(hour.icon)} size={28} />
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {Math.round(hour.temperature)}°
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--accent-teal)' }}>
                    <Icons.Droplet size={12} /> 
                    <span style={{ fontWeight: 600 }}>{Math.round(hour.precipitationProbability)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day & Map */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
          <div className="glass-card animate-slide-up stagger-3" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, marginBottom: 16, fontWeight: 700 }}>7-DAY STRATEGIC OUTLOOK</h3>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
              {daily && daily.map((day, i) => (
                <div key={i} className="weather-list-item" style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  padding: '10px 8px', 
                  borderBottom: i !== daily.length - 1 ? '1px solid var(--border)' : 'none',
                  borderRadius: '6px'
                }}>
                  <div style={{ fontSize: 13, width: '55px', flexShrink: 0, color: 'var(--text-primary)', fontWeight: 600 }}>
                    {i === 0 ? 'Today' : new Date(day.time * 1000).toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                    <div style={{ color: 'var(--accent-blue)', flexShrink: 0 }}>
                      <RenderWeatherIcon type={weatherService.getWeatherIconType(day.icon)} size={20} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-primary)', textTransform: 'capitalize', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {day.condition || weatherService.getWeatherIconType(day.icon)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    {day.precipitationProbability > 0 ? (
                      <span style={{ fontSize: 11, color: 'var(--accent-teal)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, width: '40px', justifyContent: 'flex-end' }}>
                        <Icons.Droplet size={10} /> {Math.round(day.precipitationProbability)}%
                      </span>
                    ) : (
                      <span style={{ width: '40px' }}></span>
                    )}
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '55px', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{Math.round(day.tempMax)}°</span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)' }}>{Math.round(day.tempMin)}°</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-card animate-slide-up stagger-4" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, margin: 0 }}>Live Radar Overlay</h3>
              
              <select 
                className="form-select form-select-sm" 
                style={{ width: 'auto', fontSize: 11, padding: '2px 8px' }}
                value={activeOverlay}
                onChange={(e) => setActiveOverlay(e.target.value)}
              >
                <option value="none">None</option>
                <option value="precipitation_new">Rain</option>
                <option value="clouds_new">Clouds</option>
                <option value="temp_new">Temperature</option>
                <option value="wind_new">Wind</option>
              </select>
            </div>
            <div style={{ flex: 1, minHeight: 300, position: 'relative' }}>
              <MapContainer center={[11.0168, 76.9558]} zoom={6} zoomControl={false} style={{ width: '100%', height: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {activeOverlay !== 'none' && (
                   <TileLayer url={`https://tile.openweathermap.org/map/${activeOverlay}/{z}/{x}/{y}.png?appid=${API_KEY}`} opacity={0.6} />
                )}
              </MapContainer>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const MetricBox = ({ label, value, icon, highlight }) => (
  <div style={{ 
    padding: '12px 16px', background: highlight ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-panel)',
    borderRadius: 'var(--radius-sm)', border: highlight ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border)',
    display: 'flex', alignItems: 'center', gap: 12
  }}>
    <div style={{ color: highlight ? '#EF4444' : 'var(--accent-blue)' }}>{icon}</div>
    <div>
      <div style={{ fontSize: 10, color: highlight ? '#EF4444' : 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: highlight ? '#EF4444' : 'var(--text-primary)' }}>{value}</div>
    </div>
  </div>
);

export default WeatherPanel;
