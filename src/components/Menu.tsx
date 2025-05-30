import React, { useState } from 'react';
import './Menu.css';

const Menu: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const menuItems = [
    { text: 'HOME', zh: '首页' },
    { text: 'VIDEOS', zh: '影像' },
    { text: 'PHOTOS', zh: '摄影' },
    { text: 'CONTACT', zh: '联系' }
  ];

  return (
    <div id="menubox">
      {/* Logo */}
      <div className="menubox_logo">
        <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
          <circle cx="50" cy="50" r="35" fill="none" stroke="var(--theme_white)" strokeWidth="2" />
          <text x="50" y="55" textAnchor="middle" fill="var(--theme_white)" fontSize="16" fontFamily="eng">JJ</text>
        </svg>
      </div>

      {/* Navigation */}
      <div className="menubox_navigation">
        {/* Menu Icon */}
        <div 
          className={`menubox_navigation_menuicon ${isMenuOpen ? 'menubox_navigation_menuicon_show' : 'menubox_navigation_menuicon_hidden'}`}
          onClick={toggleMenu}
        >
          <svg width="24" height="24" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" />
            <line x1="25" y1="40" x2="75" y2="40" />
            <line x1="25" y1="60" x2="75" y2="60" />
          </svg>
        </div>

        {/* Contact Button */}
        <div className="menubox_navigation_contact">
          <p>CONTACT</p>
          <svg viewBox="0 0 24 24">
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7,7 17,7 17,17" />
          </svg>
        </div>
      </div>

      {/* Menu Content */}
      <div className={`menubox_menu ${isMenuOpen ? 'menu-open' : ''}`}>
        <div className="menubox_menu_backg">
          <img src="/images/menu_bg1.jpg" alt="" />
          <img src="/images/menu_bg2.jpg" alt="" />
          <img src="/images/menu_bg3.jpg" alt="" />
          <img src="/images/menu_bg4.jpg" alt="" />
        </div>
        
        <div className="menubox_menu_content">
          <div className="mmc_selections">
            {menuItems.map((item, index) => (
              <div key={index} className="mmc_selections_selection">
                <p>{item.zh}</p>
                <p text={item.text}>{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mmc_contact">
            <p className="mmc_contact_title">CONTACT</p>
            <p className="mmc_contact_message">
              邮箱：<span>hello@jiejoe.com</span>
            </p>
            <p className="mmc_contact_message">
              微信：<span>JIEJOE2020</span>
            </p>
            <a href="mailto:hello@jiejoe.com" className="mmc_link">发送邮件</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Menu; 