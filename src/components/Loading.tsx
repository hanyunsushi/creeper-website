import React from 'react';
import './Loading.css';

const Loading: React.FC = () => {
  return (
    <div className="loading">
      <div className="loading_greenblock"></div>
      <div className="loading_blackblock"></div>
      <div className="loading_animation">
        <div className="loading_animation_icon">
          {/* JIEJOE Logo SVG */}
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
            <circle cx="50" cy="50" r="30" fill="none" stroke="var(--theme_green)" strokeWidth="2" />
            <text x="50" y="55" textAnchor="middle" fill="var(--theme_green)" fontSize="16" fontFamily="eng">JJ</text>
          </svg>
        </div>
        <p className="loading_animation_tip">LOADING</p>
      </div>
    </div>
  );
};

export default Loading; 