"use client"
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://vpdhzusyvcopvgphuzib.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs"
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

export default function ResetPasswordClient() {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [initialLoading, setInitialLoading] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()

  // 检查URL参数和当前会话状态
  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log("检查重置密码会话状态...")
        
        // 检查当前会话
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error("获取会话失败:", sessionError)
          setError("重置密码会话无效，请重新点击邮件中的链接")
          setInitialLoading(false)
          return
        }
        
        if (sessionData?.session) {
          console.log("已找到有效会话:", sessionData.session.user.email)
        } else {
          console.warn("未找到有效会话，重置密码可能失败")
          setError("未找到有效会话，请确保点击了邮件中的链接")
        }
      } catch (err) {
        console.error("检查会话时出错:", err)
      } finally {
        setInitialLoading(false)
      }
    }
    
    checkSession()
  }, [])

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (!password) {
        setError('请输入新密码')
        setLoading(false)
        return
      }
      
      console.log("开始重置密码...")
      const { data, error } = await supabase.auth.updateUser({ password })
      
      if (error) {
        console.error("重置密码失败:", error)
        throw error
      }
      
      console.log("密码重置成功:", data)
      setSuccess('密码重置成功，请重新登录')
      
      // 密码重置成功后，需要清除当前会话，让用户重新登录
      setTimeout(async () => {
        console.log("清除会话并重定向到登录页...")
        await supabase.auth.signOut()
        router.push('/explore')
      }, 1500)
    } catch (err: any) {
      console.error("重置密码错误:", err)
      setError(err.message || '重置失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: "#f8f9fa" }}>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="text-gray-700">正在验证重置密码会话...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ backgroundColor: "#f8f9fa" }}>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold mb-4 text-gray-900">重置密码</h1>
          <form onSubmit={handleReset} className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-1">新密码</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="请输入新密码"
                required
              />
            </div>
            {error && <p className="text-blue-500 text-sm">{error}</p>}
            {success && <p className="text-blue-500 text-sm">{success}</p>}
            <button
              type="submit"
              className="w-full py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-900 transition-colors duration-200"
              disabled={loading}
            >
              {loading ? '重置中...' : '重置密码'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}