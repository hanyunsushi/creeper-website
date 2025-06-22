"use client";

import React from "react";
import Link from "next/link";

const CinemaNavBar: React.FC = () => {
  return (
    <div className="cinema-navbar">
      <div className="logo">
        <p>
          <span>Hinaw</span> + Partners
        </p>
      </div>
      <div className="cinema-nav-links">
        {/* 移除导航文本 */}
      </div>
      <div className="cinema-cta">
        {/* 完全移除Link元素 */}
      </div>
    </div>
  );
};

export default CinemaNavBar; 