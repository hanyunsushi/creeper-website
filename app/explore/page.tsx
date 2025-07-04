import { Suspense } from 'react'
import ExplorePageClient from './ExplorePageClient'

export const metadata = {
  title: 'Hinaw + Partners | 数据库',
  description: 'Hinaw + Partners 数据库登录页面',
  themeColor: '#000000', // 设置主题色为黑色
}

export default function Page() {
  return (
    <Suspense>
      <ExplorePageClient />
    </Suspense>
  )
} 