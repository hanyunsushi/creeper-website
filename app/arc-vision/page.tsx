"use client";

import { useEffect } from 'react';
import ArcVisionGallery from './ArcVisionGallery';
import './styles.css';

export default function ArcVisionPage() {
  useEffect(() => {
    // 发送页面组件准备完成事件
    const event = new CustomEvent('page-component-ready');
    window.dispatchEvent(event);
  }, []);

  return <ArcVisionGallery />;
} 