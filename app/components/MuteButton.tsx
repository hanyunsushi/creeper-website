"use client"

import { Volume2, VolumeX } from "lucide-react"
import { useAudio } from "../context/AudioContext"
import { useState } from "react"

export default function MuteButton() {
  const { isMuted, toggleMute } = useAudio()
  const [isPressed, setIsPressed] = useState(false)

  const handleClick = () => {
    setIsPressed(true)
    toggleMute()
    setTimeout(() => setIsPressed(false), 300)
  }

  // 始终使用蓝底白字，和侧边栏按钮保持一致
  const getButtonStyle = () => {
    if (isPressed) {
      return "bg-blue-800 text-white scale-90"
    }
    
    return "bg-blue-600 text-white hover:bg-blue-700"
  }

  return (
    <button
      onClick={handleClick}
      className={`super-rounded p-2 transition-all duration-300 ${getButtonStyle()}`}
      aria-label={isMuted ? "Unmute" : "Mute"}
      title={isMuted ? "Unmute (videos start muted)" : "Mute"}
    >
      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
    </button>
  )
}
