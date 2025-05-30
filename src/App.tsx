import React, { useState, useEffect } from 'react';
import './App.css';
import Loading from './components/Loading';
import Menu from './components/Menu';
import Scrollbar from './components/Scrollbar';
import Home from './components/Home';

function App() {
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    // 模拟加载过程
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    // 滚动进度监听
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = scrollTop / docHeight;
      setScrollProgress(scrollPercent);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="App">
      {loading && <Loading />}
      <Menu />
      <Scrollbar progress={scrollProgress} />
      <Home />
    </div>
  );
}

export default App; 