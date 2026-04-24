# 入场动画重设计实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 简化首页入场动画，从复杂的 GSAP 图片网格改为简洁的 Logo 分层展开，时长约 2 秒，仅首次访问播放。

**Architecture:** 纯 CSS animation 实现 Logo 展开效果（HINAW → 分隔线 → + PARTNERS），sessionStorage 控制首次播放逻辑，动画结束后无缝过渡到首页。

**Tech Stack:** React 19, Next.js 15, CSS animation, sessionStorage

---

## 文件结构

| 文件 | 操作 | 说明 |
|------|------|------|
| `app/components/IntroAnimation.css` | 创建 | 新的 Logo 动画样式 |
| `app/components/IntroAnimation.tsx` | 重写 | 简化的动画组件 |
| `app/page.tsx` | 修改 | 简化状态管理，移除复杂逻辑 |
| `package.json` | 修改 | 移除 split-type 依赖 |

---

## Task 1: 创建 IntroAnimation.css

**Files:**
- Create: `app/components/IntroAnimation.css`

- [ ] **Step 1: 创建 CSS 文件**

```css
/* IntroAnimation.css - 简化的 Logo 展开动画 */

.intro-overlay {
  position: fixed;
  inset: 0;
  background: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  opacity: 1;
  transition: opacity 0.5s ease;
}

.intro-overlay.fade-out {
  opacity: 0;
}

.intro-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.logo-main {
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(24px, 5vw, 32px);
  font-weight: 500;
  color: #fff;
  letter-spacing: 0.2em;
  opacity: 0;
  animation: introFadeIn 0.6s ease forwards;
}

.logo-divider {
  width: 0;
  height: 1px;
  background: #fff;
  animation: introExpand 0.4s ease 0.6s forwards;
}

.logo-sub {
  font-family: "Inter", system-ui, sans-serif;
  font-size: clamp(10px, 2vw, 14px);
  color: #888;
  letter-spacing: 0.15em;
  opacity: 0;
  animation: introFadeIn 0.5s ease 1s forwards;
}

/* 动画关键帧 */
@keyframes introFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes introExpand {
  from {
    width: 0;
  }
  to {
    width: 50px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .logo-main {
    font-size: 24px;
    letter-spacing: 0.15em;
  }

  .logo-sub {
    font-size: 10px;
    letter-spacing: 0.1em;
  }

  .logo-divider {
    animation: introExpandMobile 0.4s ease 0.6s forwards;
  }

  @keyframes introExpandMobile {
    from { width: 0; }
    to { width: 30px; }
  }
}

/* Reduced motion 支持 */
@media (prefers-reduced-motion: reduce) {
  .logo-main,
  .logo-sub {
    animation: none;
    opacity: 1;
    transform: none;
  }

  .logo-divider {
    animation: none;
    width: 50px;
  }
}
```

- [ ] **Step 2: 验证文件创建成功**

Run: `ls -la app/components/IntroAnimation.css`
Expected: 文件存在，包含上述 CSS 内容

---

## Task 2: 重写 IntroAnimation.tsx

**Files:**
- Modify: `app/components/IntroAnimation.tsx` (完整重写)

- [ ] **Step 1: 重写组件**

```tsx
"use client";

import React, { useEffect, useState } from "react";
import "./IntroAnimation.css";

interface IntroAnimationProps {
  onComplete: () => void;
  shouldPlayAnimation?: boolean;
}

const IntroAnimation: React.FC<IntroAnimationProps> = ({
  onComplete,
  shouldPlayAnimation = true,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // 检查是否已播放过
    const hasPlayed = sessionStorage.getItem("intro-played");

    if (hasPlayed || !shouldPlayAnimation) {
      // 已播放过或不需要动画，直接跳过
      setIsVisible(false);
      onComplete();
      return;
    }

    // 动画总时长约 1.5 秒，加上淡出 0.5 秒 = 2 秒
    const animationTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 1500);

    const completeTimer = setTimeout(() => {
      sessionStorage.setItem("intro-played", "true");
      setIsVisible(false);
      onComplete();
    }, 2000);

    return () => {
      clearTimeout(animationTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete, shouldPlayAnimation]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`intro-overlay ${isFadingOut ? "fade-out" : ""}`}>
      <div className="intro-logo">
        <span className="logo-main">HINAW</span>
        <span className="logo-divider" />
        <span className="logo-sub">+ PARTNERS</span>
      </div>
    </div>
  );
};

export default IntroAnimation;
```

