"use client"

import type React from "react"

import { useState, useEffect } from "react"
import MuteButton from "./MuteButton"
import { usePathname } from 'next/navigation'
import AnimatedButton from "./AnimatedButton"
import { useLoading } from "../context/LoadingContext"
import FullScreenMenu from "./FullScreenMenu"

const logoIconPath = "/%E7%99%BD%E5%BA%95%E8%93%9D%E5%9D%97%E6%A0%87%E5%BF%97.png"

export default function Header() {
  const [mounted, setMounted] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const pathname = usePathname()
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  const { navigateWithLoading } = useLoading()

  const navItems = [
    { href: "/", label: "首页" },
    { href: "/team", label: "团队" },
  ]

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleMenuClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  const handleNavClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setIsSideMenuOpen(false)
    navigateWithLoading(path)
  }

  return (
    <>
      {!isEllipticalCarouselPage && (
        <header className="premium-header">
          <a href="/" className="premium-header-logo" onClick={handleNavClick("/")}>
            <img
              src={logoIconPath}
              alt="Hinaw + Partners"
            />
            <span>Hinaw + Partners</span>
          </a>
          <nav className="premium-header-nav" aria-label="Primary">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={handleNavClick(item.href)}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              className="premium-header-menu"
              aria-label="打开主菜单"
              aria-expanded={isSideMenuOpen}
              onClick={handleMenuClick}
            >
              菜单
            </button>
          </nav>
        </header>
      )}

      <div className="fixed top-4 right-4 z-[100] flex items-center gap-3.5">
        {mounted && isEllipticalCarouselPage && <MuteButton />}
        <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
      </div>

      <FullScreenMenu isOpen={isSideMenuOpen} onClose={() => setIsSideMenuOpen(false)} />
    </>
  )
}
