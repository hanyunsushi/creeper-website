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
    background: #000;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.3s ease;
  }

  .toggle:hover {
    background: #000;
    transform: scale(1.05);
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