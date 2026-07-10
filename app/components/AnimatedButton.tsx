import React from 'react';
import styled from 'styled-components';

interface AnimatedButtonProps {
  onClick?: () => void;
}

const AnimatedButton = ({ onClick }: AnimatedButtonProps) => {
  const handleClick = (e: React.MouseEvent) => {
    if (onClick) onClick();
  };

  return (
    <StyledWrapper>
      <a href="/contact" className="animated-button" onClick={handleClick}>
        <span className="text">联系</span>
      </a>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .animated-button {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 8px 32px;
    border: 1px solid var(--sage-line);
    font-size: 14px;
    background: var(--sage-primary);
    border-radius: 100px;
    font-weight: 600;
    color: white;
    cursor: pointer;
    overflow: hidden;
    transition:
      background-color 160ms ease,
      color 160ms ease,
      border-color 160ms ease;
    height: 36px;
    min-width: 90px;
    box-shadow: 0 10px 30px rgba(0, 51, 255, 0.12);
    text-decoration: none;
  }

  .animated-button .text {
    position: relative;
    z-index: 1;
  }

  .animated-button:hover {
    background: var(--sage-primary);
    color: white;
    border-radius: 100px;
  }

  .animated-button:active {
    filter: brightness(0.96);
  }
`;

export default AnimatedButton; 
