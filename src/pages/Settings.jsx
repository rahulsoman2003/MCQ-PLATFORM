import React, { useState, useEffect, useMemo } from 'react';

export default function Settings({ 
  settings, 
  questions, 
  dateSummaries = [], 
  initialSectionDate = null, 
  onSaveSettings, 
  onAddQuestions,
  onDeleteQuestion, 
  onDeleteSection, 
  onClearAllData 
}) {
  const [form, setForm] = useState(settings);
  const [selectedSectionDate, setSelectedSectionDate] = useState(initialSectionDate || null);

  // Section Question Add Modals
  const [showManualModal, setShowManualModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [sectionUploadTab, setSectionUploadTab] = useState('upload'); // 'upload' | 'paste'
  const [sectionFileQuestions, setSectionFileQuestions] = useState(null);
  const [sectionFileName, setSectionFileName] = useState('');
  const [sectionUploadError, setSectionUploadError] = useState('');
  const [sectionUploadSuccess, setSectionUploadSuccess] = useState('');
  const [sectionPasteInput, setSectionPasteInput] = useState('');

  // Form for adding single question manually to this section
  const [manualQ, setManualQ] = useState({
    subject: 'General Knowledge',
    topic: '',
    question: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 0,
    explanation: ''
  });

  useEffect(() => {
    if (initialSectionDate) {
      setSelectedSectionDate(initialSectionDate);
    }
  }, [initialSectionDate]);

  const sectionQuestions = useMemo(() => {
    if (!selectedSectionDate || !questions) return [];
    return questions.filter(q => q.date === selectedSectionDate);
  }, [questions, selectedSectionDate]);

  // Manual add handler
  const handleManualAddSubmit = (e) => {
    e.preventDefault();
    if (!manualQ.question.trim() || !manualQ.optionA.trim() || !manualQ.optionB.trim()) {
      alert('Please enter question text and at least 2 options.');
      return;
    }
    const qObj = {
      id: Date.now(),
      date: selectedSectionDate, // Locked to this section!
      subject: manualQ.subject || 'General Knowledge',
      topic: manualQ.topic || '', // Optional
      question: manualQ.question.trim(),
      options: [
        manualQ.optionA.trim(),
        manualQ.optionB.trim(),
        manualQ.optionC.trim() || 'Option C',
        manualQ.optionD.trim() || 'Option D'
      ],
      correctAnswer: parseInt(manualQ.correctAnswer, 10),
      explanation: manualQ.explanation.trim() || 'No explanation provided.'
    };

    if (onAddQuestions) {
      onAddQuestions([qObj]);
    }
    setShowManualModal(false);
    setManualQ({
      subject: 'General Knowledge',
      topic: '',
      question: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 0,
      explanation: ''
    });
  };

  // Upload JSON to this section (Date NOT required in JSON!)
  const handleSectionFileSelect = (e) => {
    setSectionUploadError('');
    setSectionUploadSuccess('');
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.json')) {
      setSectionUploadError('Please select a valid .json file.');
      return;
    }

    setSectionFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error('JSON file must contain an array of question objects.');
        }
        parsed.forEach((item, index) => {
          // Date is NOT required in JSON! Auto-assigned to selectedSectionDate:
          item.date = selectedSectionDate;
          if (!item.question || typeof item.question !== 'string' || !item.question.trim()) {
            throw new Error(`Question at index ${index} is missing question text.`);
          }
          if (!Array.isArray(item.options) || item.options.length < 2) {
            throw new Error(`Question at index ${index} must have an "options" array with at least 2 choices.`);
          }
          let cAns = item.correctAnswer;
          if (typeof cAns === 'string') cAns = parseInt(cAns, 10);
          if (typeof cAns !== 'number' || isNaN(cAns) || cAns < 0 || cAns >= item.options.length) {
            throw new Error(`Question at index ${index} has an invalid "correctAnswer" index.`);
          }
          item.correctAnswer = cAns;
          item.topic = item.topic || '';
          item.subject = item.subject || 'General Knowledge';
          item.explanation = item.explanation || 'No explanation provided.';
        });

        const sanitized = parsed.map((item, idx) => ({
          ...item,
          id: item.id || (Date.now() + idx)
        }));

        setSectionFileQuestions(sanitized);
        setSectionUploadSuccess(`File "${file.name}" loaded with ${sanitized.length} questions for section "${selectedSectionDate}"! Click "Confirm & Add" below.`);
      } catch (err) {
        setSectionUploadError('Error parsing JSON: ' + err.message);
        setSectionFileQuestions(null);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmSectionFileAdd = () => {
    if (!sectionFileQuestions || sectionFileQuestions.length === 0) return;
    if (onAddQuestions) {
      onAddQuestions(sectionFileQuestions);
    }
    setSectionUploadSuccess(`Successfully added ${sectionFileQuestions.length} questions into section "${selectedSectionDate}"!`);
    setTimeout(() => {
      setShowUploadModal(false);
      setSectionFileQuestions(null);
      setSectionFileName('');
      setSectionUploadSuccess('');
    }, 1000);
  };

  const handleSectionPasteAdd = () => {
    setSectionUploadError('');
    setSectionUploadSuccess('');
    try {
      if (!sectionPasteInput.trim()) {
        throw new Error('Please paste JSON text.');
      }
      const parsed = JSON.parse(sectionPasteInput);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('JSON must contain an array of question objects.');
      }
      parsed.forEach((item, index) => {
        item.date = selectedSectionDate; // Auto-assigned!
        if (!item.question || typeof item.question !== 'string' || !item.question.trim()) {
          throw new Error(`Question at index ${index} is missing question text.`);
        }
        if (!Array.isArray(item.options) || item.options.length < 2) {
          throw new Error(`Question at index ${index} must have an "options" array with at least 2 choices.`);
        }
        let cAns = item.correctAnswer;
        if (typeof cAns === 'string') cAns = parseInt(cAns, 10);
        if (typeof cAns !== 'number' || isNaN(cAns) || cAns < 0 || cAns >= item.options.length) {
          throw new Error(`Question at index ${index} has an invalid "correctAnswer" index.`);
        }
        item.correctAnswer = cAns;
        item.topic = item.topic || '';
        item.subject = item.subject || 'General Knowledge';
        item.explanation = item.explanation || 'No explanation provided.';
      });

      const sanitized = parsed.map((item, idx) => ({
        ...item,
        id: item.id || (Date.now() + idx)
      }));

      if (onAddQuestions) {
        onAddQuestions(sanitized);
      }
      setSectionUploadSuccess(`Successfully added ${sanitized.length} questions into section "${selectedSectionDate}"!`);
      setSectionPasteInput('');
      setTimeout(() => {
        setShowUploadModal(false);
        setSectionUploadSuccess('');
      }, 1000);
    } catch (err) {
      setSectionUploadError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* SECTION MANAGER & QUESTION REVIEW CARD */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-title">
          <span>📁 Date Sections & Question Review</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Review questions by section • Add questions • Delete individual questions or entire sections
          </span>
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
          Select a date section below to review questions, add more questions (manually or via JSON upload), delete specific questions, or delete the entire question section.
        </p>

        {/* Section Selection Bar */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <select 
              className="form-select"
              value={selectedSectionDate || ''}
              onChange={(e) => setSelectedSectionDate(e.target.value || null)}
              style={{ fontWeight: 600 }}
            >
              <option value="">-- Choose Date Section ({dateSummaries.length} available) --</option>
              {dateSummaries.map(d => (
                <option key={d.date} value={d.date}>
                  {d.date} — ({d.count} questions) {d.isStudied ? '• Studied' : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedSectionDate && (
            <button 
              className="btn btn-outline btn-sm"
              onClick={() => setSelectedSectionDate(null)}
            >
              ← View All Sections
            </button>
          )}
        </div>

        {selectedSectionDate ? (
          <div>
            {/* Section Header with Actions */}
            <div style={{ 
              background: 'var(--primary-light)', 
              padding: '16px 20px', 
              borderRadius: 'var(--radius)', 
              marginBottom: '20px', 
              border: '1px solid var(--border)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    📅 Section Date: {selectedSectionDate}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {sectionQuestions.length} Questions currently in this section
                  </div>
                </div>

                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (confirm(`⚠️ DANGER: Are you sure you want to delete the ENTIRE section "${selectedSectionDate}" and all ${sectionQuestions.length} questions?\n\nThis cannot be undone.`)) {
                      onDeleteSection(selectedSectionDate);
                      setSelectedSectionDate(null);
                    }
                  }}
                >
                  🗑️ Delete Entire Section
                </button>
              </div>

              {/* Add Questions to this Section Actions */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: '12px' }}>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowManualModal(true)}
                >
                  ➕ Add Question Manually
                </button>
                <button 
                  className="btn btn-outline btn-sm"
                  style={{ background: 'var(--bg-card)' }}
                  onClick={() => {
                    setShowUploadModal(true);
                    setSectionUploadError('');
                    setSectionUploadSuccess('');
                    setSectionFileQuestions(null);
                    setSectionFileName('');
                  }}
                >
                  📁 Upload JSON to this Section
                </button>
              </div>
            </div>

            {/* List of Questions in Selected Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {sectionQuestions.map((q, idx) => (
                <div 
                  key={q.id}
                  style={{ 
                    border: '1px solid var(--border)', 
                    borderRadius: 'var(--radius-lg)', 
                    padding: '18px 20px',
                    backgroundColor: 'var(--bg-card)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '0.95rem' }}>Question {idx + 1}</span>
                      <span className="question-tag">{q.subject}</span>
                      {q.topic && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>• {q.topic}</span>}
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>(ID: #{q.id})</span>
                    </div>

                    {/* Delete Individual Question Button */}
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete Question #${idx + 1} from section ${selectedSectionDate}?\n\n"${q.question.substring(0, 90)}..."`)) {
                          onDeleteQuestion(q.id);
                        }
                      }}
                      title="Delete only this individual question"
                    >
                      🗑️ Delete Question
                    </button>
                  </div>

                  <div style={{ fontWeight: 600, fontSize: '1.05rem', lineHeight: 1.5, marginBottom: '14px' }}>
                    {q.question}
                  </div>

                  {/* Options Preview */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', marginBottom: '12px' }}>
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = optIdx === q.correctAnswer;
                      return (
                        <div 
                          key={optIdx} 
                          style={{ 
                            padding: '8px 12px', 
                            borderRadius: 'var(--radius)', 
                            border: '1px solid var(--border)',
                            fontSize: '0.88rem',
                            background: isCorrect ? 'var(--success-bg)' : 'transparent',
                            borderColor: isCorrect ? 'var(--success)' : 'var(--border)',
                            color: isCorrect ? 'var(--success)' : 'var(--text-main)',
                            fontWeight: isCorrect ? 600 : 400
                          }}
                        >
                          <strong>{String.fromCharCode(65 + optIdx)}:</strong> {opt} {isCorrect && '✓'}
                        </div>
                      );
                    })}
                  </div>

                  {/* Correct Answer Highlight */}
                  <div style={{ 
                    background: 'var(--success-bg)', 
                    borderLeft: '4px solid var(--success)', 
                    padding: '10px 14px', 
                    borderRadius: '0 var(--radius) var(--radius) 0', 
                    fontSize: '0.92rem', 
                    marginBottom: '8px' 
                  }}>
                    <strong style={{ color: 'var(--success)' }}>✓ Correct Answer: </strong>
                    <span style={{ fontWeight: 600 }}>{q.options[q.correctAnswer]}</span>
                  </div>

                  {q.explanation && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                      💡 <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}

              {sectionQuestions.length === 0 && (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  All questions in section {selectedSectionDate} have been deleted. You can add new questions using the buttons above or delete the empty section.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* All Sections Overview Table */
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Section Date</th>
                  <th>Total Questions</th>
                  <th>Study Status</th>
                  <th>Test Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {dateSummaries.map(d => (
                  <tr key={d.date}>
                    <td><strong>📅 {d.date}</strong></td>
                    <td>{d.count} Questions</td>
                    <td>
                      <span className={`status-tag ${d.isStudied ? 'status-completed' : 'status-pending'}`}>
                        {d.isStudied ? '✓ Studied' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-tag ${d.isTested ? 'status-completed' : 'status-pending'}`}>
                        {d.isTested ? `✓ Tested (${d.testsCount}x)` : 'Not tested'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button 
                          className="btn btn-outline btn-sm" 
                          onClick={() => setSelectedSectionDate(d.date)}
                          title="Review each question in this section"
                        >
                          🔍 Review Questions ({d.count})
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            if (confirm(`⚠️ Are you sure you want to permanently delete the entire section "${d.date}" and all ${d.count} questions?`)) {
                              onDeleteSection(d.date);
                            }
                          }}
                          title="Delete this entire section and its questions"
                        >
                          🗑️ Delete Section
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {dateSummaries.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No question sections available. Add a question or import a JSON file.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EXAMINATION SETTINGS CARD */}
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px' }}>
          Examination Default Rules
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '22px' }}>
          These settings configure default parameters across all timed mock examinations.
        </p>

        <div className="form-group">
          <label className="form-label">Default Test Duration (Minutes)</label>
          <input 
            type="number" 
            className="form-input" 
            value={form.testDurationMinutes} 
            min={1} 
            max={180}
            onChange={(e) => setForm({ ...form, testDurationMinutes: parseInt(e.target.value) || 10 })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Marks Per Question</label>
          <input 
            type="number" 
            step="0.5" 
            className="form-input" 
            value={form.marksPerQuestion} 
            onChange={(e) => setForm({ ...form, marksPerQuestion: parseFloat(e.target.value) || 1.0 })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Negative Mark Deduction per Wrong Answer</label>
          <input 
            type="number" 
            step="0.05" 
            className="form-input" 
            value={form.negativeMarkPenalty} 
            onChange={(e) => setForm({ ...form, negativeMarkPenalty: parseFloat(e.target.value) || 0.25 })}
          />
        </div>

        <div className="form-group">
          <label className="form-checkbox-label">
            <input 
              type="checkbox" 
              checked={form.enableNegativeMarking} 
              onChange={(e) => setForm({ ...form, enableNegativeMarking: e.target.checked })} 
            />
            Enable Negative Marking by Default
          </label>
        </div>

        <div className="form-group">
          <label className="form-checkbox-label">
            <input 
              type="checkbox" 
              checked={form.randomizeQuestions} 
              onChange={(e) => setForm({ ...form, randomizeQuestions: e.target.checked })} 
            />
            Randomize Question Order by Default
          </label>
        </div>

        <button 
          className="btn btn-primary" 
          style={{ marginTop: '12px' }}
          onClick={() => onSaveSettings(form)}
        >
          Save Preferences ✓
        </button>
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="card" style={{ border: '1px solid var(--danger-bg)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--danger)', marginBottom: '8px' }}>
          Reset Platform Data
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
          Clear all stored test history, completed study sessions, bookmarks, and questions from browser LocalStorage.
        </p>
        <button className="btn btn-danger btn-sm" onClick={onClearAllData}>
          Clear All LocalStorage Data
        </button>
      </div>

      {/* Modal: Add Question Manually to this Section */}
      {showManualModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              Add Question to Section: {selectedSectionDate}
            </div>
            <form onSubmit={handleManualAddSubmit}>
              <div style={{ background: 'var(--primary-light)', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '14px' }}>
                📅 Target Section: <strong>{selectedSectionDate}</strong>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.subject} 
                    onChange={(e) => setManualQ({ ...manualQ, subject: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Topic (Optional)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.topic} 
                    onChange={(e) => setManualQ({ ...manualQ, topic: e.target.value })}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea 
                  className="form-textarea" 
                  rows={3} 
                  value={manualQ.question} 
                  onChange={(e) => setManualQ({ ...manualQ, question: e.target.value })}
                  placeholder="Enter the question text..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Option A</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.optionA} 
                    onChange={(e) => setManualQ({ ...manualQ, optionA: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option B</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.optionB} 
                    onChange={(e) => setManualQ({ ...manualQ, optionB: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option C</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.optionC} 
                    onChange={(e) => setManualQ({ ...manualQ, optionC: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option D</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={manualQ.optionD} 
                    onChange={(e) => setManualQ({ ...manualQ, optionD: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Correct Answer</label>
                <select 
                  className="form-select" 
                  value={manualQ.correctAnswer} 
                  onChange={(e) => setManualQ({ ...manualQ, correctAnswer: e.target.value })}
                >
                  <option value="0">Option A</option>
                  <option value="1">Option B</option>
                  <option value="2">Option C</option>
                  <option value="3">Option D</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Explanation</label>
                <textarea 
                  className="form-textarea" 
                  rows={2} 
                  value={manualQ.explanation} 
                  onChange={(e) => setManualQ({ ...manualQ, explanation: e.target.value })}
                  placeholder="Explain why the answer is correct..."
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowManualModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Question to {selectedSectionDate}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Upload JSON directly to this Section */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              Upload JSON to Section: {selectedSectionDate}
            </div>

            <div style={{ background: 'var(--primary-light)', padding: '10px 14px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '14px' }}>
              🎯 All questions will automatically be assigned to <strong>{selectedSectionDate}</strong>.<br />
              💡 <strong>Date is not required</strong> in your JSON file. Topic is optional.
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <button 
                type="button" 
                className={`import-tab-btn ${sectionUploadTab === 'upload' ? 'active' : ''}`}
                onClick={() => setSectionUploadTab('upload')}
              >
                📁 Browse JSON File
              </button>
              <button 
                type="button" 
                className={`import-tab-btn ${sectionUploadTab === 'paste' ? 'active' : ''}`}
                onClick={() => setSectionUploadTab('paste')}
              >
                📝 Paste JSON Text
              </button>
            </div>

            {sectionUploadTab === 'upload' ? (
              <div>
                <label className="file-upload-dropzone">
                  <div style={{ fontSize: '2.2rem', marginBottom: '6px' }}>📂</div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--accent)' }}>
                    {sectionFileName ? `Selected: ${sectionFileName}` : 'Click here to choose JSON file'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Questions will be imported into {selectedSectionDate}
                  </div>
                  <input 
                    type="file" 
                    accept=".json" 
                    style={{ display: 'none' }}
                    onChange={handleSectionFileSelect} 
                  />
                </label>

                {sectionFileQuestions && (
                  <div style={{ marginTop: '12px' }}>
                    <button 
                      className="btn btn-primary"
                      onClick={handleConfirmSectionFileAdd}
                    >
                      Confirm & Add {sectionFileQuestions.length} Questions to {selectedSectionDate}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <textarea 
                  className="form-textarea"
                  rows={6}
                  value={sectionPasteInput}
                  onChange={(e) => setSectionPasteInput(e.target.value)}
                  placeholder='[
  {
    "question": "Sample question text?",
    "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "correctAnswer": 0,
    "explanation": "Explanation here..."
  }
]'
                  style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}
                />
                <button 
                  className="btn btn-primary btn-sm" 
                  style={{ marginTop: '10px' }}
                  onClick={handleSectionPasteAdd}
                >
                  Add Pasted Questions to {selectedSectionDate}
                </button>
              </div>
            )}

            {sectionUploadError && (
              <div style={{ marginTop: '10px', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}>
                ❌ {sectionUploadError}
              </div>
            )}
            {sectionUploadSuccess && (
              <div style={{ marginTop: '10px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>
                ✓ {sectionUploadSuccess}
              </div>
            )}

            <div className="modal-footer" style={{ marginTop: '16px' }}>
              <button 
                type="button" 
                className="btn btn-outline" 
                onClick={() => {
                  setShowUploadModal(false);
                  setSectionFileQuestions(null);
                  setSectionFileName('');
                  setSectionUploadError('');
                  setSectionUploadSuccess('');
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
