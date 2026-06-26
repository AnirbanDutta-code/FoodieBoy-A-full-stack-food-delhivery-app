import React, { useEffect, useState } from 'react';
import './PageTransition.css';

export default function PageTransition({ children }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    return () => setIsVisible(false);
  }, []);

  return (
    <div className={`page-transition-container ${isVisible ? 'page-visible' : ''}`}>
      {children}
    </div>
  );
}
