"use client";

import React from 'react';
import TeamSection from '../components/TeamSection';
import HorizontalScrollSlider from '../components/HorizontalScrollSlider';

const TeamPage: React.FC = () => {

  return (
    <>
      <div 
        className="team-page-container"
        style={{
          minHeight: '100vh',
          background: '#fff',
          position: 'relative',
          padding: '4rem 2rem'
        }}
      >
        <TeamSection />
      </div>
      <HorizontalScrollSlider />
    </>
  );
};

export default TeamPage; 