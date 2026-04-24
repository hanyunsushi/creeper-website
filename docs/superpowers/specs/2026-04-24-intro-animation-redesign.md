# 入场动画重设计

## 背景

当前首页入场动画使用复杂的 GSAP + SplitType + 图片网格旋转方案：
- 动画时长约 5-6 秒，用户等待过长
- 图片网格旋转逻辑复杂，维护困难
- 每次刷新都重播，重复访问体验差
- GSAP + SplitType 依赖重（约 30KB+）

## 设计目标

简化入场体验，保留品牌感，减少等待时间。

## 设计决定

### 动画类型
**Logo 分层展开** — HINAW 先入，分隔线展开，+ PARTNERS 后入

### 动画节奏
- HINAW 淡入/滑入：0.6 秒
- 分隔线展开：0.4 秒
- + PARTNERS 淡入：0.5 秒
- 整体时长：约 1.5-2 秒

### 视觉风格
- 背景：纯黑 #0a0a0a
- 主文字：白色，font-weight 500，letter-spacing 6px
- 分隔线：白色，宽 40px，高 1px
- 副文字：灰色 #888，letter-spacing 3px

### 播放条件
仅首次访问播放动画：
- 使用 sessionStorage 存放 `intro-played` 标记
- 首次访问：播放动画，结束后设置标记
- 刷新/返回：检测到标记，直接显示首页内容

### 过渡方式
动画结束无缝衔接首页：
- Logo 区域淡出
- 首页内容淡入
- 可使用 CSS transition 或 View Transitions API

## 技术方案

### 移除依赖
- 移除 GSAP（仅保留其他页面需要的动画场景）
- 移除 SplitType
- 移除图片网格相关 CSS（LoginPage.css 中的 .img, .grid-row 等）

### 新组件结构

```tsx
// IntroAnimation.tsx (简化版)
"use client"

export default function IntroAnimation({ onComplete }) {
  const [played, setPlayed] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem('intro-played')) {
      onComplete()
      return
    }
    // 播放动画
    setTimeout(() => {
      sessionStorage.setItem('intro-played', 'true')
      onComplete()
    }, 2000)
  }, [])

  if (played) return null

  return (
    <div className="intro-overlay">
      <div className="intro-logo">
        <span className="logo-main">HINAW</span>
        <span className="logo-divider" />
        <span className="logo-sub">+ PARTNERS</span>
      </div>
    </div>
  )
}
```

### CSS 实现

使用纯 CSS animation，无需 JS 动画库：

```css
.intro-overlay {
  position: fixed;
  inset: 0;
  background: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.intro-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.logo-main {
  font-size: 28px;
  font-weight: 500;
  color: #fff;
  letter-spacing: 6px;
  opacity: 0;
  animation: fadeIn 0.6s ease forwards;
}

.logo-divider {
  width: 0;
  height: 1px;
  background: #fff;
  animation: expand 0.4s ease 0.6s forwards;
}

.logo-sub {
  font-size: 12px;
  color: #888;
  letter-spacing: 3px;
  opacity: 0;
  animation: fadeIn 0.5s ease 1s forwards;
}

@keyframes fadeIn {
  to { opacity: 1; }
}

@keyframes expand {
  to { width: 40px; }
}
```

### 需要删除的文件/代码

1. `app/components/IntroAnimation.tsx` — 重写为简化版
2. `app/components/LoginPage.css` — 移除图片网格相关样式，保留需要的部分
3. `package.json` — 移除 `gsap`、`split-type`（如果其他页面不需要）

### 需要保留的功能

- HeaderWrapper、BackgroundWrapper 等布局组件
- Header 显示逻辑（动画结束后显示）
- View Transitions（页面间过渡）

## 文件改动清单

| 文件 | 操作 |
|------|------|
| `app/components/IntroAnimation.tsx` | 重写，简化为 Logo 展开动画 |
| `app/components/LoginPage.css` | 清理，移除图片网格/项目列表相关样式 |
| `app/page.tsx` | 更新动画逻辑，简化状态管理 |
| `package.json` | 可选：移除 gsap、split-type 依赖 |

## 成功标准

1. 首次访问时，Logo 动画在 2 秒内完成
2. 动画结束后无缝过渡到首页内容
3. 刷新页面时跳过动画，直接显示首页
4. 无浏览器 console 错误
5. 移动端表现一致
6. 整体代码量减少 50%+