"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLoading } from "@/app/context/LoadingContext"
import styled from 'styled-components'
import gsap from "gsap"

// 基准设计尺寸
const BASE_WIDTH = 1920; // 设计稿的宽度是1920px
const SCALE_BOOST = 1.1; // 额外增加10%的大小

const formSchema = z.object({
  name: z.string().min(2, { message: "姓名至少应有两个字符" }),
  email: z.string().email({ message: "请输入有效的邮箱地址" }),
  phoneNumber: z.string().min(10, { message: "请输入有效的手机号码" }),
  budget: z.string().min(1, { message: "请输入您的预算" }),
  message: z.string().min(10, { message: "内容至少应有10个字符" }),
})

// 创建一个固定尺寸的容器组件
const FixedSizeContainer = styled.div`
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #e6eef5;
  cursor: default !important;
  
  /* 添加全局样式覆盖默认的聚焦样式 */
  input, textarea, select, button {
    &:focus {
      outline: none !important;
      box-shadow: none !important;
      border-color: rgba(0, 0, 0, 0.2) !important;
    }
    &:focus-visible {
      outline: none !important;
      box-shadow: none !important;
      border-color: rgba(0, 0, 0, 0.2) !important;
    }
  }
`;

// 创建一个缩放容器
const ScaleContainer = styled.div<{ scale: number }>`
  transform: scale(${props => props.scale});
  transform-origin: center center;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  transition: transform 0.2s ease-out;
  display: flex;
  flex-direction: row;
  padding: 0 2rem;
  
  @media (max-width: 1024px) {
    flex-direction: column;
    padding: 2rem;
  }
`;

const LeftSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: 4rem;
  
  @media (max-width: 1024px) {
    padding-right: 0;
    padding-bottom: 2rem;
    text-align: center;
  }
`;

const RightSection = styled.div`
  flex: 1;
  max-width: 600px;
  
  @media (max-width: 1024px) {
    max-width: 100%;
  }
`;

interface TextContent {
  title: string;
  subtitle: string;
  lang: string;
}

const TextRevealWrapper = styled.div`
  overflow: hidden;
  position: relative;
  
  .text-line {
    overflow: visible;
    position: relative;
    display: block;
    margin-bottom: 0.2em;
  }
  
  .text-char {
    display: inline-block;
    overflow: hidden;
    position: relative;
  }
  
  .text-char-inner {
    display: inline-block;
    transform: translateY(100%);
    will-change: transform;
  }
