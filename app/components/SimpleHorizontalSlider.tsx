"use client";

import React from 'react';

const SimpleHorizontalSlider: React.FC = () => {
  const slides = [
    {
      image: '/img1.jpeg',
      title: 'Refined Reception\nLasting Impact'
    },
    {
      image: '/img2.jpeg',
      title: 'Practical Luxury\nSmart Living'
    },
    {
      image: '/img3.jpeg',
      title: 'Modern Concrete\nWarm Details'
    },
    {
      image: '/img4.jpeg',
      title: 'Curved Elements\nModern Flow'
    },
    {
      image: '/img5.jpeg',
      title: 'Minimal Design\nNatural Light'
    }
  ];

  return (
    <div className="slider-container">
      <style jsx>{`
        .slider-container {
          width: 100%;
          height: 100vh;
          position: relative;
          background-color: #b4aea7;
          overflow: hidden;
        }

        .slider-wrapper {
          width: 100%;
          height: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          scroll-behavior: smooth;
        }

        .slides-container {
          display: flex;
          width: 600%; /* 5张图片 + 1个outro = 6个部分 */
          height: 100%;
        }

        .slide {
          position: relative;
          width: 16.666%; /* 100% / 6 */
          min-width: 100vw;
          height: 100%;
          flex-shrink: 0;
          scroll-snap-align: start;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .slide img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .title {
          position: absolute;
          top: 10%;
          left: 5%;
          color: white;
          z-index: 2;
          background: rgba(0,0,0,0.3);
          padding: 1.5rem;
          border-radius: 8px;
          backdrop-filter: blur(5px);
        }

        .title h1 {
          font-size: clamp(2rem, 4vw, 3.5rem);
          font-weight: 900;
          text-transform: uppercase;
          line-height: 1.1;
          white-space: pre-line;
          margin: 0;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        }

        .outro {
          width: 16.666%;
          min-width: 100vw;
          height: 100vh;
          background-color: #141414;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          text-align: center;
          flex-shrink: 0;
          scroll-snap-align: start;
        }

        .outro h1 {
          font-size: clamp(2.5rem, 5vw, 4rem);
          font-weight: 900;
          text-transform: uppercase;
          line-height: 1.2;
          margin: 0;
          max-width: 80%;
        }

        /* 滚动条样式 */
        .slider-wrapper::-webkit-scrollbar {
          height: 8px;
        }

        .slider-wrapper::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.1);
        }

        .slider-wrapper::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.3);
          border-radius: 4px;
        }

        .slider-wrapper::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.5);
        }

        /* 移动端优化 */
        @media (max-width: 768px) {
          .title {
            top: 5%;
            left: 3%;
            padding: 1rem;
          }
          
          .outro h1 {
            max-width: 90%;
            padding: 0 1rem;
          }
        }
      `}</style>
      
      <div className="slider-wrapper">
        <div className="slides-container">
          {slides.map((slide, index) => (
            <div key={index} className="slide">
              <img 
                src={slide.image} 
                alt={`Slide ${index + 1}`}
                onLoad={() => console.log(`Image ${index + 1} loaded successfully`)}
                onError={(e) => console.error(`Failed to load image ${index + 1}:`, e)}
              />
              <div className="title">
                <h1>{slide.title}</h1>
              </div>
            </div>
          ))}
          
          <div className="outro">
            <h1>Shaping timeless spaces with contemporary vision</h1>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleHorizontalSlider; 