"use client";

import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import CardFlip from './CardFlip';

// 初始化Supabase客户端
const supabaseUrl = "https://vpdhzusyvcopvgphuzib.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs";
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// 获取当前环境的回调URL
const getCallbackUrl = () => {
  if (typeof window === 'undefined') return '';
  const protocol = window.location.protocol;
  const host = window.location.host;
  return `${protocol}//${host}/auth/callback`;
};

interface AuthCardProps {
  onComplete?: () => void;
}

const AuthCard: React.FC<AuthCardProps> = ({ onComplete }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (isLogin) {
        // 登录
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) {
          throw error;
        }
        
        // 确保会话被保存
        if (typeof window !== 'undefined') {
          localStorage.setItem("supabase-auth-token", JSON.stringify([data.session?.access_token, data.session?.refresh_token]));
          localStorage.setItem('saved_password', password);
        }
        
        // 添加小延迟确保会话保存完成
        setTimeout(() => {
          if (onComplete) onComplete();
          window.location.href = '/explore/table';
        }, 500);
      } else {
        // 注册
        const callbackUrl = getCallbackUrl();
        
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callbackUrl,
            data: {
              email: email,
            }
          }
        });
        
        if (error) {
          throw error;
        }
        
        if (data?.user?.identities?.length === 0) {
          setError('该邮箱已被注册');
          return;
        }
        
        setMessage('注册成功,请检查邮箱验证(包括垃圾邮件文件夹)');
      }
    } catch (err: any) {
      // 针对密码错误显示简化的错误消息
      if (isLogin && err.message && (
        err.message.includes('Invalid login credentials') || 
        err.message.includes('password') || 
        err.message.includes('密码'))) {
        setError('密码错误');
      } else {
        setError(err.message || '操作失败，请重试');
      }
    }
  };

  const handleCardClick = () => {
    setIsLogin(!isLogin);
    setError('');
    setMessage('');
  };

  return (
    <div className="fixed inset-0 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl px-4">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg flex">
          {/* 左侧表单 */}
          <div className="w-full md:w-1/2 p-10 flex flex-col justify-center">
            <h1 className="text-3xl font-bold mb-2 text-gray-900">Hinaw + Partners</h1>
            <h2 className="text-xl text-gray-600 mb-8">{isLogin ? '欢迎回来' : '注册新账户'}</h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-gray-700 mb-1">邮箱</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="请输入邮箱"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1">密码</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="请输入密码"
                  required
                />
              </div>
              <div className="flex justify-between items-center">
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 active:transform active:scale-95 active:bg-blue-800 hover:shadow-lg"
                >
                  {isLogin ? '登录' : '注册'}
                </button>
              </div>
              <div className="flex justify-between items-center mt-2">
                <a href="#" className="text-sm text-blue-500 hover:underline">忘记密码？</a>
                <span className="text-sm text-gray-500">
                  {isLogin ? '没有账号？' : '已有账号？'}
                  <span className="text-blue-500 ml-1">点击右侧卡片切换</span>
                </span>
              </div>
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
              {message && <p className="text-green-500 text-sm mt-2">{message}</p>}
            </form>
            <div className="flex items-center my-6">
              <div className="flex-grow h-px bg-gray-200" />
              <span className="mx-4 text-gray-400">或使用以下方式继续</span>
              <div className="flex-grow h-px bg-gray-200" />
            </div>
          </div>
          
          {/* 右侧卡片翻转组件 */}
          <div className="hidden md:flex w-1/2 relative flex-shrink-0 flex-grow-0">
            <CardFlip 
              frontTitle="点击切换"
              frontContent={isLogin ? "注册新账户" : "登录已有账户"}
              backTitle="Hinaw + Partners"
              backContent={isLogin ? "创建一个新账户，开始使用我们的服务" : "使用您的账户登录，继续您的旅程"}
              onCardClick={handleCardClick}
              resetOnClick={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthCard; 