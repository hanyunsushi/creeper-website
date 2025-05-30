import React from 'react';
import './Scrollbar.css';

interface ScrollbarProps {
  progress: number;
}

const Scrollbar: React.FC<ScrollbarProps> = ({ progress }) => {
  return (
    <div 
      id="scrollbar" 
      style={{ '--p': progress } as React.CSSProperties}
    ></div>
  );
};

export default Scrollbar; 