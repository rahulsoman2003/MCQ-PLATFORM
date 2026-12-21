import React from 'react';

export default function Bookmarks({ bookmarks, allQuestions, onToggleBookmark }) {
  const bookmarkedQuestions = allQuestions.filter(q => bookmarks.includes(q.id));

  return (
    <div>
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Saved Bookmarks</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Review your saved questions with direct verified answers and explanations.
            </p>
          </div>
          <span className="question-tag">{bookmarkedQuestions.length} Questions Saved</span>
        </div>
      </div>

      {bookmarkedQuestions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '1.5rem', color: 'var(--accent)' }}>
            ⭐
          </div>
          <h3>No Bookmarked Questions Yet</h3>
          <p style={{ marginTop: '8px' }}>
            Click the "Bookmark" button during Study Mode or Test Review to save important questions for revision.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {bookmarkedQuestions.map((q, idx) => (
            <div key={q.id} className="card" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Question {idx + 1}</span>
                  <span className="question-tag">Date: {q.date}</span>
                  <span className="question-tag">{q.subject}</span>
                </div>
                <button 
                  className="btn btn-warning btn-sm"
                  onClick={() => onToggleBookmark(q.id)}
                  title="Remove bookmark"
                >
                  ⭐ Remove Bookmark
                </button>
              </div>

              <div style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '16px', lineHeight: 1.5 }}>
                {q.question}
              </div>

              <div className="answer-reveal-box">
                <div className="answer-reveal-header">
                  <span className="answer-badge">✓ Correct Answer</span>
                </div>
                <div className="answer-reveal-text">
                  {q.options[q.correctAnswer]}
                </div>
              </div>

              <div className="explanation-box">
                <div className="explanation-title">💡 Explanation:</div>
                <div className="explanation-text">{q.explanation}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
