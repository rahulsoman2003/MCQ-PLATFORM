import React from 'react';
import { formatSectionDate } from '../utils/dateFormatter';

export default function Dashboard({ stats, dateSummaries, testHistory, onSelectDate, onViewReview, onBrowseSections }) {
  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div>
      {/* Welcome Banner - Exact Reference Design */}
      <div className="welcome-banner">
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>
            {todayStr}
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px', letterSpacing: '-0.3px' }}>
            Welcome to Daily Current Affairs
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: '680px', lineHeight: 1.5 }}>
            You have <strong>{stats.totalQ}</strong> current affairs questions across <strong>{dateSummaries.length}</strong> date sections ready for study and mock examination.
          </p>
        </div>
        {onBrowseSections && (
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button className="btn btn-primary" onClick={onBrowseSections}>
              📅 Explore Date Sections
            </button>
          </div>
        )}
      </div>

      {/* Six Statistics Cards in a Single Row on Desktop */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span>AVAILABLE QUESTIONS</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-light-teal)', color: 'var(--primary)' }}>📚</span>
          </div>
          <div className="stat-value">{stats.totalQ}</div>
          <div className="stat-subtext">Across {dateSummaries.length} sections</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>STUDY SESSIONS</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-soft-blue)', color: '#0284C7' }}>📖</span>
          </div>
          <div className="stat-value">{stats.totalStudies}</div>
          <div className="stat-subtext">Completed dates</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>TESTS ATTENDED</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-soft-amber)', color: 'var(--warning)' }}>✍️</span>
          </div>
          <div className="stat-value">{stats.totalTests}</div>
          <div className="stat-subtext">Mock attempts</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>AVERAGE SCORE</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-soft-green)', color: 'var(--success)' }}>🎯</span>
          </div>
          <div className="stat-value">{stats.avgScore}%</div>
          <div className="stat-subtext">Overall average</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>HIGHEST SCORE</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-soft-purple)', color: '#7C3AED' }}>🏆</span>
          </div>
          <div className="stat-value">{stats.highestScore}%</div>
          <div className="stat-subtext">Peak performance</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>ACCURACY</span>
            <span className="stat-icon-badge" style={{ backgroundColor: 'var(--bg-light-teal)', color: '#0D9488' }}>⚡</span>
          </div>
          <div className="stat-value">{stats.accuracy}%</div>
          <div className="stat-subtext">Correct / Attempted</div>
        </div>
      </div>

      {/* Date-wise Question Overview Container */}
      <div className="card">
        <div className="card-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--primary)', display: 'inline-flex' }}>📅</span>
            <span>Date-wise Question Overview</span>
          </div>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            Choose any date to Study or Take Test
          </span>
        </div>
        
        <div className="date-grid">
          {dateSummaries.map(d => {
            const dInfo = formatSectionDate(d.date);
            return (
              <div key={d.date} className="date-card">
                <div className="date-header">
                  <div>
                    <div className="date-title-highlight">{dInfo.main}</div>
                    <div className="date-year-small">{dInfo.year}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>{d.subjects}</div>
                  </div>
                  <span className="date-badge">{d.count} Questions</span>
                </div>

                <div className="date-meta">
                  <div className="status-row">
                    <span>Study Status:</span>
                    <span className={`status-tag ${d.isStudied ? 'status-completed' : 'status-pending'}`}>
                      {d.isStudied ? '✓ Completed' : 'Pending'}
                    </span>
                  </div>
                  <div className="status-row">
                    <span>Test Status:</span>
                    <span className={`status-tag ${d.isTested ? 'status-completed' : 'status-pending'}`}>
                      {d.isTested ? `✓ Taken (${d.testsCount}x)` : 'Not Taken'}
                    </span>
                  </div>
                  {d.bestScore !== null && (
                    <div className="status-row">
                      <span>Best Score:</span>
                      <strong style={{ color: 'var(--primary)', fontWeight: 700 }}>{d.bestScore}%</strong>
                    </div>
                  )}
                </div>

                <div className="date-actions">
                  <button className="btn btn-outline" onClick={() => onSelectDate(d.date, 'study')}>
                    📖 Study
                  </button>
                  <button className="btn btn-primary" onClick={() => onSelectDate(d.date, 'test')}>
                    ✍️ Take Test
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Tests Table */}
      {testHistory.length > 0 && (
        <div className="card">
          <div className="card-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: 'var(--primary)', display: 'inline-flex' }}>⏱️</span>
              <span>Recently Attended Tests</span>
            </div>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>Latest Attempts</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Submitted At</th>
                  <th>Questions</th>
                  <th>Correct</th>
                  <th>Wrong</th>
                  <th>Marks</th>
                  <th>Score %</th>
                  <th>Accuracy</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {testHistory.slice(0, 5).map(t => {
                  const tdInfo = formatSectionDate(t.date);
                  return (
                    <tr key={t.id}>
                      <td>
                        <div className="date-title-highlight" style={{ fontSize: '0.98rem' }}>{tdInfo.main}</div>
                        <div className="date-year-small">{tdInfo.year}</div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(t.timestamp).toLocaleDateString()} {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>{t.totalQuestions} Qs</td>
                      <td style={{ color: 'var(--success)', fontWeight: 700 }}>{t.correct}</td>
                      <td style={{ color: 'var(--danger)', fontWeight: 700 }}>{t.wrong}</td>
                      <td>{t.marksObtained.toFixed(2)}</td>
                      <td>
                        <span style={{ 
                          fontWeight: 800, 
                          color: t.percentage >= 60 ? 'var(--success)' : 'var(--danger)' 
                        }}>
                          {t.percentage}%
                        </span>
                      </td>
                      <td>{t.accuracy}%</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => onViewReview(t)}>
                          Review Answers
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
