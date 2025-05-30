# 全局加载动画系统

这是一个为整个网站提供统一加载动画的系统，基于您提供的精美加载动画设计。

## 功能特性

- 🎨 精美的录制主题加载动画
- 🔄 自动页面加载检测
- 🎯 手动加载状态控制
- 🚀 路由切换自动加载
- 📱 响应式设计
- ⚡ 优化的性能和用户体验

## 文件结构

```
components/
├── GlobalLoader.tsx          # 全局加载动画组件
└── LoadingManager.tsx        # 智能加载管理器

app/context/
└── LoadingContext.tsx        # 加载状态上下文

hooks/
└── usePageLoading.ts         # 页面加载控制钩子

app/
└── layout.tsx                # 已集成加载系统的根布局
```

## 使用方法

### 1. 基本使用

系统已经自动集成到根布局中，无需额外配置即可享受：

- ✅ 页面初始加载动画
- ✅ 路由切换加载动画  
- ✅ 资源加载检测

### 2. 手动控制加载状态

在页面组件中使用 `usePageLoading` 钩子：

```tsx
'use client';

import { usePageLoading } from '@/hooks/usePageLoading';

export default function MyPage() {
  const { withLoading, showLoadingFor, isLoading } = usePageLoading();

  const handleAsyncOperation = async () => {
    await withLoading(async () => {
      // 您的异步操作
      const response = await fetch('/api/data');
      const data = await response.json();
      // 加载动画会自动显示和隐藏
    });
  };

  const handleQuickAction = () => {
    showLoadingFor(1000); // 显示1秒加载动画
    // 执行快速操作...
  };

  return (
    <div>
      <button onClick={handleAsyncOperation} disabled={isLoading}>
        {isLoading ? '加载中...' : '加载数据'}
      </button>
      <button onClick={handleQuickAction}>快速操作</button>
    </div>
  );
}
```

### 3. 自定义加载检测

```tsx
const { isLoading } = usePageLoading({
  minLoadingTime: 2000, // 最少显示2秒
  autoDetect: true,     // 自动检测页面加载
  loadingDetector: () => {
    // 自定义检测逻辑
    return document.querySelectorAll('img').length > 0 && 
           Array.from(document.querySelectorAll('img')).every(img => img.complete);
  }
});
```

### 4. 直接使用加载上下文

```tsx
import { useLoading } from '@/app/context/LoadingContext';

export default function MyComponent() {
  const { isLoading, startLoading, stopLoading } = useLoading();

  const handleCustomLoading = () => {
    startLoading();
    
    setTimeout(() => {
      stopLoading();
    }, 3000);
  };

  return (
    <button onClick={handleCustomLoading}>
      自定义加载
    </button>
  );
}
```

## API 参考

### usePageLoading(options)

| 参数 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `minLoadingTime` | number | 1000 | 最小加载时间（毫秒） |
| `autoDetect` | boolean | true | 是否自动检测页面加载 |
| `loadingDetector` | () => boolean | undefined | 自定义加载检测函数 |

**返回值：**

| 属性 | 类型 | 描述 |
|------|------|------|
| `isLoading` | boolean | 当前加载状态 |
| `startLoading` | () => void | 开始加载 |
| `stopLoading` | () => void | 停止加载 |
| `showLoadingFor` | (duration: number) => void | 显示指定时长的加载 |
| `withLoading` | <T>(fn: () => Promise<T>) => Promise<T> | 异步操作期间显示加载 |

### useLoading()

基础加载状态钩子，提供最直接的控制：

| 属性 | 类型 | 描述 |
|------|------|------|
| `isLoading` | boolean | 当前加载状态 |
| `setIsLoading` | (loading: boolean) => void | 设置加载状态 |
| `startLoading` | () => void | 开始加载 |
| `stopLoading` | () => void | 停止加载 |

## 样式自定义

如需修改加载动画的颜色或样式，请编辑 `components/GlobalLoader.tsx` 中的 CSS 变量：

```css
.loader {
  --c: #f7971d; /* 主题色，默认为橙色 */
}
```

您可以根据网站主题色调整这个变量。

## 性能优化

- 🎯 智能检测页面加载状态
- ⚡ 最小化重复渲染
- 🔄 优雅的过渡动画
- 📦 按需加载组件

## 测试页面

访问 `/loading-demo` 查看完整的功能演示。

## 注意事项

1. 确保所有使用加载功能的组件都标记为 `'use client'`
2. 避免在服务器端组件中直接使用加载钩子
3. 对于大型应用，考虑在路由级别管理加载状态
4. 加载动画会在页面初始化时自动显示，无需手动触发

## 故障排除

**Q: 加载动画不显示**
A: 检查组件是否在 `LoadingProvider` 内部，确保使用 `'use client'` 指令

**Q: 路由切换时没有加载动画**
A: 确保 `LoadingManager` 组件已正确添加到布局中

**Q: 动画显示时间太短**
A: 调整 `usePageLoading` 的 `minLoadingTime` 参数

**Q: 自定义检测不工作**
A: 确保 `loadingDetector` 函数返回正确的布尔值，并且逻辑符合预期 