import React, { useState, useEffect } from 'react';

export default function StudyMode({ date, questions, bookmarks, onToggleBookmark, onFinishStudy, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState('next');
  const [isFinished, setIsFinished] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <h3>No questions available for this date.</h3>
        <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={onBack}>Go Back</button>
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(0, currentIndex), questions.length - 1);
  const q = questions[safeIndex] || questions[0];
  const isBookmarked = q ? bookmarks.includes(q.id) : false;
  const progressPercent = Math.round(((safeIndex + 1) / questions.length) * 100);

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setSlideDirection('next');
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsFinished(true);
      onFinishStudy(questions.length);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSlideDirection('prev');
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handlePaletteJump = (idx) => {
    if (idx === currentIndex) return;
    setSlideDirection(idx > currentIndex ? 'next' : 'prev');
    setCurrentIndex(idx);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key.toLowerCase() === 'b') onToggleBookmark(q.id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, q]);

  if (isFinished) {
    return (
      <div className="card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Study Session Completed!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          You have completed all {questions.length} questions for {date}. Your progress has been saved in LocalStorage.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn btn-outline" onClick={() => { setIsFinished(false); setCurrentIndex(0); }}>
            🔄 Review Again
          </button>
          <button className="btn btn-primary" onClick={onBack}>
            Done & Return to Sections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Progress Header */}
      <div className="card" style={{ padding: '16px 24px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="btn btn-outline btn-sm" onClick={onBack}>← Back</button>
            <span style={{ fontWeight: 600 }}>Date: {date}</span>
            <span className="question-tag">Study Mode</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Question {currentIndex + 1} of {questions.length} ({progressPercent}%)
          </div>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }}>
        <div className={`question-container ${slideDirection === 'next' ? 'question-slide-next' : 'question-slide-prev'}`} key={q ? q.id : currentIndex}>
          <div className="question-meta-bar">
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span className="question-tag">{q.subject}</span>
              {q.topic && <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>• {q.topic}</span>}
            </div>
            <button 
              className={`btn btn-sm ${isBookmarked ? 'btn-warning' : 'btn-outline'}`}
              onClick={() => onToggleBookmark(q.id)}
            >
              {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </button>
          </div>

          <div className="question-text">
            <span style={{ color: 'var(--accent)', marginRight: '8px' }}>Q{currentIndex + 1}.</span>
            {q.question}
          </div>

          {/* Correct Answer Display (No Multiple Choice Options in Study Mode) */}
          <div className="answer-reveal-box">
            <div className="answer-reveal-header">
              <span className="answer-badge">✓ Correct Answer</span>
            </div>
            <div className="answer-reveal-text">
              {q && q.options && q.options[q.correctAnswer] !== undefined ? q.options[q.correctAnswer] : (q && q.options ? q.options[0] : 'Not specified')}
            </div>
          </div>

          <div className="explanation-box">
            <div className="explanation-title">💡 Explanation</div>
            <div className="explanation-text">{q.explanation}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '28px' }}>
            <button 
              className="btn btn-outline" 
              onClick={handlePrev} 
              disabled={currentIndex === 0}
              style={{ opacity: currentIndex === 0 ? 0.5 : 1 }}
            >
              ← Previous
            </button>
            <button className="btn btn-primary" onClick={handleNext}>
              {currentIndex === questions.length - 1 ? 'Finish Study ✓' : 'Next Question →'}
            </button>
          </div>
        </div>

        <div>
          <div className="palette-container">
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Question Navigator</div>
            <div className="palette-grid">
              {questions.map((item, idx) => (
                <button
                  key={item.id}
                  className={`palette-btn ${idx === currentIndex ? 'current' : ''}`}
                  onClick={() => handlePaletteJump(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

