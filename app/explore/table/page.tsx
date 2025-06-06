"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { useLoading } from '@/app/context/LoadingContext'

// 添加防抖hook
const useDebounce = (callback: Function, delay: number) => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const debouncedCallback = useCallback((...args: any[]) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args)
    }, delay)
  }, [callback, delay])
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  return debouncedCallback
}

// 添加列宽调整的CSS样式
const tableResizeStyles = `
  .resizable-table {
    overflow: auto;
  }
  
  .resize-col {
    position: relative;
    cursor: col-resize;
  }
  
  .resize-handle {
    position: absolute;
    top: 0;
    right: 0;
    width: 5px;
    height: 100%;
    cursor: col-resize;
    background: transparent;
    border-right: 2px solid transparent;
    transition: border-color 0.2s;
  }
  
  .resize-col:hover .resize-handle {
    border-right-color: #3b82f6;
  }
  
  .resize-col.resizing .resize-handle {
    border-right-color: #1d4ed8;
  }

  /* 新按钮样式 */
  .styled-button-wrapper {
    display: inline-block;
  }

  .styled-button {
    position: relative;
    width: 150px;
    height: 40px;
    cursor: pointer;
    display: flex;
    align-items: center;
    border: 1px solid;
    border-radius: 12px;
    transition: all 0.3s;
  }

  .styled-button.add-button {
    border-color: #1d4ed8;
    background-color: #2563eb;
  }

  .styled-button.refresh-button {
    border-color: #34974d;
    background-color: #3aa856;
  }

  .styled-button .button__text {
    transform: translateX(25px);
    font-weight: 600;
    transition: all 0.3s;
  }

  .styled-button.add-button .button__text {
    color: #ffffff;
  }

  .styled-button.refresh-button .button__text {
    color: #ffffff;
  }

  .styled-button .button__icon {
    position: absolute;
    transform: translateX(109px);
    height: 100%;
    width: 39px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 0 11px 11px 0;
    transition: all 0.3s;
  }

  .styled-button.add-button .button__icon {
    background-color: #1d4ed8;
  }

  .styled-button.refresh-button .button__icon {
    background-color: #34974d;
  }

  .styled-button .button__icon svg {
    width: 18px;
    height: 18px;
    stroke: #ffffff;
  }

  .styled-button:hover .button__text {
    color: transparent;
  }

  .styled-button:hover .button__icon {
    width: 148px;
    transform: translateX(0);
    border-radius: 11px;
  }

  .styled-button.add-button:hover {
    background: #1d4ed8;
  }

  .styled-button.refresh-button:hover {
    background: #34974d;
  }

  .styled-button.add-button:active .button__icon {
    background-color: #1e40af;
  }

  .styled-button.refresh-button:active .button__icon {
    background-color: #2e8644;
  }

  .styled-button.add-button:active {
    border-color: #1e40af;
  }

  .styled-button.refresh-button:active {
    border-color: #2e8644;
  }

  .styled-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

// 初始化Supabase客户端
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vpdhzusyvcopvgphuzib.supabase.co"
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwZGh6dXN5dmNvcHZncGh1emliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDc2MjMyMTYsImV4cCI6MjA2MzE5OTIxNn0.3c8nXftBW622lfEeQxriXKNh-kU44LAMU_6nQKrw8Rs"

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// 修改useSupabaseConnection hook
const useSupabaseConnection = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { data, error } = await supabase.from('items').select('count').limit(1)
        if (error) throw error
        setIsConnected(true)
        setConnectionError(null)
      } catch (err: any) {
        console.error('Supabase连接错误:', err)
        setIsConnected(false)
        setConnectionError(err.message)
      }
    }

    checkConnection()

    const channel = supabase.channel('system')
      .on('system', { event: 'connected' }, () => {
        setIsConnected(true)
        setConnectionError(null)
      })
      .on('system', { event: 'disconnected' }, () => {
        setIsConnected(false)
        setConnectionError('数据库连接已断开')
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [])

  return { isConnected, connectionError }
}

// 修改表项接口以支持可选的数值字段
interface TableItem {
  id: string
  category: string
  name: string
  price: number | null  // 改为可空
  lifespan: number | null  // 改为可空
  startDate: string
  endDate: string
  created_at?: string
  user_id?: string
}

interface FixedExpenseItem {
  id: string
  type: string
  name: string
  amount: number | null  // 改为可空
  currency: 'CNY' | 'USD'
  start_date: string
  duration_days: number | null  // 改为可空
  end_date: string
  is_frozen?: boolean
  created_at?: string
  user_id?: string
}

export default function TablePage() {
  const router = useRouter()
  const { isConnected, connectionError } = useSupabaseConnection()
  const { startLoading, stopLoading } = useLoading()
  const [items, setItems] = useState<TableItem[]>([])
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpenseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [currentTable, setCurrentTable] = useState('items')
  const [exchangeRate, setExchangeRate] = useState(7.2)
  const [historyItems, setHistoryItems] = useState<TableItem[][]>([])
  const [historyFixedExpenses, setHistoryFixedExpenses] = useState<FixedExpenseItem[][]>([])
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(-1)

  // 添加本地输入状态以减少刷新
  const [localInputs, setLocalInputs] = useState<{[key: string]: any}>({})

  // 防抖更新函数
  const debouncedUpdateItem = useDebounce(async (id: string, field: keyof TableItem, value: string | number | null) => {
    try {
      // 保存当前状态到历史记录
      if (currentTable === 'items') {
        const newHistory = historyItems.slice(0, currentHistoryIndex + 1)
        newHistory.push([...items])
        setHistoryItems(newHistory)
        setCurrentHistoryIndex(newHistory.length - 1)
      }

      const updatedItem = { ...items.find(item => item.id === id)! }
      
      if (field === 'startDate' || field === 'lifespan') {
        if (field === 'startDate') {
          updatedItem.startDate = value as string
          updatedItem.endDate = calculateEndDate(value as string, updatedItem.lifespan || 0)
        } else if (field === 'lifespan') {
          const lifespanValue = value as number | null
          updatedItem.lifespan = lifespanValue
          if (lifespanValue !== null) {
            updatedItem.endDate = calculateEndDate(updatedItem.startDate, lifespanValue)
          }
        }
      } else {
        updatedItem[field] = value as any
      }

      // 只更新数据库，不重新获取数据
      const { error } = await supabase
        .from('items')
        .update(updatedItem)
        .eq('id', id)

      if (error) throw error

      // 只更新本地状态，不刷新页面
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === id ? updatedItem : item
        )
      )
      
      // 清除本地输入状态
      setLocalInputs(prev => {
        const newState = { ...prev }
        delete newState[`${id}_${field}`]
        return newState
      })
    } catch (err: any) {
      setError(`更新失败: ${err?.message || '未知错误'}`)
    }
  }, 500)

  const debouncedUpdateFixedExpense = useDebounce(async (id: string, field: keyof FixedExpenseItem, value: string | number | boolean | null) => {
    try {
      if (currentTable === 'fixed_expenses') {
        const newHistory = historyFixedExpenses.slice(0, currentHistoryIndex + 1)
        newHistory.push([...fixedExpenses])
        setHistoryFixedExpenses(newHistory)
        setCurrentHistoryIndex(newHistory.length - 1)
      }

      const itemToUpdate = fixedExpenses.find(item => item.id === id)
      if (!itemToUpdate) return

      const updatedItem = {
        ...itemToUpdate,
        [field]: field === 'name' ? (value || '') : value
      }

      if (field === 'start_date' || field === 'duration_days') {
        const startDate = new Date(field === 'start_date' ? value as string : itemToUpdate.start_date)
        const durationDays = field === 'duration_days' ? (value as number) || 0 : itemToUpdate.duration_days || 0
        startDate.setDate(startDate.getDate() + durationDays)
        updatedItem.end_date = startDate.toISOString().split('T')[0]
      }

      // 只更新数据库，不重新获取数据
      const { error } = await supabase
        .from('fixed_expenses')
        .update(updatedItem)
        .eq('id', id)

      if (error) throw error

      // 只更新本地状态，不刷新页面
      setFixedExpenses(prevItems => 
        prevItems.map(item => item.id === id ? updatedItem : item)
      )
      
      // 清除本地输入状态
      setLocalInputs(prev => {
        const newState = { ...prev }
        delete newState[`${id}_${field}`]
        return newState
      })
    } catch (err: any) {
      setError(`更新失败: ${err?.message || '未知错误'}`)
    }
  }, 500)

  // 处理输入值变化
  const handleInputChange = (id: string, field: string, value: string | boolean, isItem: boolean = true) => {
    const key = `${id}_${field}`
    setLocalInputs(prev => ({ ...prev, [key]: value }))
    
    // 自动判断字段所属的表
    const fixedExpenseOnlyFields = ['type', 'amount', 'currency', 'start_date', 'duration_days', 'end_date', 'is_frozen']
    const itemOnlyFields = ['category', 'name', 'price', 'lifespan', 'startDate', 'endDate']
    
    if (fixedExpenseOnlyFields.includes(field)) {
      isItem = false
    } else if (itemOnlyFields.includes(field)) {
      isItem = true
    }
    
    // 解析数值
    let parsedValue: any = value
    if (field === 'price' || field === 'amount') {
      if (typeof value === 'string') {
        parsedValue = value === '' ? null : parseFloat(value)
        if (isNaN(parsedValue)) parsedValue = null
      }
    } else if (field === 'lifespan' || field === 'duration_days') {
      if (typeof value === 'string') {
        parsedValue = value === '' ? null : parseFloat(value)  // 支持小数
        if (isNaN(parsedValue)) parsedValue = null
      }
    } else {
      parsedValue = value
    }
    
    if (isItem) {
      debouncedUpdateItem(id, field as keyof TableItem, parsedValue)
    } else {
      debouncedUpdateFixedExpense(id, field as keyof FixedExpenseItem, parsedValue)
    }
  }

  // 获取显示值的辅助函数
  const getDisplayValue = (id: string, field: string, originalValue: any) => {
    const key = `${id}_${field}`
    if (localInputs.hasOwnProperty(key)) {
      return localInputs[key]
    }
    return originalValue === null ? '' : originalValue
  }

  // 表格切换时重置历史记录索引
  useEffect(() => {
    if (currentTable === 'items') {
      setCurrentHistoryIndex(historyItems.length > 0 ? historyItems.length - 1 : -1)
    } else if (currentTable === 'fixed_expenses') {
      setCurrentHistoryIndex(historyFixedExpenses.length > 0 ? historyFixedExpenses.length - 1 : -1)
    }
  }, [currentTable, historyItems.length, historyFixedExpenses.length])

  // 初始加载数据
  useEffect(() => {
    const loadInitialData = async () => {
      if (user) {
        // 表格切换时不显示全局加载动画，只刷新数据
        if (currentTable === 'items') {
          await fetchItems()
        } else if (currentTable === 'fixed_expenses') {
          await fetchFixedExpenses()
        }
      }
    }
    loadInitialData()
  }, [user, currentTable])

  // 检查用户登录状态
  useEffect(() => {
    const checkUser = async () => {
      try {
        startLoading() // 只在初始登录检查时显示加载动画
        
        const urlParams = new URLSearchParams(window.location.search)
        const forceLogout = urlParams.get('logout')
        
        if (forceLogout) {
          await supabase.auth.signOut()
          stopLoading()
          router.push('/explore')
          return
        }
        
        const { data, error } = await supabase.auth.getUser()
        
        if (error) {
          setError('获取用户信息失败')
          setLoading(false)
          stopLoading()
          return
        }
        
        if (!data?.user) {
          setLoading(false)
          setError('')
          stopLoading()
          router.push('/explore')
          return
        }
        
        setUser(data.user)
        stopLoading() // 用户验证完成后停止加载动画
      } catch (err) {
        setError('检查用户状态出错')
        setLoading(false)
        stopLoading()
      }
    }
    
    checkUser()
  }, [router, startLoading, stopLoading]) // 移除currentTable依赖

  // 加载年固定支出数据
  const fetchFixedExpenses = async () => {
    try {
      if (!user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('fixed_expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setFixedExpenses(data || [])
      // 初始化历史记录
      if (data && data.length > 0 && historyFixedExpenses.length === 0) {
        setHistoryFixedExpenses([data])
        if (currentTable === 'fixed_expenses') {
          setCurrentHistoryIndex(0)
        }
      }
    } catch (err: any) {
      setError(`加载数据失败: ${err?.message || '未知错误'}`)
    } finally {
      setLoading(false)
    }
  }

  // 保存年固定支出数据
  const saveFixedExpense = async (item: FixedExpenseItem) => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }

      const saveData = { 
        ...item,
        user_id: user.id
      }
      
      const { error } = await supabase
        .from('fixed_expenses')
        .upsert(saveData)

      if (error) throw error
    } catch (err: any) {
      setError(`保存数据失败: ${err?.message || '未知错误'}`)
    }
  }

  // 删除年固定支出数据
  const deleteFixedExpense = async (id: string) => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }
      
      const { error } = await supabase
        .from('fixed_expenses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setFixedExpenses(prevItems => prevItems.filter(item => item.id !== id))
    } catch (err: any) {
      setError(`删除数据失败: ${err?.message || '未知错误'}`)
    }
  }

  // 计算结束日期
  const calculateEndDate = (startDate: string, lifespan: number) => {
    const date = new Date(startDate)
    date.setDate(date.getDate() + lifespan)
    return date.toISOString().split('T')[0]
  }

  // 加载数据
  const fetchItems = async () => {
    try {
      if (!user) {
        setLoading(false)
        return
      }
      
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setItems(data || [])
      // 初始化历史记录
      if (data && data.length > 0 && historyItems.length === 0) {
        setHistoryItems([data])
        if (currentTable === 'items') {
          setCurrentHistoryIndex(0)
        }
      }
    } catch (err: any) {
      setError(`加载数据失败: ${err?.message || '未知错误'}`)
    } finally {
      setLoading(false)
    }
  }

  // 自动保存
  const saveItem = async (item: TableItem) => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }
      
      const saveData = { 
        ...item,
        user_id: user.id
      }
      
      const { error } = await supabase
          .from('items')
          .upsert(saveData)

      if (error) throw error
    } catch (err: any) {
      setError(`保存数据失败: ${err?.message || '未知错误'}`)
    }
  }

  // 删除项目
  const deleteItem = async (id: string) => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }
      
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) throw error

      setItems(prevItems => prevItems.filter(item => item.id !== id))
    } catch (err: any) {
      setError(`删除数据失败: ${err?.message || '未知错误'}`)
    }
  }

  // 计算年消费
  const calculateAnnualAmount = (item: FixedExpenseItem) => {
    const amount = item.amount || 0
    const durationDays = item.duration_days || 0
    const annualFrequency = durationDays > 0 ? 365 / durationDays : 0
    const annualAmount = amount * annualFrequency
    return item.currency === 'USD' ? annualAmount * exchangeRate : annualAmount
  }

  // 计算总价 - 处理null值
  const calculateTotalAmount = useCallback(() => {
    if (currentTable === 'items') {
      return items.reduce((sum, item) => sum + (item.price || 0), 0)
    } else {
      return fixedExpenses.reduce((sum, item) => {
        if (item.is_frozen) return sum
        const annualAmount = calculateAnnualAmount(item)
        return sum + annualAmount
      }, 0)
    }
  }, [items, fixedExpenses, currentTable, exchangeRate])

  // 添加列宽拖动功能
  useEffect(() => {
    let isResizing = false
    let currentColumn: HTMLElement | null = null
    let startX = 0
    let startWidth = 0

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('resize-handle')) {
        isResizing = true
        currentColumn = target.closest('.resize-col') as HTMLElement
        if (currentColumn) {
          startX = e.clientX
          startWidth = currentColumn.offsetWidth
          currentColumn.classList.add('resizing')
          document.body.style.cursor = 'col-resize'
          e.preventDefault()
        }
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing && currentColumn) {
        const diff = e.clientX - startX
        const newWidth = Math.max(50, startWidth + diff) // 最小宽度50px
        currentColumn.style.width = `${newWidth}px`
      }
    }

    const handleMouseUp = () => {
      if (isResizing && currentColumn) {
        currentColumn.classList.remove('resizing')
        document.body.style.cursor = 'default'
        isResizing = false
        currentColumn = null
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  // 修复撤回/恢复逻辑，支持所有表格
  const handleUndo = async () => {
    if (currentHistoryIndex > 0) {
      const newIndex = currentHistoryIndex - 1
      setCurrentHistoryIndex(newIndex)
      
      if (currentTable === 'items') {
        const historyData = historyItems[newIndex]
        setItems(historyData)
        // 同步到数据库
        for (const item of historyData) {
          await supabase.from('items').upsert(item)
        }
      } else if (currentTable === 'fixed_expenses') {
        const historyData = historyFixedExpenses[newIndex]
        setFixedExpenses(historyData)
        // 同步到数据库
        for (const item of historyData) {
          await supabase.from('fixed_expenses').upsert(item)
        }
      }
    }
  }

  // 恢复操作，支持所有表格
  const handleRedo = async () => {
    const maxLength = currentTable === 'items' ? historyItems.length : historyFixedExpenses.length
    
    if (currentHistoryIndex < maxLength - 1) {
      const newIndex = currentHistoryIndex + 1
      setCurrentHistoryIndex(newIndex)
      
      if (currentTable === 'items') {
        const historyData = historyItems[newIndex]
        setItems(historyData)
        // 同步到数据库
        for (const item of historyData) {
          await supabase.from('items').upsert(item)
        }
      } else if (currentTable === 'fixed_expenses') {
        const historyData = historyFixedExpenses[newIndex]
        setFixedExpenses(historyData)
        // 同步到数据库
        for (const item of historyData) {
          await supabase.from('fixed_expenses').upsert(item)
        }
      }
    }
  }

  // 获取当前表格的历史状态
  const getCurrentHistoryLength = () => {
    return currentTable === 'items' ? historyItems.length : historyFixedExpenses.length
  }

  const getCurrentHistoryIndex = () => {
    if (currentTable === 'items') {
      return historyItems.length > 0 ? currentHistoryIndex : -1
    } else {
      return historyFixedExpenses.length > 0 ? currentHistoryIndex : -1
    }
  }

  // 修改新项目添加以设置null值
  const addNewItem = async () => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }

      const today = new Date().toISOString().split('T')[0]

      const newItem = {
        category: '',
        name: '',
        price: null,  // 改为null
        lifespan: null,  // 改为null
        startDate: today,
        endDate: today,
        created_at: new Date().toISOString(),
        user_id: user.id
      }
      
      const { data, error } = await supabase
        .from('items')
        .insert(newItem)
        .select()
          
      if (error) throw error
      
      if (data && data.length > 0) {
        setItems(prevItems => [...prevItems, data[0]])
      }
    } catch (err: any) {
      setError(`添加新项失败: ${err?.message || '未知错误'}`)
    }
  }

  const addNewFixedExpense = async () => {
    try {
      if (!user) {
        router.push('/explore')
        return
      }

      const today = new Date().toISOString().split('T')[0]
      
      const newItem = {
        type: '',
        name: '',
        amount: null,  // 改为null
        currency: 'CNY' as const,
        start_date: today,
        duration_days: null,  // 改为null
        end_date: today,
        is_frozen: false,
        created_at: new Date().toISOString(),
        user_id: user.id
      }
      
      const { data, error } = await supabase
        .from('fixed_expenses')
        .insert(newItem)
        .select()

      if (error) throw error

      if (data && data.length > 0) {
        setFixedExpenses(prevItems => [...prevItems, data[0]])
      }
    } catch (err: any) {
      setError(`添加新项失败: ${err?.message || '未知错误'}`)
    }
  }

  // 登出
  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/explore')
    } catch (err) {
      setError('登出失败')
    }
  }

  // 手动刷新数据
  const refreshData = async () => {
    if (!user) return
    
    setRefreshing(true)
    try {
      if (currentTable === 'items') {
        await fetchItems()
      } else if (currentTable === 'fixed_expenses') {
        await fetchFixedExpenses()
      }
    } catch (err) {
      console.error("刷新数据失败:", err)
    } finally {
      setRefreshing(false)
    }
  }

  // 删除"加载中..."文本，使用全局加载动画
  if (!isConnected && connectionError) {
    return <div className="min-h-screen flex items-center justify-center text-red-500">连接错误: {connectionError}</div>
  }

  if (error && user) return <div className="min-h-screen flex items-center justify-center text-blue-500">{error}</div>

  // 假设这些是可能存在的不同表格
  const tables = [
    { id: 'items', name: '易耗物品表' },
    { id: 'fixed_expenses', name: '年固定支出表' }
  ]

  return (
    <div className="fixed inset-0 bg-[#f5f8fa] flex overflow-hidden">
      {/* 添加内联样式 */}
      <style dangerouslySetInnerHTML={{ __html: tableResizeStyles }} />
      
        {/* 左侧菜单 */}
      <div className="w-64 bg-[#f8f9fa] border-r border-gray-200 flex flex-col overflow-y-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">数据管理</h1>
            <p className="text-sm text-gray-500">管理您的各类数据表格</p>
          </div>
          
          {/* 表格列表 */}
          <div className="space-y-2">
            {tables.map(table => (
              <div 
                key={table.id} 
                onClick={() => setCurrentTable(table.id)}
                className={`px-4 py-3 rounded-lg flex items-center cursor-pointer transition-colors duration-200 ${
                  table.id === currentTable 
                    ? 'bg-[#2563eb] text-white' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <span className="text-sm">{table.name}</span>
              </div>
            ))}
          </div>
          </div>
          
          {/* 用户信息及登出 */}
        <div className="mt-auto p-6">
            <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center gap-1.5 mb-1.5">
              <svg className="w-3 h-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-xs text-blue-500">
                {isConnected ? '数据隔离中' : '数据未隔离'}
              </span>
            </div>
            <button
              onClick={() => router.push('/')}
              className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-300 text-sm mb-2"
            >
              返回主页
            </button>
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-300 text-sm"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
        
        {/* 右侧内容 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 固定在顶部的标题栏 */}
        <div className="bg-[#f5f8fa] p-8 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-800">
                {currentTable === 'items' ? '易耗物品表' : '年固定支出表'}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleUndo}
                  disabled={getCurrentHistoryIndex() <= 0}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <img src="/undo.png" alt="撤回" className="w-5 h-5" />
                </button>
                <button
                  onClick={handleRedo}
                  disabled={getCurrentHistoryIndex() >= getCurrentHistoryLength() - 1}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <img src="/redo.png" alt="恢复" className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="styled-button-wrapper">
                <button
                  onClick={refreshData}
                  disabled={refreshing}
                  className="styled-button refresh-button"
                >
                  <span className="button__text">{refreshing ? '刷新中...' : '刷新数据'}</span>
                  <span className="button__icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={24} viewBox="0 0 24 24" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" stroke="currentColor" height={24} fill="none">
                      <path d="M23 4v6h-6" />
                      <path d="M20.49 15a9 9 0 11-2.12-9.36l2.63 2.63" />
                    </svg>
                  </span>
                </button>
              </div>
              <div className="styled-button-wrapper">
                <button
                  onClick={currentTable === 'items' ? addNewItem : addNewFixedExpense}
                  className="styled-button add-button"
                >
                  <span className="button__text">添加新项</span>
                  <span className="button__icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={24} viewBox="0 0 24 24" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" stroke="currentColor" height={24} fill="none">
                      <line y2={19} y1={5} x2={12} x1={12} />
                      <line y2={12} y1={12} x2={19} x1={5} />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
            </div>
          </div>
          
        {/* 可滚动的表格内容区域 */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {currentTable === 'items' ? (
            <div className="resizable-table">
              <table className="w-full table-fixed">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                      类别
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-40">
                      名称
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-24">
                      价格
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-24">
                      寿命(天)
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                      开始日期
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                      结束日期
                      <div className="resize-handle"></div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={getDisplayValue(item.id, 'category', item.category)}
                          onChange={(e) => handleInputChange(item.id, 'category', e.target.value)}
                          className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={getDisplayValue(item.id, 'name', item.name)}
                          onChange={(e) => handleInputChange(item.id, 'name', e.target.value)}
                          className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          value={getDisplayValue(item.id, 'price', item.price)}
                          onChange={(e) => handleInputChange(item.id, 'price', e.target.value)}
                          step="0.01"
                          min="0"
                          placeholder="输入价格"
                          className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          value={getDisplayValue(item.id, 'lifespan', item.lifespan)}
                          onChange={(e) => handleInputChange(item.id, 'lifespan', e.target.value)}
                          step="0.1"
                          min="0"
                          placeholder="输入天数"
                          className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="date"
                          value={getDisplayValue(item.id, 'startDate', item.startDate)}
                          onChange={(e) => handleInputChange(item.id, 'startDate', e.target.value)}
                          className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                        />
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {item.endDate}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="px-3 py-1 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-300"
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-gray-700">
                        暂无数据，点击"添加新项"开始使用
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            ) : (
              <div className="resizable-table">
                <table className="w-full table-fixed">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-20">
                        冻结
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                        类型
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-40">
                        名称
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-24">
                        金额
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-20">
                        货币
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                        年消费
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                        开始日期
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-24">
                        持续(天)
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider resize-col w-32">
                        结束日期
                        <div className="resize-handle"></div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">操作</th>
                    </tr>
                    <tr className="bg-gray-100">
                      <td colSpan={10} className="px-6 py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-gray-700">总价(人民币):</span>
                            <span className="text-lg font-bold text-gray-900">¥{calculateTotalAmount().toFixed(2)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">美元汇率:</span>
                            <input
                              type="number"
                              value={exchangeRate}
                              onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 7.2)}
                              step="0.01"
                              min="0"
                              className="w-20 bg-white text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {fixedExpenses.map(item => (
                      <tr key={item.id} className={`hover:bg-gray-50 ${item.is_frozen ? 'bg-gray-100 opacity-60' : ''}`}>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleInputChange(item.id, 'is_frozen', !item.is_frozen, false)}
                            className={`p-2 rounded-lg transition-colors duration-300 ${
                              item.is_frozen 
                                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title={item.is_frozen ? '点击取消冻结' : '点击冻结'}
                          >
                            {item.is_frozen ? '🧊' : '❄️'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={getDisplayValue(item.id, 'type', item.type)}
                            onChange={(e) => handleInputChange(item.id, 'type', e.target.value, false)}
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={getDisplayValue(item.id, 'name', item.name)}
                            onChange={(e) => handleInputChange(item.id, 'name', e.target.value, false)}
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={getDisplayValue(item.id, 'amount', item.amount)}
                            onChange={(e) => handleInputChange(item.id, 'amount', e.target.value, false)}
                            step="0.01"
                            min="0"
                            placeholder="输入金额"
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={getDisplayValue(item.id, 'currency', item.currency)}
                            onChange={(e) => handleInputChange(item.id, 'currency', e.target.value as 'CNY' | 'USD', false)}
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          >
                            <option value="CNY">人民币</option>
                            <option value="USD">美元</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-gray-700 font-medium">
                          ¥{calculateAnnualAmount(item).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="date"
                            value={getDisplayValue(item.id, 'start_date', item.start_date)}
                            onChange={(e) => handleInputChange(item.id, 'start_date', e.target.value, false)}
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            value={getDisplayValue(item.id, 'duration_days', item.duration_days)}
                            onChange={(e) => handleInputChange(item.id, 'duration_days', e.target.value, false)}
                            step="0.1"
                            min="0"
                            placeholder="输入天数"
                            className="w-full bg-gray-100 text-gray-700 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#2563eb] rounded px-2 py-1"
                            disabled={item.is_frozen}
                          />
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          {item.end_date}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => deleteFixedExpense(item.id)}
                            className="px-3 py-1 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-300 disabled:opacity-50"
                            disabled={item.is_frozen}
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))}
                    {fixedExpenses.length === 0 && (
                      <tr>
                        <td colSpan={10} className="px-6 py-8 text-center text-gray-700">
                          暂无数据，点击"添加新项"开始使用
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 