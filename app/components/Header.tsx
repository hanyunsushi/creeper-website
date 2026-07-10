"use client"

import type React from "react"

import { useState, useEffect } from "react"
import MuteButton from "./MuteButton"
import { usePathname } from 'next/navigation'
import AnimatedButton from "./AnimatedButton"
import { useLoading } from "../context/LoadingContext"
import FullScreenMenu from "./FullScreenMenu"
import ScrollTopButton from "./ScrollTopButton"

const logoIconPath = "/images/brand/creeper-co-terracotta-logo.png"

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
          <div className="premium-header-inner">
            <a href="/" className="premium-header-brand" aria-label="Creeper & Co 首页" onClick={handleNavClick("/")}>
              <img
                src={logoIconPath}
                alt=""
                aria-hidden="true"
              />
              <span>Creeper & Co</span>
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
                <span>菜单</span>
                <span className="premium-header-caret" aria-hidden="true" />
              </button>
            </nav>
            <div className="premium-header-actions" aria-label="Quick actions">
              <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
              <ScrollTopButton onClick={() => setIsSideMenuOpen(false)} />
            </div>
          </div>
        </header>
      )}

      {isEllipticalCarouselPage && (
        <div className="header-actions header-actions--standalone">
          {mounted && <MuteButton />}
          <ScrollTopButton onClick={() => setIsSideMenuOpen(false)} />
          <AnimatedButton onClick={() => setIsSideMenuOpen(false)} />
        </div>
      )}

      <FullScreenMenu isOpen={isSideMenuOpen} onClose={() => setIsSideMenuOpen(false)} />
    </>
  )
}
