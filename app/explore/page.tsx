import { Suspense } from 'react'
import ExplorePageClient from './ExplorePageClient'

export default function Page() {
  return (
    <Suspense>
      <ExplorePageClient />
    </Suspense>
  )
} 