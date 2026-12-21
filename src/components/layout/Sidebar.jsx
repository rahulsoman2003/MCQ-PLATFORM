import React from 'react';

export default function Sidebar({ activeView, setActiveView, bookmarkCount, dateCount = 0, historyCount = 0, mobileOpen = false, onCloseMobile }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'dates', label: 'Date-wise Questions', icon: '📅', count: dateCount },
    { id: 'history', label: 'Study History', icon: '⏱️', count: historyCount },
    { id: 'performance', label: 'Performance Analysis', icon: '📈' },
    { id: 'bookmarks', label: 'Bookmarks', icon: '⭐', count: bookmarkCount },
    { id: 'manage', label: 'Storage & JSON Import', icon: '⚙️' },
    { id: 'settings', label: 'Settings & Review', icon: '🔧' }
  ];

  return (
    <>
      {mobileOpen && (
        <div className="mobile-backdrop" onClick={onCloseMobile}></div>
      )}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-wrapper">
            <div className="brand-logo-badge">
              📚
            </div>
            <div>
              <div className="brand-title">
                <span>Current Affairs</span>
                <span className="brand-badge">PRO</span>
              </div>
              <div style={{ fontSize: '0.74rem', color: '#94A3B8', fontWeight: 500 }}>Daily Current Affairs Platform</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveView(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.count > 0 && <span className="nav-count-badge">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontWeight: 600, color: '#94A3B8' }}>Current Affairs v2.0</div>
          <div style={{ marginTop: '2px', fontSize: '0.72rem', color: '#64748B' }}>100% Client-Side • LocalStorage</div>
        </div>
      </aside>
    </>
  );
}
