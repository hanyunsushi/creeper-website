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
    // 动画旧页面淡出和向上移动
    document.documentElement.animate(
      [
        {
          opacity: 1,
          transform: "translateY(0)",
        },
        {
          opacity: 0.2,
          transform: "translateY(-35%)",
        },
      ],
      {
        duration: 1500,
        easing: "cubic-bezier(0.87, 0, 0.13, 1)",
        fill: "forwards",
        pseudoElement: "::view-transition-old(root)",
      }
    );

    // 动画新页面从底部滑入
    document.documentElement.animate(
      [
        {
          clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
        },
        {
          clipPath: "polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)",
        },
      ],
      {
        duration: 1500,
        easing: "cubic-bezier(0.87, 0, 0.13, 1)",
        fill: "forwards",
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
    border: 2px solid;
    border-color: transparent;
    font-size: 14px;
    background-color: #2563eb;
    border-radius: 100px;
    font-weight: 600;
    color: white;
    box-shadow: 0 0 0 2px #2563eb;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
    height: 36px; /* 与侧边栏按钮高度一致 */
    min-width: 90px; /* 增加最小宽度 */
  }

  .animated-button svg {
    position: absolute;
    width: 16px;
    fill: white;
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
    background-color: white;
    border-radius: 50%;
    opacity: 0;
    transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button .text {
    position: relative;
    z-index: 1;
    transform: translateX(-8px);
    transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
  }

  .animated-button:hover {
    box-shadow: 0 0 0 8px transparent;
    color: #2563eb;
    background-color: white;
    border-radius: 12px;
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
    fill: #2563eb;
  }

  .animated-button:active {
    scale: 0.95;
    box-shadow: 0 0 0 4px #2563eb;
  }

  .animated-button:hover .circle {
    width: 180px;
    height: 180px;
    opacity: 1;
  }
`;

export default AnimatedButton; 