"use client"

import { useRef, useEffect, useState } from "react"
import type { FC } from "react"
import { motion, useInView } from "framer-motion"
import styled from 'styled-components'
import Lottie from 'lottie-react'
import typingAnimation from '../../public/敲键盘.json'

// 旋转按钮组件
const AwesomeButton = () => {
  return (
    <ButtonWrapper>
      <button className="button">
        <p className="button__text">
          <span style={{'--index': 0} as any}>H</span>
          <span style={{'--index': 1} as any}>I</span>
          <span style={{'--index': 2} as any}>N</span>
          <span style={{'--index': 3} as any}>A</span>
          <span style={{'--index': 4} as any}>W</span>
          <span style={{'--index': 5} as any}>+</span>
          <span style={{'--index': 6} as any}>P</span>
          <span style={{'--index': 7} as any}>A</span>
          <span style={{'--index': 8} as any}>R</span>
          <span style={{'--index': 9} as any}>T</span>
          <span style={{'--index': 10} as any}>N</span>
          <span style={{'--index': 11} as any}>E</span>
          <span style={{'--index': 12} as any}>R</span>
          <span style={{'--index': 13} as any}>S</span>
        </p>
        <div className="button__circle">
          <svg viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="button__icon" width={14}>
            <path d="M7 2v11M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <svg viewBox="0 0 14 15" fill="none" width={14} xmlns="http://www.w3.org/2000/svg" className="button__icon button__icon--copy">
            <path d="M7 2v11M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </button>
    </ButtonWrapper>
  )
}

const ButtonWrapper = styled.div`
  .button {
    cursor: pointer;
    border: none;
    background: #2563eb;
    color: #fff;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    overflow: hidden;
    position: relative;
    display: grid;
    place-content: center;
    transition:
      background 300ms,
      transform 200ms;
    font-weight: 600;
  }

  .button__text {
    position: absolute;
    inset: 0;
    animation: text-rotation 8s linear infinite;

    > span {
      position: absolute;
      transform: rotate(calc(25.7deg * var(--index)));
      inset: 7px;
      font-size: 14px;
    }
  }

  .button__circle {
    position: relative;
    width: 45px;
    height: 45px;
    overflow: hidden;
    background: #fff;
    color: #2563eb;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .button__icon--copy {
    position: absolute;
    transform: translate(-150%, 150%);
  }

  .button:hover {
    background: #000;
    transform: scale(1.05);
  }

  .button:hover .button__icon {
    color: #000;
  }

  .button:hover .button__icon:first-child {
    transition: transform 0.3s ease-in-out;
    transform: translate(150%, -150%);
  }

  .button:hover .button__icon--copy {
    transition: transform 0.3s ease-in-out 0.1s;
    transform: translate(0);
  }

  @keyframes text-rotation {
    to {
      rotate: 360deg;
    }
  }
`

export default function Hero() {
  const imageRef = useRef(null)
  const isImageInView = useInView(imageRef, { once: false, amount: 0.3 })
  
  return (
    <>
      {/* 顶部大标题区域，位置更高 */}
      <div className="relative isolate min-h-screen flex items-start justify-center overflow-hidden pt-48" 
           style={{ 
             background: '#000000',
             zIndex: 1 
           }}>
        
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8">
          {/* 居中的文字布局 */}
          <div className="flex items-center justify-center relative">
            <motion.div
              className="text-center relative"
              ref={imageRef}
            >
              {/* HINAW + PARTNERS 标题 - 从左侧滑入 */}
              <div className="space-y-2">
                {/* HINAW行包含lottie动画和文字 */}
                <div className="flex items-center justify-end relative">
                  {/* lottie动画保持在hero范围内 */}
                  <motion.div
                    className="absolute"
                    style={{ 
                      width: '650px', 
                      height: '650px',
                      left: '-280px',
                      top: '-160px',
                      transform: 'translate(0, 0)',
                      zIndex: 5
                    }}
                    initial={{ opacity: 0, x: -400 }}
                    animate={{ 
                      opacity: isImageInView ? 1 : 0, 
                      x: isImageInView ? 0 : -400 
                    }}
                    transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                  >
                    <Lottie animationData={typingAnimation} />
                  </motion.div>
                  
                  <motion.h1 
                    className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black text-white leading-none tracking-tight text-right"
                    initial={{ opacity: 0, x: -300 }}
                    animate={{ 
                      opacity: isImageInView ? 1 : 0, 
                      x: isImageInView ? 0 : -300 
                    }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                  >
                    HINAW
                  </motion.h1>
                </div>
                
                {/* 旋钮往左移一个身位 */}
                <motion.div 
                  className="flex justify-end py-4"
                  style={{ paddingRight: '130px' }}
                  initial={{ opacity: 0, x: -300 }}
                  animate={{ 
                    opacity: isImageInView ? 1 : 0, 
                    x: isImageInView ? 0 : -300 
                  }}
                  transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                >
                  <div style={{ transform: 'scale(1.2)' }}>
                    <AwesomeButton />
                  </div>
                </motion.div>
                
                <motion.h2 
                  className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl xl:text-[10rem] font-black text-white leading-none tracking-tight text-right"
                  initial={{ opacity: 0, x: -300 }}
                  animate={{ 
                    opacity: isImageInView ? 1 : 0, 
                    x: isImageInView ? 0 : -300 
                  }}
                  transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                >
                  PARTNERS
                </motion.h2>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* 向下箭头指示滚动 */}
        <div className="absolute bottom-24 left-0 right-0 flex justify-center">
          <motion.div 
            className="cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            whileHover={{ opacity: 1, scale: 1.1 }}
            transition={{ 
              duration: 0.8, 
              delay: 1.8
            }}
            onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
          >
            <motion.svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="40" 
              height="40" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="text-white transition-colors"
              animate={{
                y: [0, 8, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: "loop"
              }}
            >
              <path d="M7 13l5 5 5-5"/>
              <path d="M7 6l5 5 5-5"/>
            </motion.svg>
          </motion.div>
        </div>
      </div>
    </>
  )
}
