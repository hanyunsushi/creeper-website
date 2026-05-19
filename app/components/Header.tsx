"use client"

import type React from "react"

import { useState, useEffect } from "react"
import MuteButton from "./MuteButton"
import { usePathname } from 'next/navigation'
import AnimatedButton from "./AnimatedButton"
import { useLoading } from "../context/LoadingContext"
import FullScreenMenu from "./FullScreenMenu"
import ScrollTopButton from "./ScrollTopButton"

const logoIconPath = "/site-logo.png?v=9"

export default function Header() {
  const [mounted, setMounted] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const pathname = usePathname()
  const isEllipticalCarouselPage = pathname === '/elliptical-carousel'
  const { navigateWithLoading } = useLoading()

  const navItems = [
    { href: "/", label: "首页" },
    { href: "/team", label: "方法" },
    { href: "/docs", label: "文档" },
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
              alt="creeper & co"
            />
            <span>creeper & co</span>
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

      <div className="header-actions">
        {mounted && isEllipticalCarouselPage && <MuteButton />}
        <ScrollTopButton onClick={() => setIsSideMenuOpen(false)} />
        <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
      </div>

      <FullScreenMenu isOpen={isSideMenuOpen} onClose={() => setIsSideMenuOpen(false)} />
    </>
  )
}
