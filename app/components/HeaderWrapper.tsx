"use client"

import Header from './Header'
import { useHeaderVisibility } from '../context/HeaderVisibilityContext'
import { usePathname } from 'next/navigation'

const openDesignOwnedRoutes = new Set([
  '/',
  '/contact',
  '/docs',
  '/pricing',
  '/pricing-v1',
  '/login',
  '/register',
  '/example',
  '/globe',
  '/admin',
])

export default function HeaderWrapper() {
  const { isHeaderVisible } = useHeaderVisibility()
  const pathname = usePathname()

  if (!isHeaderVisible || openDesignOwnedRoutes.has(pathname)) {
    return null
  }

  return <Header />
} 
