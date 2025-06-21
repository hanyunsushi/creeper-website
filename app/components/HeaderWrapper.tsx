"use client"

import { usePathname } from 'next/navigation'
import Header from './Header'
import { useHeaderVisibility } from '../context/HeaderVisibilityContext'

export default function HeaderWrapper() {
  const pathname = usePathname()
  const { isHeaderVisible } = useHeaderVisibility()
  const isTablePage = pathname === '/explore/table'

  // Do not render the header if it's the table page OR if the visibility is globally set to false
  if (isTablePage || !isHeaderVisible) {
    return null
  }

  return <Header />
} 