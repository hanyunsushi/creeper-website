import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseUrl = "https://vpdhzusyvcopvgphuzib.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs"

const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET() {
  try {
    // 获取浏览量
    const { data, error } = await supabase
      .from('site_stats')
      .select('page_views')
      .eq('id', 1)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    // 获取用户数量 - 使用auth.users视图或通过RPC函数
    let userCount = 0
    try {
      // 尝试使用RPC函数获取用户数量
      const { data: userCountData, error: userError } = await supabase
        .rpc('get_user_count')
      
      if (!userError && userCountData !== null) {
        userCount = userCountData
      } else {
        // 如果RPC失败，尝试直接查询auth schema（需要适当权限）
        const { count, error: countError } = await supabase
          .from('auth.users')
          .select('*', { count: 'exact', head: true })
        
        if (!countError && count !== null) {
          userCount = count
        }
      }
    } catch (userError) {
      console.log('获取用户数量失败，使用默认值:', userError)
      userCount = 0
    }

    const pageViews = data?.page_views || 0
    return NextResponse.json({ pageViews, userCount })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json({ pageViews: 1000, userCount: 0 })
  }
}

export async function POST() {
  try {
    // 增加浏览量
    const { data, error } = await supabase
      .from('site_stats')
      .select('page_views')
      .eq('id', 1)
      .single()

    if (error && error.code !== 'PGRST116') {
      // 如果记录不存在，创建一个
      const { error: insertError } = await supabase
        .from('site_stats')
        .insert({ id: 1, page_views: 1 })
      
      if (insertError) throw insertError
      return NextResponse.json({ pageViews: 1 })
    }

    const currentViews = data?.page_views || 0
    const newViews = currentViews + 1

    const { error: updateError } = await supabase
      .from('site_stats')
      .update({ page_views: newViews })
      .eq('id', 1)

    if (updateError) throw updateError

    return NextResponse.json({ pageViews: newViews })
  } catch (error) {
    console.error('更新统计数据失败:', error)
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }
} 