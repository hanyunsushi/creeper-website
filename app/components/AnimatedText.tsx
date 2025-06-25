"use client";

import React, { useEffect, useRef, useState } from 'react';
import './AnimatedText.css';
import Lenis from "lenis";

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
  const [mounted, setMounted] = useState(false);
  const lenisInstance = useRef<Lenis | null>(null);
  const scrollTriggerInstance = useRef<any>(null);

  // 关键词列表，可以高亮显示
  const keywords = [
    "vibrant", "living", "clarity", "expression", "shape", 
    "intuitive", "storytelling", "interactive", "vision", "明晰", "表达"
  ];

  // 处理文本分词和关键词高亮
  const processText = (text: string) => {
    // 对于中文，我们需要一个字一个字地处理
    // 对于英文，我们按空格分词
    const isChinese = /[\u4e00-\u9fa5]/.test(text);
    
    if (isChinese) {
      // 中文处理：每个字符作为一个单词，但保留空格和标点
      return Array.from(text).map((char, index) => {
        if (char === ' ') {
          return <span key={index} style={{ display: 'inline-block', width: '0.5em' }}></span>;
        }
        
        // 检查是否是关键词的一部分
        let isKeywordPart = false;
        let keywordClass = '';
        
        keywords.forEach(keyword => {
          if (keyword.length > 1) {
            const keywordIndex = text.indexOf(keyword);
            if (keywordIndex !== -1 && index >= keywordIndex && index < keywordIndex + keyword.length) {
              isKeywordPart = true;
              keywordClass = keyword;
            }
          }
        });
        
        return (
          <div 
            key={index} 
            className={`word ${isKeywordPart ? 'keyword-wrapper' : ''}`}
          >
            <span className={isKeywordPart ? `keyword ${keywordClass}` : ''}>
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
            className={`word ${isKeyword ? 'keyword-wrapper' : ''}`}
          >
            <span className={isKeyword ? `keyword ${normalizedWord}` : ''}>
              {word}
            </span>
          </div>
        );
      });
    }
  };

  useEffect(() => {
    setMounted(true);
    let scrollTriggerInstance: any = null; // 在useEffect作用域内定义
    
    const initAnimation = async () => {
      if (typeof window === 'undefined' || !containerRef.current) return;
      
      try {
        const { default: gsap } = await import('gsap');
        const { ScrollTrigger } = await import('gsap/ScrollTrigger');
        
        gsap.registerPlugin(ScrollTrigger);
        
        // 将gsap和ScrollTrigger附加到window对象，以便清理时使用
        (window as any).gsap = gsap;
        
        // 初始化Lenis平滑滚动
        const lenis = new Lenis();
        lenisInstance.current = lenis;

        function raf(time: number) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
        
        const container = containerRef.current;
        const words = Array.from(container.querySelectorAll('.anime-text .word'));
        const totalWords = words.length;
        
        if (totalWords === 0) return;
        
        console.log(`初始化ScrollTrigger，总单词数: ${totalWords}`);
        
        scrollTriggerInstance = ScrollTrigger.create({
          trigger: container,
          pin: container,
          start: "top top",
          end: `+=${window.innerHeight * 4}`,
          pinSpacing: true,
          scrub: 0.5,
          onUpdate: (self) => {
            const progress = self.progress;
            
            words.forEach((word, index) => {
              const wordElement = word as HTMLElement;
              const wordText = wordElement.querySelector('span') as HTMLElement;
              
              if (!wordText) return;
              
              if (progress <= 0.7) {
                const revealProgress = Math.min(1, progress / 0.7);
                const overlapWords = 15;
                const totalAnimationLength = 1 + overlapWords / totalWords;
                const wordStart = index / totalWords;
                const wordEnd = wordStart + overlapWords / totalWords;
                const timelineScale = 1 / Math.min(totalAnimationLength, 1 + (totalWords - 1 + overlapWords) / totalWords);
                const adjustedStart = wordStart * timelineScale;
                const adjustedEnd = wordEnd * timelineScale;
                const duration = adjustedEnd - adjustedStart;
                const wordProgress = revealProgress <= adjustedStart ? 0 : (revealProgress - adjustedStart) / duration;
                
                wordElement.style.opacity = String(wordProgress);
                const backgroundFadeStart = wordProgress >= 0.9 ? (wordProgress - 0.9) / 0.1 : 0;
                wordElement.style.backgroundColor = `rgba(60, 60, 60, ${Math.max(0, 1 - backgroundFadeStart)})`;
                const textRevealProgress = wordProgress >= 0.9 ? (wordProgress - 0.9) / 0.1 : 0;
                wordText.style.opacity = String(Math.pow(textRevealProgress, 0.5));
              } else {
                const reverseProgress = (progress - 0.7) / 0.3;
                wordElement.style.opacity = '1';
                const reverseOverlapWords = 5;
                const reverseWordStart = index / totalWords;
                const reverseWordEnd = reverseWordStart + reverseOverlapWords / totalWords;
                const reverseTimelineScale = 1 / Math.max(1, (totalWords - 1 + reverseOverlapWords) / totalWords);
                const reverseAdjustedStart = reverseWordStart * reverseTimelineScale;
                const reverseAdjustedEnd = reverseWordEnd * reverseTimelineScale;
                const reverseDuration = reverseAdjustedEnd - reverseAdjustedStart;
                const reverseWordProgress = reverseProgress <= reverseAdjustedStart ? 0 : (reverseProgress - reverseAdjustedStart) / reverseDuration;
                
                if (reverseWordProgress > 0) {
                  wordText.style.opacity = String(1 - reverseWordProgress);
                  wordElement.style.backgroundColor = `rgba(60, 60, 60, ${reverseWordProgress})`;
                } else {
                  wordText.style.opacity = '1';
                  wordElement.style.backgroundColor = 'rgba(60, 60, 60, 0)';
                }
              }
            });
          }
        });
        
      } catch (error) {
        console.error('GSAP ScrollTrigger初始化失败:', error);
      }
    };
    
    const timer = setTimeout(initAnimation, 100);
    
    return () => {
      clearTimeout(timer);
      
      // 清理Lenis
      if (lenisInstance.current) {
        lenisInstance.current.destroy();
        lenisInstance.current = null;
      }
      
      // 清理ScrollTrigger
      if (scrollTriggerInstance) {
        scrollTriggerInstance.kill();
      } else {
        // 如果ref未设置，尝试从window对象清理
        if (typeof window !== 'undefined' && (window as any).gsap) {
          const { ScrollTrigger } = (window as any).gsap;
          if (ScrollTrigger) {
            ScrollTrigger.getAll().forEach((st: any) => st.kill());
          }
        }
      }
    };
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <section 
      ref={containerRef}
      className="animated-text-container" 
      style={{ 
        height: height,
        backgroundColor: backgroundColor,
        position: 'relative',
        width: '100%',
        overflow: 'hidden'
      }}
    >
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
    </section>
  );
};

export default AnimatedText; 