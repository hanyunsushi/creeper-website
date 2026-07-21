"use client"

import type { FC, ReactNode } from "react"
import { createContext, useContext, useState, useEffect } from "react"

type AudioContextType = {
  isMuted: boolean
  toggleMute: () => void
  setMuted: (muted: boolean) => void
}

const AudioContext = createContext<AudioContextType | undefined>(undefined)

export function AudioProvider({ children }: { children: React.ReactNode }) {
  // Start unmuted by default
  const [isMuted, setIsMuted] = useState(false)

  const toggleMute = () => {
    setIsMuted((prev) => !prev)
  }

  const setMuted = (muted: boolean) => {
    setIsMuted(muted)
  }

  // Apply mute state to all video and audio elements
  useEffect(() => {
    const observationRoot = document.body

    const applyMuteState = () => {
      const mediaElements = document.querySelectorAll("video, audio") as NodeListOf<HTMLVideoElement | HTMLAudioElement>
      mediaElements.forEach((element) => {
        element.muted = isMuted
      })
    }

    applyMuteState()

    // Set up a mutation observer to catch dynamically added media elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          applyMuteState()
        }
      })
    })

    if (observationRoot instanceof Node) {
      observer.observe(observationRoot, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
    }
  }, [isMuted])

  return <AudioContext.Provider value={{ isMuted, toggleMute, setMuted }}>{children}</AudioContext.Provider>
}

export function useAudio() {
  const context = useContext(AudioContext)
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider")
  }
  return context
}
