"use client"

import { Volume2, VolumeX } from "lucide-react"
import { useAudio } from "../context/AudioContext"
import { useState } from "react"
import styled from 'styled-components'

export default function MuteButton() {
  const { isMuted, toggleMute } = useAudio()
  const [isPressed, setIsPressed] = useState(false)

  const handleClick = () => {
    setIsPressed(true)
    toggleMute()
    setTimeout(() => setIsPressed(false), 300)
  }

  return (
    <StyledMuteButton
      onClick={handleClick}
      className={`${isPressed ? 'pressed' : ''}`}
      aria-label={isMuted ? "Unmute" : "Mute"}
      title={isMuted ? "Unmute (videos start muted)" : "Mute"}
    >
      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    </StyledMuteButton>
  )
}

const StyledMuteButton = styled.button`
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
    inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  color: rgba(255, 255, 255, 0.9);

  &::before {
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

  &::after {
    content: '';
    position: absolute;
    top: 1px;
    left: 1px;
    right: 1px;
    bottom: 1px;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 50%;
    pointer-events: none;
    filter: blur(0.5px);
  }

  &:hover {
    background: rgba(0, 0, 0, 0.25);
    transform: scale(1.05);
    backdrop-filter: blur(30px) saturate(200%);
    -webkit-backdrop-filter: blur(30px) saturate(200%);
    box-shadow: 
      0 12px 40px rgba(0, 0, 0, 0.4),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
    color: rgba(255, 255, 255, 1);
  }

  &:hover::before {
    background: rgba(0, 0, 0, 0.2);
    filter: blur(1.5px);
  }

  &.pressed {
    background: rgba(0, 0, 0, 0.3);
    transform: scale(0.95);
    transition: all 0.1s ease;
  }
`;
