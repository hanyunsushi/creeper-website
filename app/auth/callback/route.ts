import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseUrl = "https://vpdhzusyvcopvgphuzib.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs"

export async function GET(request: Request) {
  try {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get('code')
    const next = requestUrl.searchParams.get('next') || '/explore'
    const type = requestUrl.searchParams.get('type') // 检查链接类型

    console.log('Auth callback received:', { code, next, type })

    if (!code) {
      console.error('No code provided')
      return NextResponse.redirect(`${requestUrl.origin}/explore?error=验证码缺失`)
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    // 处理重置密码链接 - 如果存在类型为recovery的参数，认为是密码重置请求
    const isPasswordReset = type === 'recovery' || requestUrl.searchParams.has('token_hash')
    if (isPasswordReset) {
      console.log('处理密码重置链接')
      
      // 交换code仍然需要，但重定向到密码重置页面而非登录页
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('Error processing reset password:', error)
        return NextResponse.redirect(`${requestUrl.origin}/explore?error=重置密码链接无效: ${error.message}`)
      }
      
      console.log('Password reset link verified:', data)
      
      // 重定向到重置密码页面
      return NextResponse.redirect(`${requestUrl.origin}/auth/reset`)
    }
    
    // 处理邮箱验证链接
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (error) {
      console.error('Error verifying email:', error)
      return NextResponse.redirect(`${requestUrl.origin}/explore?error=验证失败: ${error.message}`)
    }

    console.log('Email verification successful:', data)

    // 验证成功,重定向到登录页面
    return NextResponse.redirect(`${requestUrl.origin}/explore?message=邮箱验证成功,请登录`)
  } catch (error) {
    console.error('Unexpected error in auth callback:', error)
    return NextResponse.redirect(`${requestUrl.origin}/explore?error=验证过程出错`)
  }
} 