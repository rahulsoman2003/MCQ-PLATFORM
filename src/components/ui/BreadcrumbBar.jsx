import React from 'react';

export default function BreadcrumbBar({ activeView, selectedDate, settingsSectionDate, activeReviewTest, onNavigate, onBack }) {
  if (activeView === 'dashboard') return null;

  const items = [{ label: 'Dashboard', view: 'dashboard' }];

  if (activeView === 'dates') {
    items.push({ label: 'Date-wise Sections', active: true });
  } else if (activeView === 'study') {
    items.push({ label: 'Date Sections', view: 'dates' });
    items.push({ label: selectedDate || 'Section', view: 'dates' });
    items.push({ label: 'Study Mode', active: true });
  } else if (activeView === 'test_config') {
    items.push({ label: 'Date Sections', view: 'dates' });
    items.push({ label: selectedDate || 'Section', view: 'dates' });
    items.push({ label: 'Test Settings', active: true });
  } else if (activeView === 'test') {
    items.push({ label: 'Date Sections', view: 'dates' });
    items.push({ label: selectedDate || 'Section' });
    items.push({ label: 'Examination (In Progress)', active: true });
  } else if (activeView === 'test_review') {
    items.push({ label: 'Study History', view: 'history' });
    items.push({ label: `Result Review (${activeReviewTest?.date || 'Exam'})`, active: true });
  } else if (activeView === 'performance') {
    items.push({ label: 'Performance Analysis', active: true });
  } else if (activeView === 'bookmarks') {
    items.push({ label: 'Bookmarks', active: true });
  } else if (activeView === 'manage') {
    items.push({ label: 'Storage & JSON Import', active: true });
  } else if (activeView === 'history') {
    items.push({ label: 'Study History', active: true });
  } else if (activeView === 'settings') {
    if (settingsSectionDate) {
      items.push({ label: 'Settings', view: 'settings_all' });
      items.push({ label: `Review Section: ${settingsSectionDate}`, active: true });
    } else {
      items.push({ label: 'Settings & Review', active: true });
    }
  }

  return (
    <div className="breadcrumb-container view-enter">
      <div className="breadcrumb-nav">
        <button className="btn btn-outline btn-sm" onClick={onBack} title="Go back to previous logical page">
          ← Back
        </button>
        <span className="breadcrumb-separator">|</span>
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <span className="breadcrumb-separator">/</span>}
            {item.active ? (
              <span className="breadcrumb-item active">{item.label}</span>
            ) : (
              <button 
                className="breadcrumb-item" 
                onClick={() => onNavigate(item.view)}
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="breadcrumb-actions">
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')} title="Quick link to Home Dashboard">
          🏠 Dashboard
        </button>
      </div>
    </div>
  );
}

