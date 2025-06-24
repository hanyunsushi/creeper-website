"use client"

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ShinyButtonRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace('/ring');
  }, [router]);
  
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <p>正在跳转到新页面...</p>
    </div>
  );
} 