import React, { useState } from 'react';

const IncidentPhoto = ({ photoPath, onOpenModal, style, className }) => {
  const getInitialUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return path.startsWith('/') ? path : `/${path}`;
  };

  const [imgSrc, setImgSrc] = useState(() => getInitialUrl(photoPath));
  const [hasError, setHasError] = useState(false);

  if (!photoPath || hasError) {
    return <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No Photo Available</span>;
  }

  const handleError = () => {
    if (imgSrc && !imgSrc.startsWith('http://localhost:8080')) {
      const cleanPath = photoPath.startsWith('/') ? photoPath : `/${photoPath}`;
      setImgSrc(`http://localhost:8080${cleanPath}`);
    } else {
      setHasError(true);
    }
  };

  return (
    <img 
      src={imgSrc} 
      alt="Incident Evidence" 
      className={className}
      style={{ 
        width: 80, 
        height: 80, 
        objectFit: 'cover', 
        borderRadius: 6, 
        cursor: 'pointer', 
        border: '1px solid var(--border)',
        ...style 
      }} 
      onClick={() => onOpenModal(imgSrc)}
      onError={handleError}
    />
  );
};

export default IncidentPhoto;
