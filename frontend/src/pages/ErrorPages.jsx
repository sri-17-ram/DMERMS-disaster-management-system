import React from 'react';
import { useNavigate } from 'react-router-dom';

const ErrorContainer = ({ code, title, message }) => {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-primary)', textAlign: 'center',
      padding: '2rem'
    }}>
      <h1 style={{ fontSize: '8rem', fontWeight: 800, margin: 0, color: 'var(--accent-blue)', opacity: 0.8 }}>{code}</h1>
      <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{title}</h2>
      <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '500px', marginBottom: '2rem' }}>
        {message}
      </p>
      <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ padding: '0.8rem 1.5rem', fontSize: '1.1rem' }}>
        Return to Command Center
      </button>
    </div>
  );
};

export const NotFoundPage = () => (
  <ErrorContainer 
    code="404" 
    title="Page Not Found" 
    message="The sector you are trying to access does not exist in our telemetry. Please verify the coordinates." 
  />
);

export const ForbiddenPage = () => (
  <ErrorContainer 
    code="403" 
    title="Access Denied" 
    message="You lack the necessary security clearance to view this dashboard. Contact central command." 
  />
);

export const ServerErrorPage = () => (
  <ErrorContainer 
    code="500" 
    title="System Failure" 
    message="Central command servers are currently experiencing difficulties. Our engineers are investigating." 
  />
);
