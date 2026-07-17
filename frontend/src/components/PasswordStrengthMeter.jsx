import React from 'react';

const PasswordStrengthMeter = ({ password }) => {
  const criteria = [
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Lowercase', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special Character', met: /[!@#$%^&*()_+\-=?.,:;<>[\]{}]/.test(password) },
    { label: '8-32 Characters & No Spaces', met: password.length >= 8 && password.length <= 32 && !/\s/.test(password) },
  ];

  const score = criteria.filter((c) => c.met).length;

  const strengthDetails = {
    0: { label: 'Weak', color: '#EF4444' }, // Red
    1: { label: 'Weak', color: '#EF4444' }, // Red
    2: { label: 'Fair', color: '#F97316' }, // Orange
    3: { label: 'Good', color: '#EAB308' }, // Yellow
    4: { label: 'Strong', color: '#22C55E' }, // Green
    5: { label: 'Excellent', color: '#10B981' }, // Emerald
  };

  const strength = strengthDetails[score] || strengthDetails[0];

  return (
    <div style={{ marginTop: '8px', marginBottom: '16px', fontSize: '13px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: '500' }}>
        <span style={{ color: 'var(--text-secondary)' }}>Password Strength</span>
        <span style={{ color: strength.color }}>{strength.label}</span>
      </div>
      
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            style={{
              height: '4px',
              flex: 1,
              borderRadius: '2px',
              backgroundColor: score >= level ? strength.color : 'rgba(0,0,0,0.1)',
              transition: 'background-color 0.3s ease'
            }}
          />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
        {criteria.map((c, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: c.met ? '#10B981' : '#64748B' }}>
            <span>{c.met ? '✔' : '✖'}</span>
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrengthMeter;
