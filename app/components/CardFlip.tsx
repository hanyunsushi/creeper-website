"use client";

import React, { useState, useEffect } from 'react';
import './CardFlipEffect.css';

interface CardFlipProps {
  frontTitle: string;
  frontContent: string;
  backTitle: string;
  backContent: string;
  logoSrc?: string;
  onCardClick: () => void;
  resetOnClick?: boolean;
}

const CardFlip: React.FC<CardFlipProps> = ({
  frontTitle,
  frontContent,
  backTitle,
  backContent,
  logoSrc,
  onCardClick,
  resetOnClick = true
}) => {
  const [isActive, setIsActive] = useState(false);

  // 监听父组件传递的值变化，重置卡片状态
  useEffect(() => {
    // 当frontContent或backContent变化时，重置卡片状态
    setIsActive(false);
  }, [frontContent, backContent]);

  const handleClick = () => {
    setIsActive(true);
    
    // 添加一个短暂的延迟，让用户看到卡片翻转的效果
    setTimeout(() => {
      // 调用父组件的回调
      onCardClick();
      
      // 如果需要自动重置状态，则在延迟后重置
      if (resetOnClick) {
        setTimeout(() => {
          setIsActive(false);
        }, 500);
      }
    }, 800);
  };

  return (
    <div className={`card-flip h-full ${isActive ? 'active' : ''}`} onClick={handleClick}>
      <div className="card-flip-bg">
        <p>
          {backContent}
        </p>
      </div>
      <div className="card-flip-cta">
        <p>{frontTitle}</p>
      </div>
      <div className="card-flip-fg">
        <p className="case-study">{backTitle}</p>
        <p className="review">
          {frontContent}
        </p>
        {logoSrc && (
          <div className="logo">
            <img src={logoSrc} alt="Logo" />
          </div>
        )}
      </div>
    </div>
  );
};

export default CardFlip; 