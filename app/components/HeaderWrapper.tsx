"use client"

import { usePathname } from 'next/navigation'
import Header from './Header'
import { useHeaderVisibility } from '../context/HeaderVisibilityContext'

export default function HeaderWrapper() {
  const pathname = usePathname()
  const { isHeaderVisible } = useHeaderVisibility()
  const isAdminPage = pathname === '/admin'

  if (isAdminPage || !isHeaderVisible) {
    return null
  }

  return <Header />
} 
