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
    background-color: rgb(37, 99, 235) !important;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.3s ease;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    outline: none !important;
  }

  .toggle:hover {
    background-color: rgb(29, 78, 216) !important;
    transform: scale(1.05);
  }

  .toggle span {
    position: absolute !important;
    height: 2px !important;
    width: 18px !important;
    background-color: rgb(255, 255, 255) !important;
    border-radius: 4px !important;
    cursor: pointer;
    transition: 0.5s;
    left: 50% !important;
    transform: translateX(-50%) !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    display: block !important;
  }

  .toggle span:nth-child(1) {
    transform: translateX(-50%) translateY(-5px) !important;
  }

  .toggle span:nth-child(2) {
    transform: translateX(-50%) translateY(0px) !important;
  }

  .toggle span:nth-child(3) {
    transform: translateX(-50%) translateY(5px) !important;
  }

  .toggle:hover span:nth-child(1) {
    transform: translateX(-50%) translateY(0px) rotate(45deg) !important;
    transition-delay: 0.125s;
  }

  .toggle:hover span:nth-child(2) {
    transform: translateX(-50%) translateY(0px) rotate(-45deg) !important;
    transition-delay: 0.125s;
  }

  .toggle:hover span:nth-child(3) {
    transform: translateX(-50%) translateX(60px) !important;
  }
`;

export default Switch; 