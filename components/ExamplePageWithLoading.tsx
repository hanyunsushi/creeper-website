'use client';

import React, { useState, useEffect } from 'react';
import { usePageLoading } from '@/hooks/usePageLoading';

const ExamplePageWithLoading: React.FC = () => {
  const [data, setData] = useState<string[]>([]);
  const { withLoading, showLoadingFor, isLoading } = usePageLoading({
    minLoadingTime: 1500, // 最少显示1.5秒
    autoDetect: false, // 手动控制加载状态
  });

  // 模拟数据加载
  const loadData = async () => {
    await withLoading(async () => {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 2000));
      setData(['Item 1', 'Item 2', 'Item 3', 'Item 4']);
    });
  };

  // 快速加载示例
  const quickAction = () => {
    showLoadingFor(1000); // 显示1秒加载动画
    // 执行一些快速操作...
  };

  useEffect(() => {
    // 页面初始化时加载数据
    loadData();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">加载动画示例页面</h1>
      
      <div className="space-y-4">
        <button 
          onClick={loadData}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          disabled={isLoading}
        >
          {isLoading ? '加载中...' : '重新加载数据'}
        </button>
        
        <button 
          onClick={quickAction}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors ml-4"
          disabled={isLoading}
        >
          快速操作
        </button>
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">数据列表：</h2>
        {data.length > 0 ? (
          <ul className="list-disc list-inside space-y-1">
            {data.map((item, index) => (
              <li key={index} className="text-gray-300">{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">暂无数据</p>
        )}
      </div>

      <div className="mt-8 p-4 bg-gray-800 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">使用说明：</h3>
        <ul className="space-y-1 text-sm text-gray-300">
          <li>• 页面初始加载时会显示加载动画</li>
          <li>• 点击"重新加载数据"按钮会在异步操作期间显示加载动画</li>
          <li>• 点击"快速操作"按钮会显示固定时长的加载动画</li>
          <li>• 路由切换时也会自动显示加载动画</li>
        </ul>
      </div>
    </div>
  );
};

export default ExamplePageWithLoading; 