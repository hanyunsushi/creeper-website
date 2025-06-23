"use client";

import React from 'react';
import TeamSection from '../components/TeamSection';

const TeamPage: React.FC = () => {

  return (
    <div 
      className="team-page-container"
      style={{
        minHeight: '100vh',
        background: '#fff',
        padding: '4rem 2rem',
        position: 'relative'
      }}
    >
      <TeamSection />
    </div>
  );
};

export default TeamPage; 