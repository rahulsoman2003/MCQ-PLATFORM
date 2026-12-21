import React from 'react';
import { formatSectionDate } from '../utils/dateFormatter';

export default function DateSections({ dateSummaries, onSelectStudy, onSelectTest }) {
  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Choose a Date Section</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Each date represents a distinct question paper. Select <strong>Study Mode</strong> to learn with full answers and explanations, or <strong>Take Test</strong> to enter exam simulation.
        </p>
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
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>{d.subjects}</div>
                </div>
                <span className="date-badge">{d.count} Questions</span>
              </div>

            <div className="date-meta">
              <div className="status-row">
                <span>Study Mode:</span>
                <span className={`status-tag ${d.isStudied ? 'status-completed' : 'status-pending'}`}>
                  {d.isStudied ? '✓ Studied' : 'Pending'}
                </span>
              </div>
              <div className="status-row">
                <span>Test Mode:</span>
                <span className={`status-tag ${d.isTested ? 'status-completed' : 'status-pending'}`}>
                  {d.isTested ? `✓ Attempted (${d.testsCount})` : 'Not attempted'}
                </span>
              </div>
              {d.bestScore !== null && (
                <div className="status-row">
                  <span>Best Score:</span>
                  <strong style={{ color: 'var(--accent)' }}>{d.bestScore}%</strong>
                </div>
              )}
            </div>

            <div className="date-actions">
              <button className="btn btn-outline" onClick={() => onSelectStudy(d.date)}>
                📖 Study Mode
              </button>
              <button className="btn btn-primary" onClick={() => onSelectTest(d.date)}>
                ✍️ Take Test
              </button>
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
}

