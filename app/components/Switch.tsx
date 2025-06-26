import React from 'react';
import styled from 'styled-components';

interface SwitchProps {
  onClick: (e: React.MouseEvent) => void;
}

const Switch: React.FC<SwitchProps> = ({ onClick }) => {
  return (
    <StyledWrapper>
      <div className="toggle" onClick={onClick}>
        <span />
        <span />
        <span />
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;

  .toggle {
    position: relative;
    width: 36px;
    height: 36px;
    background: rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(25px) saturate(180%);
    -webkit-backdrop-filter: blur(25px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.3s ease;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  }

  .toggle::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: rgba(0, 0, 0, 0.1);
    border-radius: 50%;
    pointer-events: none;
    z-index: -1;
    filter: blur(1px);
  }

  .toggle::after {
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
    border-radius: 50%;
    pointer-events: none;
    filter: blur(0.5px);
  }

  .toggle:hover {
    background: rgba(0, 0, 0, 0.25);
    transform: scale(1.05);
    backdrop-filter: blur(30px) saturate(200%);
    -webkit-backdrop-filter: blur(30px) saturate(200%);
    box-shadow: 
      0 12px 40px rgba(0, 0, 0, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.25),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  }

  .toggle:hover::before {
    background: rgba(0, 0, 0, 0.2);
    filter: blur(1.5px);
  }

  .toggle span {
    position: absolute;
    height: 2px;
    width: 18px;
    background-color: rgba(255, 255, 255, 0.9);
    border-radius: 4px;
    cursor: pointer;
    transition: 0.5s;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1;
  }

  .toggle span:nth-child(1) {
    transform: translateX(-50%) translateY(-5px);
  }

  .toggle span:nth-child(2) {
    transform: translateX(-50%) translateY(0px);
  }

  .toggle span:nth-child(3) {
    transform: translateX(-50%) translateY(5px);
  }

  .toggle:hover span:nth-child(1) {
    transform: translateX(-50%) translateY(0px) rotate(45deg);
    transition-delay: 0.125s;
    background-color: rgba(255, 255, 255, 1);
  }

  .toggle:hover span:nth-child(2) {
    transform: translateX(-50%) translateY(0px) rotate(-45deg);
    transition-delay: 0.125s;
    background-color: rgba(255, 255, 255, 1);
  }

  .toggle:hover span:nth-child(3) {
    transform: translateX(-50%) translateX(60px);
  }
`;

export default Switch; 