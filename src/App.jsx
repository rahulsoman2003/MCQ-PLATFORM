import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/layout/Header.jsx';
import BreadcrumbBar from './components/ui/BreadcrumbBar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DateSections from './pages/DateSections.jsx';
import StudyMode from './pages/StudyMode.jsx';
import TestMode from './pages/TestMode.jsx';
import TestReview from './pages/TestReview.jsx';
import PerformanceAnalysis from './pages/PerformanceAnalysis.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import ManageQuestions from './pages/ManageQuestions.jsx';
import Settings from './pages/Settings.jsx';
import IntroVideoOverlay from './components/ui/IntroVideoOverlay.jsx';

import {
  getQuestions,
  saveQuestions,
  getStudySessions,
  markStudyCompleted,
  getTestHistory,
  saveTestAttempt,
  getBookmarks,
  toggleBookmark as storageToggleBookmark,
  getSettings,
  saveSettings,
  getTheme,
  setTheme as storageSetTheme,
  resetQuestionsToDefault,
  resetAllPlatformData
} from './utils/storage.js';

export default function App() {
  const [questions, setQuestionsState] = useState(() => getQuestions());
  const [studySessions, setStudySessions] = useState(() => getStudySessions());
  const [testHistory, setTestHistory] = useState(() => getTestHistory());
  const [bookmarks, setBookmarks] = useState(() => getBookmarks());
  const [settings, setSettingsState] = useState(() => getSettings());
  const [theme, setThemeState] = useState(() => getTheme());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntroVideo, setShowIntroVideo] = useState(true);

  const [activeView, setActiveView] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState(null);
  const [settingsSectionDate, setSettingsSectionDate] = useState(null);
  const [activeReviewTest, setActiveReviewTest] = useState(null);

  // Active exam exit guard
  const [showExitExamModal, setShowExitExamModal] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    storageSetTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleNavigate = (targetView, date = null) => {
    if (activeView === 'test' && targetView !== 'test') {
      setPendingNav({ view: targetView, date });
      setShowExitExamModal(true);
      return;
    }

    if (targetView === 'settings_all') {
      setSettingsSectionDate(null);
      setActiveView('settings');
    } else {
      if (date) setSelectedDate(date);
      setActiveView(targetView);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmExitExam = () => {
    setShowExitExamModal(false);
    if (pendingNav) {
      if (pendingNav.date) setSelectedDate(pendingNav.date);
      setActiveView(pendingNav.view);
      setPendingNav(null);
    } else {
      setActiveView('dates');
    }
    setMobileMenuOpen(false);
  };

  const handleSmartBack = () => {
    if (activeView === 'test') {
      handleNavigate('dates');
      return;
    }
    if (activeView === 'study' || activeView === 'test_config') {
      setActiveView('dates');
    } else if (activeView === 'test_review') {
      setActiveView('history');
    } else if (activeView === 'settings' && settingsSectionDate) {
      setSettingsSectionDate(null);
    } else {
      setActiveView('dashboard');
    }
  };

  const handleUpdateQuestions = (newQ) => {
    setQuestionsState(newQ);
    saveQuestions(newQ);
  };

  const handleAddQuestions = (newQuestionsList) => {
    const updated = [...newQuestionsList, ...questions];
    handleUpdateQuestions(updated);
  };

  const handleDeleteQuestion = (questionId) => {
    const updated = questions.filter(q => q.id !== questionId);
    handleUpdateQuestions(updated);
  };

  const handleDeleteSection = (dateToDelete) => {
    const updated = questions.filter(q => q.date !== dateToDelete);
    handleUpdateQuestions(updated);
    const nextSessions = { ...studySessions };
    delete nextSessions[dateToDelete];
    setStudySessions(nextSessions);
  };

  const handleToggleBookmark = (id) => {
    const updated = storageToggleBookmark(id);
    setBookmarks(updated);
  };

  const handleStudyFinish = (date, count) => {
    const sessions = markStudyCompleted(date, count);
    setStudySessions({ ...sessions });
  };

  const handleTestFinish = (testResult) => {
    const updated = saveTestAttempt(testResult);
    setTestHistory(updated);
    setActiveReviewTest(testResult);
    setActiveView('test_review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Summaries
  const dateSummaries = useMemo(() => {
    const map = {};
    questions.forEach(q => {
      if (!map[q.date]) {
        map[q.date] = { date: q.date, count: 0, subjects: new Set() };
      }
      map[q.date].count++;
      if (q.subject) map[q.date].subjects.add(q.subject);
    });

    return Object.keys(map).sort().reverse().map(date => {
      const item = map[date];
      const testsForDate = testHistory.filter(t => t.date === date);
      const bestScore = testsForDate.length > 0 
        ? Math.max(...testsForDate.map(t => t.percentage)) 
        : null;
      return {
        date,
        count: item.count,
        subjects: Array.from(item.subjects).join(', '),
        isStudied: !!studySessions[date],
        isTested: testsForDate.length > 0,
        bestScore,
        testsCount: testsForDate.length
      };
    });
  }, [questions, studySessions, testHistory]);

  const stats = useMemo(() => {
    const totalQ = questions.length;
    const totalStudies = Object.keys(studySessions).length;
    const totalTests = testHistory.length;
    const avgScore = totalTests > 0 
      ? (testHistory.reduce((acc, t) => acc + (t.percentage || 0), 0) / totalTests).toFixed(1)
      : 0;
    const highestScore = totalTests > 0 
      ? Math.max(...testHistory.map(t => t.percentage || 0)).toFixed(1)
      : 0;
    const totalCorrect = testHistory.reduce((acc, t) => acc + (t.correct || 0), 0);
    const totalAttempted = testHistory.reduce((acc, t) => acc + (t.correct || 0) + (t.wrong || 0), 0);
    const accuracy = totalAttempted > 0 
      ? ((totalCorrect / totalAttempted) * 100).toFixed(1) 
      : 0;

    return { totalQ, totalStudies, totalTests, avgScore, highestScore, accuracy };
  }, [questions, studySessions, testHistory]);

  const getTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Dashboard';
      case 'dates': return 'Date-wise Questions';
      case 'history': return 'Study History';
      case 'study': return `Study Mode - ${selectedDate}`;
      case 'test': return `Examination - ${selectedDate}`;
      case 'test_review': return 'Test Result & Answer Review';
      case 'performance': return 'Performance Analysis';
      case 'bookmarks': return 'Bookmarks';
      case 'manage': return 'Storage & JSON Import';
      case 'settings': return settingsSectionDate ? `Section Review: ${settingsSectionDate}` : 'Settings & Review';
      default: return 'Daily Current Affairs';
    }
  };

  return (
    <div className="app-container">
      {/* Animated Intro Video Overlay */}
      {showIntroVideo && (
        <IntroVideoOverlay onComplete={() => setShowIntroVideo(false)} />
      )}

      <Sidebar 
        activeView={activeView} 
        setActiveView={(view) => {
          if (view === 'settings') setSettingsSectionDate(null);
          handleNavigate(view);
        }} 
        bookmarkCount={bookmarks.length} 
        dateCount={dateSummaries.length}
        historyCount={testHistory.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-wrapper">
        <Header 
          title={getTitle()}
          theme={theme}
          onToggleTheme={toggleTheme}
          onGoDashboard={() => handleNavigate('dashboard')}
          isHome={activeView === 'dashboard'}
          onToggleMobileMenu={() => setMobileMenuOpen(prev => !prev)}
        />

        <main className="content-area">
          <BreadcrumbBar 
            activeView={activeView}
            selectedDate={selectedDate}
            settingsSectionDate={settingsSectionDate}
            activeReviewTest={activeReviewTest}
            onNavigate={handleNavigate}
            onBack={handleSmartBack}
          />

          {activeView === 'dashboard' && (
            <div className="view-enter">
              <Dashboard 
                stats={stats}
                dateSummaries={dateSummaries}
                testHistory={testHistory}
                onBrowseSections={() => handleNavigate('dates')}
                onSelectDate={(date, mode) => {
                  setSelectedDate(date);
                  handleNavigate(mode === 'study' ? 'study' : 'test', date);
                }}
                onViewReview={(test) => {
                  setActiveReviewTest(test);
                  handleNavigate('test_review');
                }}
              />
            </div>
          )}

          {activeView === 'dates' && (
            <div className="view-enter">
              <DateSections 
                dateSummaries={dateSummaries}
                onSelectStudy={(date) => {
                  setSelectedDate(date);
                  handleNavigate('study', date);
                }}
                onSelectTest={(date) => {
                  setSelectedDate(date);
                  handleNavigate('test', date);
                }}
              />
            </div>
          )}

          {activeView === 'study' && (
            <div className="view-enter">
              <StudyMode 
                date={selectedDate}
                questions={questions.filter(q => q.date === selectedDate)}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onFinishStudy={(count) => handleStudyFinish(selectedDate, count)}
                onBack={() => handleNavigate('dates')}
              />
            </div>
          )}

          {activeView === 'test' && (
            <div className="view-enter">
              <TestMode 
                date={selectedDate}
                allQuestions={questions.filter(q => q.date === selectedDate)}
                settings={settings}
                onFinishTest={handleTestFinish}
                onCancel={() => handleNavigate('dates')}
              />
            </div>
          )}

          {activeView === 'test_review' && (
            <div className="view-enter">
              <TestReview 
                test={activeReviewTest}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onRetake={() => handleNavigate('test', activeReviewTest?.date)}
                onBack={() => handleNavigate('dashboard')}
              />
            </div>
          )}

          {activeView === 'performance' && (
            <div className="view-enter">
              <PerformanceAnalysis 
                stats={stats}
                testHistory={testHistory}
                dateSummaries={dateSummaries}
                onViewTest={(test) => {
                  setActiveReviewTest(test);
                  handleNavigate('test_review');
                }}
              />
            </div>
          )}

          {activeView === 'bookmarks' && (
            <div className="view-enter">
              <Bookmarks 
                bookmarks={bookmarks}
                allQuestions={questions}
                onToggleBookmark={handleToggleBookmark}
              />
            </div>
          )}

          {activeView === 'manage' && (
            <div className="view-enter">
              <ManageQuestions 
                questions={questions}
                onUpdateQuestions={handleUpdateQuestions}
                onResetDefaults={() => handleUpdateQuestions(resetQuestionsToDefault())}
              />
            </div>
          )}

          {activeView === 'settings' && (
            <div className="view-enter">
              <Settings 
                settings={settings}
                questions={questions}
                dateSummaries={dateSummaries}
                initialSectionDate={settingsSectionDate}
                onSaveSettings={(newSettings) => {
                  setSettingsState(newSettings);
                  saveSettings(newSettings);
                  alert('Settings saved successfully!');
                }}
                onAddQuestions={handleAddQuestions}
                onDeleteQuestion={handleDeleteQuestion}
                onDeleteSection={handleDeleteSection}
                onClearAllData={() => {
                  if (confirm('Are you sure you want to completely reset all data?')) {
                    resetAllPlatformData();
                    location.reload();
                  }
                }}
              />
            </div>
          )}
        </main>
      </div>

      {showExitExamModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header" style={{ color: 'var(--danger)' }}>
              ⚠️ Active Examination In Progress
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '10px' }}>
                You are currently in an active examination session. Navigating away will cancel your test and your answers will not be recorded in your history.
              </p>
              <p style={{ fontWeight: 600 }}>
                Are you sure you want to abandon this examination?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowExitExamModal(false)}>
                Continue Test
              </button>
              <button className="btn btn-danger" onClick={confirmExitExam}>
                Leave & Cancel Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
