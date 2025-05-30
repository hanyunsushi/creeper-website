"use client"

import { usePathname } from 'next/navigation'
import Header from './Header'

export default function HeaderWrapper() {
  const pathname = usePathname()
  const isTablePage = pathname === '/explore/table'

  if (isTablePage) {
    return null
  }

  return <Header />
} 