`;

const MultilingualText = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const textWrapperRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  
  const textContents: TextContent[] = [
    {
      lang: "en",
      title: "LET'S TALK ABOUT YOU, YOUR COMPANY, YOUR PRODUCT, AND YOUR GOALS.",
      subtitle: "WITH US IT HAPPENS.\nLET'S BRING OUR DREAMS TO LIFE."
    },
    {
      lang: "zh",
      title: "让我们谈谈您、您的公司、您的产品和您的目标。",
      subtitle: "与我们一起实现。\n让我们一起将梦想变为现实。"
    },
    {
      lang: "fr",
      title: "PARLONS DE VOUS, DE VOTRE ENTREPRISE, DE VOTRE PRODUIT ET DE VOS OBJECTIFS.",
      subtitle: "AVEC NOUS, CELA SE PRODUIT.\nDONNONS VIE À NOS RÊVES."
    },
    {
      lang: "ja",
      title: "あなた、あなたの会社、あなたの製品、そしてあなたの目標について話しましょう。",
      subtitle: "私たちと共に実現します。\n夢を現実にしましょう。"
    },
    {
      lang: "ko",
      title: "당신, 당신의 회사, 당신의 제품, 그리고 당신의 목표에 대해 이야기해 봅시다.",
      subtitle: "우리와 함께라면 가능합니다.\n우리의 꿈을 현실로 만들어 봅시다."
    }
  ];

  // 分割文本为字符并创建动画元素
  const createTextRevealElements = (text: string, className: string) => {
    return text.split('\n').map((line, lineIndex) => (
      <div key={lineIndex} className="text-line">
        {Array.from(line).map((char, charIndex) => (
          <span key={`${lineIndex}-${charIndex}`} className="text-char">
            <span className="text-char-inner">
              {char === ' ' ? '\u00A0' : char}
            </span>
          </span>
        ))}
      </div>
    ));
  };

  // 执行文本显示动画
  const animateTextReveal = () => {
    if (!titleRef.current || !subtitleRef.current) return;
    
    // 重置所有字符的位置
    const titleChars = titleRef.current.querySelectorAll('.text-char-inner');
    const subtitleChars = subtitleRef.current.querySelectorAll('.text-char-inner');
    
    gsap.set([...titleChars, ...subtitleChars], { y: '100%' });
    
    // 创建标题动画
    gsap.to(titleChars, {
      y: '0%',
      duration: 0.8,
      stagger: 0.02,
      ease: "power4.out",
    });
    
    // 创建副标题动画，稍微延迟
    gsap.to(subtitleChars, {
      y: '0%',
      duration: 0.8,
      stagger: 0.02,
      delay: 0.5,
      ease: "power4.out",
    });
  };

  // 切换语言
  useEffect(() => {
    const interval = setInterval(() => {
      // 预先准备下一个索引
      const nextIndex = (currentIndex + 1) % textContents.length;
      
      // 创建文本退出动画
      const titleChars = titleRef.current?.querySelectorAll('.text-char-inner');
      const subtitleChars = subtitleRef.current?.querySelectorAll('.text-char-inner');
      
      if (titleChars && subtitleChars) {
        // 文本退出动画
        gsap.to([...titleChars, ...subtitleChars], {
          y: '-100%',
          duration: 0.6,
          stagger: 0.01,
          ease: "power3.in",
          onComplete: () => {
            // 更新索引
            setCurrentIndex(nextIndex);
            
            // 在下一帧执行文本显示动画
            setTimeout(() => {
              animateTextReveal();
            }, 100);
          }
        });
      }
    }, 13000); // 每13秒切换一次
    
    return () => clearInterval(interval);
  }, [currentIndex]);
  
  // 初始动画
  useEffect(() => {
    animateTextReveal();
  }, []);

  const currentText = textContents[currentIndex];

  return (
    <TextRevealWrapper ref={textWrapperRef}>
      <h1 ref={titleRef} className="text-5xl font-bold mb-8 text-black leading-tight">
        {createTextRevealElements(currentText.title, "title")}
      </h1>
      <p ref={subtitleRef} className="text-gray-700 mb-6 text-lg whitespace-pre-line">
        {createTextRevealElements(currentText.subtitle, "subtitle")}
      </p>
    </TextRevealWrapper>
  );
};

const AnimatedSendButton = ({ isSubmitting }: { isSubmitting: boolean }) => {
  return (
    <div className="styled-button-wrapper">
      <button 
        type="submit"
        className="animated-send-button"
        disabled={isSubmitting}
      >
        <svg viewBox="0 0 24 24" className="arr-2" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
        </svg>
        <span className="text">{isSubmitting ? "发送中..." : "发送"}</span>
        <span className="circle" />
        <svg viewBox="0 0 24 24" className="arr-1" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
        </svg>
      </button>
      <style jsx>{`
        .styled-button-wrapper {
          display: inline-block;
        }
        
        .animated-send-button {
          position: relative;
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 32px;
          border: 1px solid rgba(0, 0, 0, 0.2);
          font-size: 14px;
          background: rgba(0, 0, 0, 0.8);
          border-radius: 100px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          overflow: hidden;
          transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
          height: 36px;
          min-width: 90px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .animated-send-button::before {
          content: '';
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          background: rgba(0, 0, 0, 0.1);
          border-radius: 100px;
          pointer-events: none;
          z-index: -1;
          filter: blur(1px);
          transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .animated-send-button::after {
          content: '';
          position: absolute;
          top: 1px;
          left: 1px;
          right: 1px;
          bottom: 1px;
          background: rgba(0, 0, 0, 0.05);
          border-radius: 100px;
          pointer-events: none;
          filter: blur(0.5px);
          transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .animated-send-button svg {
          position: absolute;
          width: 16px;
          fill: rgba(255, 255, 255, 0.9);
          z-index: 9;
          transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .animated-send-button .arr-1 {
          right: 12px;
        }

        .animated-send-button .arr-2 {
          left: -25%;
        }

        .animated-send-button .circle {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 16px;
          height: 16px;
          background-color: rgba(255, 255, 255, 0.8);
          border-radius: 50%;
          opacity: 0;
          transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
          filter: blur(0.5px);
        }

        .animated-send-button .text {
          position: relative;
          z-index: 1;
          transform: translateX(-8px);
          transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .animated-send-button:hover {
          background: rgba(0, 0, 0, 0.9);
          color: white;
          border-radius: 12px;
          transform: translateY(-1px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
        }

        .animated-send-button:hover::before {
          background: rgba(0, 0, 0, 0.2);
          filter: blur(1.5px);
          border-radius: 14px;
        }

        .animated-send-button:hover::after {
          border-radius: 11px;
        }

        .animated-send-button:hover .arr-1 {
          right: -25%;
        }

        .animated-send-button:hover .arr-2 {
          left: 12px;
        }

        .animated-send-button:hover .text {
          transform: translateX(8px);
        }

        .animated-send-button:hover svg {
          fill: rgba(255, 255, 255, 1);
        }

        .animated-send-button:active {
          scale: 0.95;
          transform: translateY(0px);
        }

        .animated-send-button:hover .circle {
          width: 180px;
          height: 180px;
          opacity: 0.15;
          background-color: rgba(255, 255, 255, 0.6);
        }

        .animated-send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [scale, setScale] = useState(SCALE_BOOST) // 默认放大10%
  const [pageLoaded, setPageLoaded] = useState(false)

  // 页面加载完成后发出准备完成事件
  useEffect(() => {
    // 立即设置页面背景色，防止闪烁
    document.documentElement.style.background = '#e6eef5';
    document.body.style.background = '#e6eef5';
    document.body.style.backgroundImage = 'none';
    
    // 重置可能被其他页面影响的全局样式
    document.body.style.cursor = '';
    document.documentElement.style.backgroundColor = '#e6eef5';
    document.body.classList.remove('arc-vision-dragging');
    
    // 添加全局样式来覆盖默认的聚焦样式和背景
    const style = document.createElement('style');
    style.innerHTML = `
      *:focus {
        outline: none !important;
        box-shadow: none !important;
      }
      *:focus-visible {
        outline: none !important;
        box-shadow: none !important;
      }
      input:focus, textarea:focus, select:focus, button:focus {
        outline: none !important;
        box-shadow: none !important;
        border-color: rgba(0, 0, 0, 0.2) !important;
      }
      html, body {
        background: #e6eef5 !important;
        background-image: none !important;
      }
      html::before, body::before, 
      html::after, body::after {
        display: none !important;
        content: none !important;
        background: none !important;
      }
    `;
    document.head.appendChild(style);
    
    // 确保页面已加载完成
    if (document.readyState === 'complete') {
      console.log('Contact page loaded - sending ready event');
      setTimeout(() => {
        const pageReadyEvent = new Event('page-component-ready');
        window.dispatchEvent(pageReadyEvent);
        setPageLoaded(true);
      }, 100);
    } else {
      // 如果页面尚未加载完成，监听load事件
      const handleLoad = () => {
        console.log('Contact page loaded (event) - sending ready event');
        setTimeout(() => {
          const pageReadyEvent = new Event('page-component-ready');
          window.dispatchEvent(pageReadyEvent);
          setPageLoaded(true);
        }, 100);
      };
      window.addEventListener('load', handleLoad, { once: true });
      return () => {
        window.removeEventListener('load', handleLoad);
        document.head.removeChild(style);
      };
    }
    
    // 无论如何，设置一个超时来确保最终会发出事件
    const timeoutId = setTimeout(() => {
      console.log('Contact page timeout - sending ready event');
      const pageReadyEvent = new Event('page-component-ready');
      window.dispatchEvent(pageReadyEvent);
      setPageLoaded(true);
    }, 2000);
    
    return () => {
      clearTimeout(timeoutId);
      document.head.removeChild(style);
    };
  }, []);

  // 屏幕分辨率缩放适配
  useEffect(() => {
    // 确保在调整窗口大小时保持背景色
    document.documentElement.style.background = '#e6eef5';
    document.body.style.background = '#e6eef5';
    document.body.style.backgroundImage = 'none';
    
    const updateScale = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      
      // 计算基于宽度的缩放比例
      const widthScale = windowWidth / BASE_WIDTH;
      
      // 计算适合当前视口的最佳缩放比例，并增加10%的大小
      let newScale = widthScale * SCALE_BOOST;
      
      // 如果屏幕非常小，限制最小缩放比例
      if (windowWidth < 768) {
        newScale = Math.max(newScale, 0.6);
      }
      
      // 如果屏幕很大，限制最大缩放比例
      if (windowWidth > 2560) {
        newScale = Math.min(newScale, 1.5);
      }
      
      setScale(newScale);
      
      // 防止页面出现滚动条
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    };

    // 初始计算
    updateScale();
    
    // 添加窗口大小变化的事件监听器
    window.addEventListener('resize', updateScale);
    
    // 清理函数
    return () => {
      window.removeEventListener('resize', updateScale);
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, []);

  // 添加一个额外的useEffect来处理页面预加载
  useEffect(() => {
    // 创建一个预加载div覆盖整个视口
    const preloadDiv = document.createElement('div');
    preloadDiv.style.position = 'fixed';
    preloadDiv.style.top = '0';
    preloadDiv.style.left = '0';
    preloadDiv.style.width = '100vw';
    preloadDiv.style.height = '100vh';
    preloadDiv.style.background = '#e6eef5';
    // 降低z-index，确保不会遮挡导航菜单(z-index: 100)的收缩动画
    preloadDiv.style.zIndex = '50';
    document.body.appendChild(preloadDiv);
    
    // 页面加载完成后移除预加载div
    const removePreload = () => {
      // 使用淡出动画而不是直接移除，避免突然消失
      if (document.body.contains(preloadDiv)) {
        preloadDiv.style.transition = 'opacity 0.3s ease';
        preloadDiv.style.opacity = '0';
        
        setTimeout(() => {
          if (document.body.contains(preloadDiv)) {
            document.body.removeChild(preloadDiv);
          }
        }, 300); // 等待淡出动画完成
      }
    };
    
    if (document.readyState === 'complete') {
      removePreload();
    } else {
      window.addEventListener('load', removePreload);
    }
    
    return () => {
      window.removeEventListener('load', removePreload);
      if (document.body.contains(preloadDiv)) {
        document.body.removeChild(preloadDiv);
      }
    };
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      budget: "",
      message: "",
    },
  })

  // 添加预算信息到留言末尾
  const appendBudgetToMessage = (budgetValue: string) => {
    const currentMessage = form.getValues('message');
    const budgetText = `\n\n预算: ${budgetValue}`;
    
    // 检查当前留言中是否已经包含预算信息
    if (currentMessage.includes('预算:')) {
      // 替换已有的预算信息
      const newMessage = currentMessage.replace(/\n\n预算:.*$/g, budgetText);
      form.setValue('message', newMessage);
    } else {
      // 在末尾添加预算信息
      form.setValue('message', currentMessage + budgetText);
    }
    
    // 同时更新budget字段
    form.setValue('budget', budgetValue);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: '2424791234@qq.com',
          subject: 'New Contact Form Submission',
          ...values
        }),
      });

      if (!response.ok) {
        throw new Error('发送失败，请重试');
      }

      toast({
        title: "感谢您的来信！",
        description: "我们将在第一时间与您取得联系。",
      });
      form.reset();
    } catch (error) {
      toast({
        title: "发送失败",
        description: "请稍后再试。",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <FixedSizeContainer>
      {pageLoaded ? (
        <ScaleContainer scale={scale}>
          <LeftSection>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              onAnimationComplete={() => {
                // 动画完成后也发出准备完成事件
                const pageReadyEvent = new Event('page-component-ready');
                window.dispatchEvent(pageReadyEvent);
              }}
            >
              <MultilingualText />
            </motion.div>
          </LeftSection>
          
          <RightSection>
            <motion.div
              className="bg-transparent p-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-black font-medium">姓名</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="" 
                            {...field} 
                            className="bg-transparent border-b border-gray-400 rounded-none text-black placeholder:text-gray-400 h-12 px-0" 
                            style={{
                              transition: 'all 0.2s ease',
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = '#3b82f6'; // blue-500
                              e.target.style.borderWidth = '2px';
                              e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.3)'; // blue-500 with opacity
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = '';
                              e.target.style.borderWidth = '';
                              e.target.style.boxShadow = '';
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-gray-500 text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-black font-medium">邮箱</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="" 
                            {...field} 
                            className="bg-transparent border-b border-gray-400 rounded-none text-black placeholder:text-gray-400 h-12 px-0" 
                            style={{
                              transition: 'all 0.2s ease',
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = '#3b82f6'; // blue-500
                              e.target.style.borderWidth = '2px';
                              e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.3)'; // blue-500 with opacity
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = '';
                              e.target.style.borderWidth = '';
                              e.target.style.boxShadow = '';
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-gray-500 text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-black font-medium">留言</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="" 
                            {...field} 
                            className="resize-none bg-transparent border-b border-gray-400 rounded-none text-black placeholder:text-gray-400 min-h-24 px-0" 
                            style={{
                              transition: 'all 0.2s ease',
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = '#3b82f6'; // blue-500
                              e.target.style.borderWidth = '2px';
                              e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.3)'; // blue-500 with opacity
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = '';
                              e.target.style.borderWidth = '';
                              e.target.style.boxShadow = '';
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-gray-500 text-xs" />
                      </FormItem>
                    )}
                  />
                  <div>
                    <FormLabel className="text-black font-medium block mb-4">您的预算</FormLabel>
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        type="button"
                        variant="outline"
                        className="rounded-full border border-gray-400 bg-transparent text-black hover:bg-gray-100"
                        onClick={() => appendBudgetToMessage("50K-100K")}
                      >
                        50K-100K
                      </Button>
                      <Button 
                        type="button"
                        variant="outline"
                        className="rounded-full border border-gray-400 bg-transparent text-black hover:bg-gray-100"
                        onClick={() => appendBudgetToMessage("100K-300K")}
                      >
                        100K-300K
                      </Button>
                      <Button 
                        type="button"
                        variant="outline"
                        className="rounded-full border border-gray-400 bg-transparent text-black hover:bg-gray-100"
                        onClick={() => appendBudgetToMessage("300K+")}
                      >
                        300K+
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <AnimatedSendButton isSubmitting={isSubmitting} />
                  </div>
                </form>
              </Form>
            </motion.div>
          </RightSection>
        </ScaleContainer>
      ) : (
        <div className="flex items-center justify-center w-full h-full bg-[#e6eef5]">
          {/* 空白占位，避免闪烁 */}
        </div>
      )}
    </FixedSizeContainer>
  )
} 