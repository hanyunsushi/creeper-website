"use client";

import React, { useEffect, useRef, useState } from 'react';
import './AnimatedText.css';

interface AnimatedTextProps {
  title?: string;
  paragraphs: string[];
  backgroundColor?: string;
  titleColor?: string;
  height?: string;
}

const AnimatedText: React.FC<AnimatedTextProps> = ({
  title,
  paragraphs,
  backgroundColor = '#141414',
  titleColor = '#141414',
  height = '100vh'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrollComplete, setIsScrollComplete] = useState(false);
  const [wordsVisible, setWordsVisible] = useState<boolean[]>([]);
  const isScrollCompleteRef = useRef(false);

  // 关键词列表，可以高亮显示
  const keywords = [
    "vibrant", "living", "clarity", "expression", "shape", 
    "intuitive", "storytelling", "interactive", "vision",
  ];

  // 处理文本分词和关键词高亮
  const processText = (text: string) => {
    // 对于中文，我们需要一个字一个字地处理
    // 对于英文，我们按空格分词
    const isChinese = /[\u4e00-\u9fa5]/.test(text);
    
    if (isChinese) {
      // 中文处理：每个字符作为一个单词
      return Array.from(text).map((char, index) => {
        if (!char.trim()) return null;
        
        return (
          <div 
            key={index} 
            className={`word ${wordsVisible[index] ? 'visible' : ''}`}
          >
            <span>
              {char}
            </span>
          </div>
        );
      });
    } else {
      // 英文处理：按空格分词
      const words = text.split(/\s+/);
      return words.map((word, index) => {
        if (!word.trim()) return null;
        
        const normalizedWord = word.toLowerCase().replace(/[.,!?;:"]/g, "");
        const isKeyword = keywords.includes(normalizedWord);
        
        return (
          <div 
            key={index} 
            className={`word ${isKeyword ? 'keyword-wrapper' : ''} ${wordsVisible[index] ? 'visible' : ''}`}
          >
            <span className={isKeyword ? `keyword ${normalizedWord}` : ''}>
              {word}
            </span>
          </div>
        );
      });
    }
  };

  // 处理滚动事件
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollPercentage = scrollTop / (scrollHeight - clientHeight);
    
    // 计算应该显示多少个单词
    const totalWords = document.querySelectorAll('.animated-text-section .word').length || 100;
    const wordsToShow = Math.floor(scrollPercentage * totalWords * 1.2);
    
    setWordsVisible(Array(totalWords).fill(false).map((_, i) => i < wordsToShow));
    
    // 检查是否滚动到底部
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      if (!isScrollCompleteRef.current) {
        console.log('Scroll complete, enabling page scroll');
        setIsScrollComplete(true);
        isScrollCompleteRef.current = true;
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      }
    } else {
      if (isScrollCompleteRef.current) {
        console.log('Scroll incomplete, disabling page scroll');
        setIsScrollComplete(false);
        isScrollCompleteRef.current = false;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
      }
    }
  };

  // 初始化
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // 初始化所有单词为不可见
    const totalWords = paragraphs.join('').length * 2; // 估计值
    setWordsVisible(Array(totalWords).fill(false));
    
    // 阻止页面滚动，直到内部滚动完成
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    // 确保内部容器可滚动
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      // 手动触发一次滚动事件以初始化状态
      setTimeout(() => {
        handleScroll();
      }, 100);
    }
    
    // 清理函数
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [paragraphs]);

  // 同步ref和state
  useEffect(() => {
    isScrollCompleteRef.current = isScrollComplete;
  }, [isScrollComplete]);

  return (
    <section 
      ref={containerRef}
      className="animated-text-section" 
      style={{ 
        height: height,
        backgroundColor: backgroundColor
      }}
    >
      <div 
        ref={scrollContainerRef}
        className="animated-text-scroll-container"
        onScroll={handleScroll}
      >
        <div className="scroll-content-wrapper">
          {/* 顶部空白区域，用于滚动 */}
          <div style={{ height: '100vh' }}></div>
          
          {/* 文本内容 */}
          <div className="copy-container">
            {title && (
              <h1 style={{ color: titleColor }}>{title}</h1>
            )}
            <div className="anime-text">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>
                  {processText(paragraph)}
                </p>
              ))}
            </div>
          </div>
          
          {/* 底部空白区域，用于滚动 */}
          <div style={{ height: '100vh' }}></div>
        </div>
      </div>
      
      {/* 滚动提示 */}
      {!isScrollComplete && (
        <div className="scroll-indicator">
          <span>向下滚动</span>
          <div className="scroll-arrow"></div>
        </div>
      )}
    </section>
  );
};

export default AnimatedText; 