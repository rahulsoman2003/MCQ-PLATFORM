import React, { useState } from 'react';

export default function TestReview({ test, bookmarks, onToggleBookmark, onRetake, onBack, onGoDashboard }) {
  const [filter, setFilter] = useState('all');

  if (!test) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <h3>No test result available to review.</h3>
        <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={onBack}>Back to History</button>
      </div>
    );
  }

  const minutes = Math.floor(test.timeTakenSeconds / 60);
  const seconds = test.timeTakenSeconds % 60;
  const formattedTime = `${minutes}m ${seconds}s`;

  const filteredReviews = test.answersReview.filter(r => {
    if (filter === 'correct') return r.isCorrect;
    if (filter === 'wrong') return r.isAnswered && !r.isCorrect;
    if (filter === 'unanswered') return !r.isAnswered;
    return true;
  });

  const correctPct = (test.correct / test.totalQuestions) * 100;
  const wrongPct = (test.wrong / test.totalQuestions) * 100;
  const unansweredPct = (test.unanswered / test.totalQuestions) * 100;

  return (
    <div>
      {/* Result Hero Banner */}
      <div className="result-hero view-enter">
        <div className="result-hero-content">
          <span className="result-hero-tag">Examination Summary</span>
          <h2 className="result-hero-title">
            {test.percentage >= 80 ? '🏆 Outstanding Performance!' : test.percentage >= 60 ? '🎯 Good Job! Keep Practicing' : '📚 Needs Practice & Review'}
          </h2>
          <p className="result-hero-subtitle">
            Section: <strong>{test.date}</strong> • Completed in <strong>{formattedTime}</strong> • {new Date(test.timestamp).toLocaleString()}
          </p>

          {/* Segmented Accuracy Bar */}
          <div style={{ marginTop: '16px', maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.9 }}>
              <span>Correct: {test.correct}</span>
              <span>Wrong: {test.wrong}</span>
              <span>Unanswered: {test.unanswered}</span>
            </div>
            <div className="segmented-bar">
              <div className="segmented-segment segmented-correct" style={{ width: `${correctPct}%` }}></div>
              <div className="segmented-segment segmented-wrong" style={{ width: `${wrongPct}%` }}></div>
              <div className="segmented-segment segmented-unanswered" style={{ width: `${unansweredPct}%` }}></div>
            </div>
          </div>
        </div>

        <div className="result-score-circle">
          <div className="result-score-value">{test.percentage}%</div>
          <div className="result-score-label">Score</div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card" style={{ borderLeft: '4px solid var(--accent)' }}>
          <div className="stat-header"><span>Marks Obtained</span><span className="stat-icon-badge">📊</span></div>
          <div className="stat-value">{test.marksObtained.toFixed(2)}</div>
          <div className="stat-subtext">Total possible: {test.totalMarks}</div>
        </div>

        <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-header"><span>Correct Answers</span><span className="stat-icon-badge" style={{ color: 'var(--success)', background: 'var(--success-bg)' }}>✓</span></div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{test.correct}</div>
          <div className="stat-subtext">Accuracy: {test.accuracy}%</div>
        </div>

        <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="stat-header"><span>Wrong Answers</span><span className="stat-icon-badge" style={{ color: 'var(--danger)', background: 'var(--danger-bg)' }}>✗</span></div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{test.wrong}</div>
          <div className="stat-subtext">Penalty: -{(test.wrong * 0.25).toFixed(2)}</div>
        </div>

        <div className="stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="stat-header"><span>Unanswered</span><span className="stat-icon-badge" style={{ color: 'var(--warning)', background: 'var(--warning-bg)' }}>⏱️</span></div>
          <div className="stat-value">{test.unanswered}</div>
          <div className="stat-subtext">Time taken: {formattedTime}</div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button 
              className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter('all')}
            >
              All Questions ({test.answersReview.length})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'correct' ? 'btn-success' : 'btn-outline'}`}
              onClick={() => setFilter('correct')}
            >
              Correct ({test.correct})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'wrong' ? 'btn-danger' : 'btn-outline'}`}
              onClick={() => setFilter('wrong')}
            >
              Wrong ({test.wrong})
            </button>
            <button 
              className={`btn btn-sm ${filter === 'unanswered' ? 'btn-warning' : 'btn-outline'}`}
              onClick={() => setFilter('unanswered')}
            >
              Unanswered ({test.unanswered})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-outline btn-sm" onClick={onRetake}>
              🔄 Retake Test
            </button>
            {onGoDashboard && (
              <button className="btn btn-primary btn-sm" onClick={onGoDashboard}>
                🏠 Back to Dashboard
              </button>
            )}
            <button className="btn btn-outline btn-sm" onClick={onBack}>
              ← Back to History
            </button>
          </div>
        </div>
      </div>

      {/* Question Breakdown List */}
      <div>
        {filteredReviews.map((r, idx) => {
          const isBookmarked = bookmarks.includes(r.id);
          let statusLabel = 'Unanswered';
          let statusClass = 'is-unanswered';
          let badgeStyle = { backgroundColor: 'var(--warning-bg)', color: 'var(--warning)', border: '1px solid var(--warning-border)' };

          if (r.isAnswered) {
            if (r.isCorrect) {
              statusLabel = 'Correct Answer';
              statusClass = 'is-correct';
              badgeStyle = { backgroundColor: 'var(--success-bg)', color: 'var(--success)', border: '1px solid var(--success-border)' };
            } else {
              statusLabel = 'Incorrect Answer';
              statusClass = 'is-wrong';
              badgeStyle = { backgroundColor: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger-border)' };
            }
          }

          return (
            <div key={r.id} className={`review-item ${statusClass}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Question {idx + 1}</span>
                  <span className="question-tag">{r.subject}</span>
                  <span style={{ ...badgeStyle, padding: '3px 8px', borderRadius: '4px', fontSize: '0.78rem', fontWeight: 700 }}>
                    {statusLabel}
                  </span>
                </div>
                <button 
                  className={`btn btn-sm ${isBookmarked ? 'btn-warning' : 'btn-outline'}`}
                  onClick={() => onToggleBookmark(r.id)}
                >
                  {isBookmarked ? '⭐ Bookmarked' : '☆ Bookmark'}
                </button>
              </div>

              <div style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '16px', lineHeight: 1.5 }}>
                {r.question}
              </div>

              <div className="options-list" style={{ marginBottom: '16px' }}>
                {r.options.map((opt, optIdx) => {
                  const isSelected = r.selectedAnswer === optIdx;
                  const isCorrect = r.correctAnswer === optIdx;

                  let itemClass = 'option-item';
                  if (isCorrect) itemClass += ' correct';
                  if (isSelected && !isCorrect) itemClass += ' wrong';

                  return (
                    <div key={optIdx} className={itemClass} style={{ cursor: 'default' }}>
                      <div className="option-key">{String.fromCharCode(65 + optIdx)}</div>
                      <div className="option-text">{opt}</div>
                      {isSelected && (
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, marginLeft: '8px', color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                          (Your Choice)
                        </span>
                      )}
                      {isCorrect && (
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)', marginLeft: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          ✓ Correct Answer
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="explanation-box">
                <div className="explanation-title">💡 Explanation:</div>
                <div className="explanation-text">{r.explanation}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
