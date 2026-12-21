import React, { useState, useEffect, useMemo } from 'react';

export default function TestMode({ date, allQuestions, settings, onFinishTest, onCancel }) {
  const examQuestions = useMemo(() => {
    let list = [...allQuestions];
    if (settings.randomizeQuestions) {
      list = list.sort(() => Math.random() - 0.5);
    }
    if (settings.questionCount && settings.questionCount < list.length) {
      list = list.slice(0, settings.questionCount);
    }
    return list;
  }, [allQuestions, settings]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState('next');
  const [userAnswers, setUserAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState(new Set());
  
  const totalSeconds = (settings.testDurationMinutes || 10) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const currentQ = examQuestions[currentIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examQuestions, userAnswers]);

  const handleSubmitExam = () => {
    const timeTakenSeconds = totalSeconds - secondsLeft;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const answersReview = examQuestions.map(q => {
      const selected = userAnswers[q.id];
      const isAnswered = selected !== undefined;
      const isCorrect = isAnswered && selected === q.correctAnswer;
      
      if (!isAnswered) unansweredCount++;
      else if (isCorrect) correctCount++;
      else wrongCount++;

      return {
        id: q.id,
        question: q.question,
        subject: q.subject,
        topic: q.topic,
        options: q.options,
        correctAnswer: q.correctAnswer,
        selectedAnswer: selected !== undefined ? selected : null,
        explanation: q.explanation,
        isCorrect,
        isAnswered
      };
    });

    const marksPerQ = settings.marksPerQuestion || 1.0;
    const penalty = settings.enableNegativeMarking ? (settings.negativeMarkPenalty || 0.25) : 0;
    const totalMarks = examQuestions.length * marksPerQ;
    const marksObtained = Math.max(0, (correctCount * marksPerQ) - (wrongCount * penalty));
    const percentage = Math.round((marksObtained / totalMarks) * 100);
    const attempted = correctCount + wrongCount;
    const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;

    const result = {
      id: 'test_' + Date.now(),
      date,
      timestamp: new Date().toISOString(),
      totalQuestions: examQuestions.length,
      correct: correctCount,
      wrong: wrongCount,
      unanswered: unansweredCount,
      totalMarks,
      marksObtained,
      percentage,
      accuracy,
      timeTakenSeconds,
      answersReview,
      settings
    };

    onFinishTest(result);
  };

  const handleNextQuestion = () => {
    if (currentIndex < examQuestions.length - 1) {
      setSlideDirection('next');
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setSlideDirection('prev');
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handlePaletteJump = (targetIdx) => {
    if (targetIdx === currentIndex) return;
    setSlideDirection(targetIdx > currentIndex ? 'next' : 'prev');
    setCurrentIndex(targetIdx);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') handleNextQuestion();
      if (e.key === 'ArrowLeft') handlePrevQuestion();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, examQuestions.length]);

  const handleSelectOption = (idx) => {
    setUserAnswers(prev => ({ ...prev, [currentQ.id]: idx }));
  };

  const toggleMarkForReview = () => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentQ.id)) next.delete(currentQ.id);
      else next.add(currentQ.id);
      return next;
    });
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isTimeWarning = secondsLeft < 120;
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div>
      <div className="card" style={{ padding: '14px 24px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontWeight: 700, fontSize: '1.05rem', marginRight: '12px' }}>
              Examination: {date}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Question {currentIndex + 1} of {examQuestions.length}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className={`timer-badge ${isTimeWarning ? 'warning' : ''}`}>
              ⏱️ {formattedTime}
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => setShowSubmitModal(true)}>
              Submit Test
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
        <div className={`question-container ${slideDirection === 'next' ? 'question-slide-next' : 'question-slide-prev'}`} key={currentQ.id}>
          <div className="question-meta-bar">
            <span className="question-tag">{currentQ.subject}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                className={`btn btn-sm ${markedForReview.has(currentQ.id) ? 'btn-warning' : 'btn-outline'}`}
                onClick={toggleMarkForReview}
              >
                {markedForReview.has(currentQ.id) ? '★ Marked for Review' : '☆ Mark for Review'}
              </button>
              {userAnswers[currentQ.id] !== undefined && (
                <button 
                  className="btn btn-outline btn-sm" 
                  onClick={() => setUserAnswers(prev => { const n = { ...prev }; delete n[currentQ.id]; return n; })}
                >
                  Clear Choice
                </button>
              )}
            </div>
          </div>

          <div className="question-text">
            <span style={{ color: 'var(--accent)', marginRight: '8px' }}>Q{currentIndex + 1}.</span>
            {currentQ.question}
          </div>

          <div className="options-list">
            {currentQ.options.map((opt, idx) => {
              const isSelected = userAnswers[currentQ.id] === idx;
              return (
                <div 
                  key={idx} 
                  className={`option-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(idx)}
                >
                  <div className="option-key">{String.fromCharCode(65 + idx)}</div>
                  <div>{opt}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '30px' }}>
            <button 
              className="btn btn-outline" 
              onClick={handlePrevQuestion}
              disabled={currentIndex === 0}
              style={{ opacity: currentIndex === 0 ? 0.5 : 1 }}
            >
              ← Previous
            </button>

            {currentIndex < examQuestions.length - 1 ? (
              <button className="btn btn-primary" onClick={handleNextQuestion}>
                Next Question →
              </button>
            ) : (
              <button className="btn btn-success" onClick={() => setShowSubmitModal(true)}>
                Final Review & Submit ✓
              </button>
            )}
          </div>
        </div>

        <div>
          <div className="palette-container">
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Question Palette</div>
            <div className="palette-grid">
              {examQuestions.map((q, idx) => {
                const isAnswered = userAnswers[q.id] !== undefined;
                const isReview = markedForReview.has(q.id);
                const isCurrent = idx === currentIndex;

                let statusClass = '';
                if (isAnswered) statusClass = 'answered';
                if (isReview) statusClass = 'review';
                if (isCurrent) statusClass += ' current';

                return (
                  <button
                    key={q.id}
                    className={`palette-btn ${statusClass}`}
                    onClick={() => handlePaletteJump(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="palette-legend">
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: 'var(--palette-answered)' }}></span>
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: 'var(--palette-review)' }}></span>
                <span>Marked for Review ({markedForReview.size})</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{ backgroundColor: 'var(--palette-unanswered)' }}></span>
                <span>Unanswered ({examQuestions.length - answeredCount})</span>
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <button className="btn btn-danger" style={{ width: '100%' }} onClick={() => setShowSubmitModal(true)}>
                Submit Test Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSubmitModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">Confirm Test Submission</div>
            <div className="modal-body">
              <p style={{ marginBottom: '12px' }}>Are you sure you want to finalize and submit your test?</p>
              <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '8px' }}>
                <div>• Total Questions: <strong>{examQuestions.length}</strong></div>
                <div>• Answered: <strong style={{ color: 'var(--success)' }}>{answeredCount}</strong></div>
                <div>• Unanswered: <strong style={{ color: 'var(--danger)' }}>{examQuestions.length - answeredCount}</strong></div>
                <div>• Time Left: <strong>{formattedTime}</strong></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowSubmitModal(false)}>Continue Test</button>
              <button className="btn btn-primary" onClick={handleSubmitExam}>Yes, Submit Test ✓</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

