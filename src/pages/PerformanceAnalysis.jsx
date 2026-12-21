import React from 'react';

export default function PerformanceAnalysis({ stats, testHistory, dateSummaries, onViewTest }) {
  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header"><span>Average Score</span><span>📊</span></div>
          <div className="stat-value">{stats.avgScore}%</div>
          <div className="stat-subtext">Across {stats.totalTests} attempts</div>
        </div>
        <div className="stat-card">
          <div className="stat-header"><span>Highest Score</span><span>🏆</span></div>
          <div className="stat-value">{stats.highestScore}%</div>
          <div className="stat-subtext">Peak performance</div>
        </div>
        <div className="stat-card">
          <div className="stat-header"><span>Accuracy</span><span>⚡</span></div>
          <div className="stat-value">{stats.accuracy}%</div>
          <div className="stat-subtext">Correct vs Attempted</div>
        </div>
        <div className="stat-card">
          <div className="stat-header"><span>Tests Taken</span><span>✍️</span></div>
          <div className="stat-value">{stats.totalTests}</div>
          <div className="stat-subtext">Total mock attempts</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>Date-wise Test Performance</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Highest score per date section</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {dateSummaries.map(d => {
            const score = d.bestScore !== null ? d.bestScore : 0;
            return (
              <div key={d.date}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600 }}>{d.date} ({d.count} questions)</span>
                  <span>
                    {d.bestScore !== null ? (
                      <strong style={{ color: score >= 60 ? 'var(--success)' : 'var(--danger)' }}>{score}%</strong>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Not tested yet</span>
                    )}
                  </span>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: `${score}%`, 
                      backgroundColor: score >= 60 ? 'var(--success)' : 'var(--accent)' 
                    }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <span>Complete Test History</span>
        </div>
        {testHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            No tests attended yet. Take a test from any date section to see your analytics!
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Timestamp</th>
                  <th>Questions</th>
                  <th>Correct</th>
                  <th>Wrong</th>
                  <th>Marks</th>
                  <th>Percentage</th>
                  <th>Accuracy</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {testHistory.map(t => (
                  <tr key={t.id}>
                    <td><strong>{t.date}</strong></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(t.timestamp).toLocaleDateString()} {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                    <td>{t.totalQuestions}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{t.correct}</td>
                    <td style={{ color: 'var(--danger)', fontWeight: 600 }}>{t.wrong}</td>
                    <td>{t.marksObtained.toFixed(2)} / {t.totalMarks}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: t.percentage >= 60 ? 'var(--success)' : 'var(--danger)' }}>
                        {t.percentage}%
                      </span>
                    </td>
                    <td>{t.accuracy}%</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => onViewTest(t)}>
                        Review Answers
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

