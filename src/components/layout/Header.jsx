import React from 'react';

export default function Header({ title, theme, onToggleTheme, onGoDashboard, isHome, onToggleMobileMenu }) {
  return (
    <header className="top-header">
      <div className="header-left">
        {onToggleMobileMenu && (
          <button 
            className="menu-toggle-btn" 
            onClick={onToggleMobileMenu}
            title="Toggle Menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        )}
        <div className="page-heading">
          {title}
        </div>
      </div>

      <div className="header-actions">
        <button 
          className="btn btn-outline btn-sm header-theme-btn" 
          onClick={onToggleTheme}
          title="Toggle Light / Dark mode"
        >
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>
        {!isHome && (
          <button className="btn btn-outline btn-sm header-theme-btn" onClick={onGoDashboard}>
            🏠 Dashboard
          </button>
        )}
      </div>
    </header>
  );
}