- [ ] **Step 2: 验证组件语法正确**

Run: `npx tsc --noEmit app/components/IntroAnimation.tsx 2>&1 || echo "Checking..."`
Expected: 无 TypeScript 错误

---

## Task 3: 简化 page.tsx

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: 简化 page.tsx 逻辑**

```tsx
"use client";

import React, { useState, useEffect } from "react";
import { useHeaderVisibility } from "./context/HeaderVisibilityContext";
import IntroAnimation from "./components/IntroAnimation";

export default function Page() {
  const { setHeaderVisible } = useHeaderVisible();
  const [animationComplete, setAnimationComplete] = useState(false);

  // 检测是否在主页
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isHomePage = window.location.pathname === "/";
      if (!isHomePage) {
        setHeaderVisible(true);
        setAnimationComplete(true);
      }
    }
  }, [setHeaderVisible]);

  const handleAnimationComplete = React.useCallback(() => {
    setAnimationComplete(true);
    setHeaderVisible(true);
  }, [setHeaderVisible]);

  // 检查是否已播放过动画（用于判断是否需要播放）
  const shouldPlayAnimation =
    typeof window !== "undefined"
      ? !sessionStorage.getItem("intro-played") &&
        window.location.pathname === "/"
      : false;

  // 动画未完成时显示动画组件
  if (!animationComplete) {
    return (
      <IntroAnimation
        onComplete={handleAnimationComplete}
        shouldPlayAnimation={shouldPlayAnimation}
      />
    );
  }

  // 动画完成后显示空白页面（因为原来的首页内容已移除）
  // 实际首页内容由其他组件负责
  return null;
}
```

- [ ] **Step 2: 验证语法正确**

Run: `npx tsc --noEmit app/page.tsx 2>&1 || echo "Checking..."`
Expected: 无 TypeScript 错误

---

## Task 4: 本地验证

**Files:**
- 无文件改动，仅验证

- [ ] **Step 1: 启动开发服务器**

Run: `pnpm dev`
Expected: 服务器启动在 http://localhost:3000

- [ ] **Step 2: 手动验证**

打开浏览器 http://localhost:3000，检查：

1. **首次访问**: Logo 动画正常播放（HINAW → 分隔线 → + PARTNERS），约 2 秒后淡出
2. **刷新页面**: 动画跳过，直接显示页面
3. **Console 无错误**: 检查 DevTools Console 是否有报错
4. **移动端**: 用 DevTools 模拟移动设备，动画表现一致

- [ ] **Step 3: 清除 sessionStorage 测试首次访问**

在 DevTools Console 运行: `sessionStorage.removeItem('intro-played')`
刷新页面，应重新播放动画

---

## Task 5: 移除 SplitType 依赖并提交

**Files:**
- Modify: `package.json`

- [ ] **Step 1: 移除 split-type 依赖**

在 `package.json` 的 dependencies 中找到并删除:
```json
"split-type": "^0.3.4",
```

- [ ] **Step 2: 更新 lock 文件**

Run: `pnpm install`
Expected: split-type 从 pnpm-lock.yaml 中移除

- [ ] **Step 3: 提交所有改动**

```bash
git add app/components/IntroAnimation.css app/components/IntroAnimation.tsx app/page.tsx package.json pnpm-lock.yaml
git commit -m "refactor: simplify intro animation to logo reveal

- Replace complex GSAP image grid animation with clean logo reveal
- Duration: ~2 seconds (HINAW -> divider -> + PARTNERS)
- First-visit only via sessionStorage
- Remove split-type dependency (no longer needed)
- Keep gsap for other components (VideoSlider, HorizontalScrollSlider)"
```

- [ ] **Step 4: 验证提交成功**

Run: `git log --oneline -1`
Expected: 显示新的 commit

---

## 成功标准

| 标准 | 验证方式 |
|------|----------|
| 首次访问动画 2 秒内完成 | 手动测试 |
| 动画结束无缝过渡 | 手动测试 |
| 刷新跳过动画 | sessionStorage 测试 |
| Console 无错误 | DevTools |
| 移动端一致 | DevTools 模拟 |
| split-type 已移除 | `grep split-type package.json` 应无结果 |