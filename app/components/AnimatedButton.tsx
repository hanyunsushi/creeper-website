import React from 'react';
import styled from 'styled-components';
import { useLoading } from '../context/LoadingContext';
import { useTransitionRouter } from "next-view-transitions";

interface AnimatedButtonProps {
  onClick?: () => void;
}

const AnimatedButton = ({ onClick }: AnimatedButtonProps) => {
  const { navigateWithLoading } = useLoading();
  const router = useTransitionRouter();

  const slideInOut = () => {
    document.documentElement.animate(
      [
        {
          clipPath: "polygon(25% 75%, 75% 75%, 75% 75%, 25% 75%)",
        },
        {
          clipPath: "polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)",
        },
      ],
      {
        duration: 2000,
        easing: "cubic-bezier(0.9, 0, 0.1, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // 执行传入的onClick回调（关闭侧边栏）
    if (onClick) onClick();
    
    // 使用转场效果导航到联系页面
    router.push('/contact', {
      onTransitionReady: slideInOut,
    });
  };

  return (
    <StyledWrapper>
      <a href="/contact" onClick={handleClick}>
        <button className="animated-button">
          <svg viewBox="0 0 24 24" className="arr-2" xmlns="http://www.w3.org/2000/svg">
            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
          </svg>
          <span className="text">联系</span>
          <span className="circle" />
          <svg viewBox="0 0 24 24" className="arr-1" xmlns="http://www.w3.org/2000/svg">
            <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
          </svg>
        </button>
      </a>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .animated-button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 32px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    font-size: 14px;
    background: rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(25px) saturate(180%);
    -webkit-backdrop-filter: blur(25px) saturate(180%);
    border-radius: 100px;
    font-weight: 600;
    color: white;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
    height: 36px;
    min-width: 90px;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  }

  .animated-button::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: rgba(0, 0, 0, 0.1);
    border-radius: 100px;
    pointer-events: none;
    z-index: -1;
    filter: blur(1px);
    transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button::after {
    content: '';
    position: absolute;
    top: 1px;
    left: 1px;
    right: 1px;
    bottom: 1px;
    background: linear-gradient(135deg, 
      rgba(255, 255, 255, 0.15) 0%, 
      rgba(255, 255, 255, 0.05) 50%, 
      rgba(0, 0, 0, 0.1) 100%);
    border-radius: 100px;
    pointer-events: none;
    filter: blur(0.5px);
    transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button svg {
    position: absolute;
    width: 16px;
    fill: rgba(255, 255, 255, 0.9);
    z-index: 9;
    transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button .arr-1 {
    right: 12px;
  }

  .animated-button .arr-2 {
    left: -25%;
  }

  .animated-button .circle {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 16px;
    height: 16px;
    background-color: rgba(255, 255, 255, 0.8);
    border-radius: 50%;
    opacity: 0;
    transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
    filter: blur(0.5px);
  }

  .animated-button .text {
    position: relative;
    z-index: 1;
    transform: translateX(-8px);
    transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button:hover {
    background: rgba(0, 0, 0, 0.25);
    color: white;
    border-radius: 12px;
    transform: translateY(-1px);
    backdrop-filter: blur(30px) saturate(200%);
    -webkit-backdrop-filter: blur(30px) saturate(200%);
    box-shadow: 
      0 12px 40px rgba(0, 0, 0, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.25),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  }

  .animated-button:hover::before {
    background: rgba(0, 0, 0, 0.2);
    filter: blur(1.5px);
    border-radius: 14px;
  }

  .animated-button:hover::after {
    border-radius: 11px;
  }

  .animated-button:hover .arr-1 {
    right: -25%;
  }

  .animated-button:hover .arr-2 {
    left: 12px;
  }

  .animated-button:hover .text {
    transform: translateX(8px);
  }

  .animated-button:hover svg {
    fill: rgba(255, 255, 255, 1);
  }

  .animated-button:active {
    scale: 0.95;
    transform: translateY(0px);
  }

  .animated-button:hover .circle {
    width: 180px;
    height: 180px;
    opacity: 0.15;
    background-color: rgba(255, 255, 255, 0.6);
  }
`;

export default AnimatedButton; 