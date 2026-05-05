"use client"

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { Dialog } from '@headlessui/react'
import CardFlip from '@/app/components/CardFlip'
import '../components/CardFlipEffect.css'

// 初始化Supabase客户端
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

// 获取当前环境的回调URL
const getCallbackUrl = () => {
  if (typeof window === 'undefined') return ''
  const protocol = window.location.protocol
  const host = window.location.host
  return `${protocol}//${host}/auth/callback`
}

export default function ExplorePageClient() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [showResetDialog, setShowResetDialog] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState('')
  const [resetSuccess, setResetSuccess] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  // 确保组件完全挂载
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true)
    }, 200) // 增加延迟，确保全局状态稳定
    
    return () => clearTimeout(timer)
  }, [])

  // 监听路径变化，确保从其他页面导航过来时重新稳定
  useEffect(() => {
    setMounted(false)
    const timer = setTimeout(() => {
      setMounted(true)
    }, 200)
    
    return () => clearTimeout(timer)
  }, [pathname])

  // 检查URL参数和用户状态
  useEffect(() => {
    if (!mounted) return
    
    // 禁用页面滚动并设置背景色
    document.body.style.overflow = 'hidden'
    document.body.style.height = '100vh'
    document.body.style.margin = '0'
    document.body.style.padding = '0'
    document.body.style.background = 'black'
    document.documentElement.style.overflow = 'hidden'
    document.documentElement.style.height = '100vh'
    document.documentElement.style.margin = '0'
    document.documentElement.style.padding = '0'
    document.documentElement.style.background = 'black'
    
    const checkParams = async () => {
      try {
        // 检查是否有特殊标记来阻止自动跳转（调试用）
        const noRedirect = searchParams.get('noRedirect');
        if (noRedirect) {
          console.log("检测到noRedirect参数，禁用自动跳转");
          setIsLoading(false);
          return;
        }
        
        // 先检查用户是否已登录，如果已登录则立即跳转
        console.log("正在检查用户登录状态...");
        const { data, error: userError } = await supabase.auth.getUser()
        console.log("当前用户状态:", data?.user ? "已登录" : "未登录", data?.user)
        
        if (userError) {
          console.error("获取用户信息失败:", userError)
        }
        
        if (data?.user) {
          // 如果用户已登录，直接跳转到数据库表格页面
          console.log("发现已登录用户，用户ID:", data.user.id);
          console.log("用户已登录，直接跳转到数据库表格页面");
          
          // 延迟跳转，确保页面状态稳定
          setTimeout(() => {
            router.replace('/explore/table');
          }, 500);
          return; // 提前返回，不继续执行后续逻辑
        } else {
          console.log("用户未登录，显示登录界面");
        }
        
        // 只有在用户未登录的情况下，才处理URL参数
        const error = searchParams.get('error')
        const message = searchParams.get('message')
        
        if (error) {
          console.log("接收到URL错误参数:", error);
          setError(error)
        }
        if (message) {
          console.log("接收到URL消息参数:", message);
          setMessage(message)
        }
      } catch (err) {
        console.error('Error checking auth state:', err)
      } finally {
        setIsLoading(false)
        
        // 发出页面准备完成事件（LoadingContext会停止加载动画）
        setTimeout(() => {
          const pageReadyEvent = new Event('page-component-ready');
          window.dispatchEvent(pageReadyEvent);
          console.log('ExplorePageClient: 发出页面准备完成事件');
        }, 100);
      }
    }

    checkParams()
    
    // 清理函数：恢复滚动
    return () => {
      document.body.style.overflow = 'unset'
      document.body.style.height = 'auto'
      document.body.style.background = ''
      document.documentElement.style.overflow = 'unset'
      document.documentElement.style.height = 'auto'
      document.documentElement.style.background = ''
    }
  }, [searchParams, router, mounted])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      if (isLogin) {
        // 登录
        console.log("开始登录流程，邮箱:", email)
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (error) {
          console.error("登录失败:", error)
          throw error
        }
        
        console.log("登录成功:", data)
        console.log("用户信息:", data.user)
        console.log("会话信息:", data.session)
        
        // 确保会话被保存
        if (typeof window !== 'undefined') {
          localStorage.setItem("supabase-auth-token", JSON.stringify([data.session?.access_token, data.session?.refresh_token]))
          // 保存密码以便下次自动填充
          localStorage.setItem('saved_password', password)
        }
        
        // 添加小延迟确保会话保存完成
        setTimeout(() => {
          console.log("延迟后跳转到表格页面")
          router.replace('/explore/table')
        }, 500)
      } else {
        // 注册
        console.log('开始注册流程...')
        const callbackUrl = getCallbackUrl()
        console.log('Callback URL:', callbackUrl)
        
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callbackUrl,
            data: {
              email: email,
            }
          }
        })
        
        if (error) {
          console.error('注册错误:', error)
          throw error
        }
        
        console.log('注册响应:', data)
        
        if (data?.user?.identities?.length === 0) {
          setError('该邮箱已被注册')
          return
        }
        
        setMessage('注册成功,请检查邮箱验证(包括垃圾邮件文件夹)')
      }
    } catch (err: any) {
      console.error('操作错误:', err)
      // 针对密码错误显示简化的错误消息
      if (isLogin && err.message && (
        err.message.includes('Invalid login credentials') || 
        err.message.includes('password') || 
        err.message.includes('密码'))) {
        setError('密码错误')
      } else {
        setError(err.message || '操作失败，请重试')
      }
    }
  }

  const handleResetPassword = async () => {
    setResetError('')
    setResetSuccess('')
    setResetLoading(true)
    try {
      if (!resetEmail) {
        setResetError('请输入邮箱')
        setResetLoading(false)
        return
      }
      
      console.log('开始发送重置密码邮件...')
      
      // 使用callback处理，但添加type参数标识为密码重置
      const callbackUrl = `${window.location.protocol}//${window.location.host}/auth/callback?type=recovery`
      console.log('Reset password callback URL:', callbackUrl)
      
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, { 
        redirectTo: callbackUrl 
      })
      
      if (error) throw error
      
      setResetSuccess('重置邮件已发送，请查收邮箱（包括垃圾邮件文件夹）')
      console.log('重置密码邮件发送成功')
    } catch (err: any) {
      console.error('发送重置密码邮件失败:', err)
      setResetError(err.message || '发送失败，请重试')
    } finally {
      setResetLoading(false)
    }
  }

  // 处理卡片点击事件
  const handleCardClick = () => {
    // 卡片点击后，切换登录/注册状态
    setIsLogin(!isLogin);
    setError('');
    setMessage('');
  };

  // 尝试直接获取当前会话
  useEffect(() => {
    const getSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (data?.session) {
          console.log("当前有活跃会话:", data.session)
        } else if (error) {
          console.error("获取会话错误:", error)
          // 处理认证错误 - 不重定向,仅在控制台记录
        } else {
          console.log("没有活跃会话")
        }
      } catch (err) {
        console.warn("认证检查过程中出现异常:", err)
        // 不重定向,仅记录错误
      }
    }
    
    getSession()
  }, [])

  if (isLoading || !mounted) {
    return (
      <div className="fixed inset-0 overflow-hidden bg-black flex items-center justify-center">
        <div className="w-16 h-16 md:w-24 md:h-24">
          <img
            src="/%E7%99%BD%E5%BA%95%E8%93%9D%E5%9D%97%E6%A0%87%E5%BF%97.png"
            alt="Hinaw + Partners"
            className="w-full h-full object-contain animate-pulse"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4">
        <div className="bg-[#e6eef5]/90 backdrop-blur-md rounded-2xl shadow-lg flex overflow-hidden">
          {/* 左侧表单 */}
          <div className="w-full md:w-1/2 p-10 flex flex-col justify-center bg-[#e6eef5]">
                          <h1 className="text-3xl font-bold mb-2 text-black">Hinaw + Partners</h1>
              <h2 className="text-xl text-gray-700 mb-8">{isLogin ? '欢迎回来' : '注册新账户'}</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-black mb-1">邮箱</label>
                                  <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
              <div>
                <label className="block text-black mb-1">密码</label>
                                  <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="请输入密码"
                  required
                />
              </div>
              <div className="flex justify-between items-center">
                <button
                  type="submit"
                  className="w-full py-3 bg-black text-white border border-black rounded-lg font-semibold hover:bg-gray-900 transition-all duration-200 active:transform active:scale-95 active:bg-gray-800 hover:shadow-lg"
                >
                  {isLogin ? '登录' : '注册'}
                </button>
              </div>
              <div className="flex justify-between items-center mt-2">
                <a href="#" className="text-sm text-black hover:underline" onClick={e => {e.preventDefault(); setShowResetDialog(true); setResetEmail(email); setResetError(''); setResetSuccess('')}}>忘记密码？</a>
                <span className="text-sm text-gray-700">
                  {isLogin ? '没有账号？' : '已有账号？'}
                  <span 
                    className="text-black ml-1 cursor-pointer hover:underline"
                    onClick={handleCardClick}
                  >
                    {isLogin ? '点击注册' : '点击登录'}
                  </span>
                </span>
              </div>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
              {message && <p className="text-green-500 text-sm mt-2">{message}</p>}
            </form>
                          <div className="flex items-center my-6">
              <div className="flex-grow h-px bg-gray-700" />
              <span className="mx-4 text-gray-700">或使用以下方式继续</span>
              <div className="flex-grow h-px bg-gray-700" />
            </div>
          </div>
          
          {/* 右侧图片 */}
          <div className="hidden md:flex w-1/2 relative flex-shrink-0">
            <div className="w-full h-full overflow-hidden">
              <img 
                src="/LED像素特写.png" 
                alt="LED像素特写" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {showResetDialog && (
          <Dialog open={showResetDialog} onClose={() => setShowResetDialog(false)} className="fixed z-50 inset-0">
            <div className="flex items-center justify-center h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-30" />
              <div className="relative rounded-xl shadow-xl w-full max-w-sm mx-auto p-6 z-10" style={{ backgroundColor: '#e6eef5', opacity: 1, border: '1px solid #ccc' }}>
                <Dialog.Title className="text-lg font-bold mb-2 text-black">重置密码</Dialog.Title>
                <p className="mb-4 text-gray-700">请输入绑定的邮箱地址，我们会发送重置密码邮件。</p>
                <input type="email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded mb-2" placeholder="邮箱" />
                {resetError && <p className="text-red-500 text-sm mb-2">{resetError}</p>}
                {resetSuccess && <p className="text-green-500 text-sm mb-2">{resetSuccess}</p>}
                <div className="flex gap-2 mt-2">
                  <button className="flex-1 py-2 bg-black text-white border border-black rounded hover:bg-gray-900 transition-all duration-200 hover:shadow-lg" onClick={handleResetPassword} disabled={resetLoading}>{resetLoading ? '发送中...' : '发送邮件'}</button>
                  <button className="flex-1 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400" onClick={() => setShowResetDialog(false)}>取消</button>
                </div>
              </div>
            </div>
          </Dialog>
        )}
      </div>
    </div>
  )
}
