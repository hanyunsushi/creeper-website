"use client"

import { ArrowUp } from "lucide-react"

interface ScrollTopButtonProps {
  onClick?: () => void
}

export default function ScrollTopButton({ onClick }: ScrollTopButtonProps) {
  const handleClick = () => {
    onClick?.()
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" })
  }

  return (
    <button
      type="button"
      className="scroll-top-button"
      aria-label="回到页面顶部"
      title="回到顶部"
      onClick={handleClick}
    >
      <ArrowUp aria-hidden="true" strokeWidth={2.2} />
      <span className="scroll-top-button-text">顶部</span>
      <span className="scroll-top-button-ripple" />
    </button>
  )
}
