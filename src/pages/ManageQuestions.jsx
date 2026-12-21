import React, { useState, useMemo } from 'react';

export default function ManageQuestions({ questions, onUpdateQuestions, onResetDefaults }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Import states
  const [importTab, setImportTab] = useState('upload'); // 'upload' | 'paste'
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  const subjects = useMemo(() => Array.from(new Set(questions.map(q => q.subject).filter(Boolean))), [questions]);
  const dates = useMemo(() => Array.from(new Set(questions.map(q => q.date).filter(Boolean))).sort().reverse(), [questions]);

  // Destination Section Selector (NO DATE REQUIRED IN JSON)
  const [targetSectionChoice, setTargetSectionChoice] = useState(dates[0] || new Date().toISOString().split('T')[0]);
  const [newSectionDateInput, setNewSectionDateInput] = useState(new Date().toISOString().split('T')[0]);
  const [newSectionNameInput, setNewSectionNameInput] = useState('');

  const getDestinationSection = () => {
    if (targetSectionChoice === '__CUSTOM_NEW__') return newSectionDateInput;
    if (targetSectionChoice === '__CUSTOM_NAME__') return newSectionNameInput.trim();
    return targetSectionChoice;
  };

  // Shared Question Validator - DATE IS NOT REQUIRED IN JSON, TOPIC IS FULLY OPTIONAL
  const processQuestionsArray = (parsed, targetDate) => {
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Question data must be a non-empty array: [ { ... }, { ... } ]');
    }

    const destinationDate = targetDate || new Date().toISOString().split('T')[0];

    parsed.forEach((item, index) => {
      // Date is NOT required in the JSON file. Automatically assigned to targetDate:
      item.date = targetDate || item.date || destinationDate;

      // Question text is required
      if (!item.question || typeof item.question !== 'string' || !item.question.trim()) {
        throw new Error(`Question at index ${index} is missing "question" text.`);
      }
      // Options array with at least 2 choices
      if (!Array.isArray(item.options) || item.options.length < 2) {
        throw new Error(`Question at index ${index} must have an "options" array with at least 2 choices.`);
      }
      // Correct answer index
      let cAns = item.correctAnswer;
      if (typeof cAns === 'string') cAns = parseInt(cAns, 10);
      if (typeof cAns !== 'number' || isNaN(cAns) || cAns < 0 || cAns >= item.options.length) {
        throw new Error(`Question at index ${index} has an invalid "correctAnswer" index (0 to ${item.options.length - 1}).`);
      }
      item.correctAnswer = cAns;

      // Topic is completely optional
      item.topic = item.topic || '';
      item.subject = item.subject || 'General Knowledge';
      item.explanation = item.explanation || 'No explanation provided.';
    });

    return parsed.map((item, idx) => ({
      ...item,
      id: item.id || (Date.now() + idx)
    }));
  };

  // File Upload Handler (FileReader)
  const handleFileUpload = (e) => {
    setImportError('');
    setImportSuccess('');
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.json')) {
      setImportError('Please select a valid .json file.');
      return;
    }

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const destinationDate = getDestinationSection();
        const sanitized = processQuestionsArray(parsed, destinationDate);
        setUploadedFile(sanitized);
        if (destinationDate) {
          setImportSuccess(`Loaded "${file.name}" with ${sanitized.length} questions for section "${destinationDate}". Click "Confirm & Import Questions" below.`);
        } else {
          setImportSuccess(`Loaded "${file.name}" with ${sanitized.length} questions. Enter a section name above, then click "Confirm & Import Questions".`);
        }
      } catch (err) {
        setImportError('Invalid JSON file: ' + err.message);
        setUploadedFile(null);
      }
    };
    reader.onerror = () => {
      setImportError('Failed to read file from disk.');
      setUploadedFile(null);
    };
    reader.readAsText(file);
  };

  const handleConfirmFileUpload = () => {
    if (!uploadedFile || uploadedFile.length === 0) {
      setImportError('No valid questions to import.');
      return;
    }
    const dest = getDestinationSection();
    if (!dest) {
      setImportError('Please enter a section name before importing.');
      return;
    }
    const questionsWithSection = uploadedFile.map(q => ({ ...q, date: dest }));
    onUpdateQuestions([...questionsWithSection, ...questions]);
    setImportSuccess(`Successfully imported ${questionsWithSection.length} questions into section "${dest}"!`);
    setTargetSectionChoice(dest);
    setNewSectionNameInput('');
    setUploadedFile(null);
    setUploadedFileName('');
  };

  // Form state for adding new question
  const [newQ, setNewQ] = useState({
    date: new Date().toISOString().split('T')[0],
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

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = searchTerm === '' || 
      q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.options.some(o => o.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSubject = filterSubject === 'all' || q.subject === filterSubject;
    const matchesDate = filterDate === 'all' || q.date === filterDate;
    return matchesSearch && matchesSubject && matchesDate;
  });

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQ.question.trim() || !newQ.optionA.trim() || !newQ.optionB.trim()) {
      alert('Please fill in the question and at least two options.');
      return;
    }

    const questionObj = {
      id: Date.now(),
      date: newQ.date,
      subject: newQ.subject,
      topic: newQ.topic || '', // Optional
      question: newQ.question.trim(),
      options: [
        newQ.optionA.trim(),
        newQ.optionB.trim(),
        newQ.optionC.trim() || 'Option C',
        newQ.optionD.trim() || 'Option D'
      ],
      correctAnswer: parseInt(newQ.correctAnswer, 10),
      explanation: newQ.explanation.trim() || 'No explanation provided.'
    };

    onUpdateQuestions([questionObj, ...questions]);
    setShowAddModal(false);
    setNewQ({
      date: new Date().toISOString().split('T')[0],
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

  const handleDeleteQuestion = (id) => {
    if (confirm('Are you sure you want to delete this question?')) {
      onUpdateQuestions(questions.filter(q => q.id !== id));
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mcq_questions_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportPastedJSON = () => {
    setImportError('');
    setImportSuccess('');

    try {
      if (!jsonInput.trim()) {
        throw new Error('Please paste valid JSON text into the area below.');
      }

      const parsed = JSON.parse(jsonInput);
      const destinationDate = getDestinationSection();
      if (!destinationDate) {
        throw new Error('Please enter a section name before importing.');
      }
      const sanitized = processQuestionsArray(parsed, destinationDate);

      onUpdateQuestions([...sanitized, ...questions]);
      setImportSuccess(`Successfully imported ${sanitized.length} questions into section "${destinationDate}"!`);
      setTargetSectionChoice(destinationDate);
      setNewSectionNameInput('');
      setJsonInput('');
    } catch (err) {
      setImportError(err.message);
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Question Management</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Manage questions, add single questions, or import date-wise question sets via JSON file upload or paste.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
              + Add Question
            </button>
            <button className="btn btn-outline btn-sm" onClick={handleExportJSON}>
              ⬇️ Export JSON
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => {
              if (confirm('Reset question bank to default initial questions? Custom added questions will be replaced.')) {
                onResetDefaults();
              }
            }}>
              🔄 Reset Defaults
            </button>
          </div>
        </div>
      </div>

      {/* JSON Import Card - File Upload & Paste Tabs */}
      <div className="card">
        <div className="card-title">
          <span>Import Date-wise Questions (JSON)</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date is NOT required in JSON • Questions only</span>
        </div>

        {/* Target Destination Section Selector */}
        <div style={{ background: 'var(--primary-light)', padding: '16px', borderRadius: 'var(--radius)', marginBottom: '18px', border: '1px solid var(--border)' }}>
          <label className="form-label" style={{ fontWeight: 700, marginBottom: '6px' }}>
            🎯 Select Section to add these questions into:
          </label>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select 
              className="form-select"
              value={targetSectionChoice}
              onChange={(e) => setTargetSectionChoice(e.target.value)}
              style={{ flex: 1, minWidth: '240px', fontWeight: 600 }}
            >
              <optgroup label="Existing Sections">
                {dates.map(d => (
                  <option key={d} value={d}>
                    Section: {d} ({questions.filter(q => q.date === d).length} questions)
                  </option>
                ))}
              </optgroup>
              <option value="__CUSTOM_NEW__">➕ Create New Date Section...</option>
              <option value="__CUSTOM_NAME__">✏️ Add Custom Section Name...</option>
            </select>

            {targetSectionChoice === '__CUSTOM_NEW__' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input 
                  type="date"
                  className="form-input"
                  value={newSectionDateInput}
                  onChange={(e) => setNewSectionDateInput(e.target.value)}
                  style={{ width: '170px' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(New Date)</span>
              </div>
            )}

            {targetSectionChoice === '__CUSTOM_NAME__' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '220px' }}>
                <input 
                  type="text"
                  className="form-input"
                  placeholder="e.g., Indian Polity, Mock Set 1..."
                  value={newSectionNameInput}
                  onChange={(e) => setNewSectionNameInput(e.target.value)}
                  style={{ flex: 1, minWidth: '180px' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>(Section Name)</span>
              </div>
            )}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            💡 <strong>Date is not required in the JSON file.</strong> All imported questions will be automatically placed into the selected section.
          </div>
        </div>

        {/* Import Mode Selector */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button 
            type="button"
            className={`import-tab-btn ${importTab === 'upload' ? 'active' : ''}`}
            onClick={() => { setImportTab('upload'); setImportError(''); setImportSuccess(''); }}
          >
            📁 Upload JSON File
          </button>
          <button 
            type="button"
            className={`import-tab-btn ${importTab === 'paste' ? 'active' : ''}`}
            onClick={() => { setImportTab('paste'); setImportError(''); setImportSuccess(''); }}
          >
            📝 Paste JSON Text
          </button>
        </div>

        {importTab === 'upload' ? (
          <div>
            <label className="file-upload-dropzone">
              <div style={{ fontSize: '2.4rem', marginBottom: '8px' }}>📂</div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--accent)' }}>
                {uploadedFileName ? `Selected File: ${uploadedFileName}` : 'Click here to Browse & Upload JSON File'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Choose any .json file from your computer containing questions
              </div>
              <input 
                type="file" 
                accept=".json" 
                style={{ display: 'none' }}
                onChange={handleFileUpload} 
              />
            </label>

            {uploadedFile && (
              <div style={{ marginTop: '14px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button 
                  className="btn btn-primary"
                  onClick={handleConfirmFileUpload}
                >
                  Confirm & Import ({uploadedFile.length} Questions)
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => { setUploadedFile(null); setUploadedFileName(''); setImportSuccess(''); }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ) : (
          <div>
            <textarea 
              className="form-textarea"
              rows={6}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='[
  {
    "question": "What is the capital of France?",
    "options": ["London", "Berlin", "Paris", "Rome"],
    "correctAnswer": 2,
    "explanation": "Paris is the capital of France."
  }
]'
              style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
            />
            <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary btn-sm" onClick={handleImportPastedJSON}>
                Import Pasted Questions
              </button>
            </div>
          </div>
        )}

        {importError && (
          <div style={{ marginTop: '12px', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}>
            ❌ {importError}
          </div>
        )}
        {importSuccess && (
          <div style={{ marginTop: '12px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>
            ✓ {importSuccess}
          </div>
        )}

        <div style={{ marginTop: '16px', background: 'var(--bg-main)', padding: '12px', borderRadius: 'var(--radius)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <strong>JSON Format Notice:</strong> 
          <ul style={{ margin: '6px 0 0 18px', lineHeight: 1.5 }}>
            <li><strong>Date is NOT needed</strong> in the JSON file. It will be assigned to whichever section you selected above.</li>
            <li><strong>Topic is completely optional</strong> — you do not need to provide a topic.</li>
            <li>Each object needs: <code>question</code>, <code>options</code> (array of strings), <code>correctAnswer</code> (0-3 index), and optional <code>explanation</code>.</li>
          </ul>
        </div>
      </div>

      {/* Filter and Question List Card */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Questions List ({filteredQuestions.length} of {questions.length})
          </h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              placeholder="Search questions or options..." 
              className="form-input" 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '220px' }}
            />
            <select 
              className="form-select" 
              value={filterDate} 
              onChange={(e) => setFilterDate(e.target.value)}
            >
              <option value="all">All Dates ({dates.length})</option>
              {dates.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select 
              className="form-select" 
              value={filterSubject} 
              onChange={(e) => setFilterSubject(e.target.value)}
            >
              <option value="all">All Subjects ({subjects.length})</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th style={{ width: '110px' }}>Date</th>
                <th style={{ width: '130px' }}>Subject</th>
                <th>Question & Options</th>
                <th style={{ width: '120px' }}>Answer</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuestions.map(q => (
                <tr key={q.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>#{q.id}</td>
                  <td><strong>{q.date}</strong></td>
                  <td>
                    <span className="question-tag">{q.subject}</span>
                    {q.topic && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{q.topic}</div>}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, marginBottom: '6px' }}>{q.question}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {q.options.map((opt, i) => (
                        <span key={i} style={{ marginRight: '10px' }}>
                          <strong>{String.fromCharCode(65 + i)}:</strong> {opt}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.85rem' }}>
                      {String.fromCharCode(65 + q.correctAnswer)}: {q.options[q.correctAnswer]}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteQuestion(q.id)}
                      title="Delete question"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredQuestions.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    No questions match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Single Question */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">Add New MCQ Question</div>
            <form onSubmit={handleAddQuestion}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Date (YYYY-MM-DD)</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={newQ.date} 
                    onChange={(e) => setNewQ({ ...newQ, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newQ.subject} 
                    onChange={(e) => setNewQ({ ...newQ, subject: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Topic (Optional - Not Required)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newQ.topic} 
                  onChange={(e) => setNewQ({ ...newQ, topic: e.target.value })}
                  placeholder="Optional (can leave blank)"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea 
                  className="form-textarea" 
                  rows={3} 
                  value={newQ.question} 
                  onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Option A</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newQ.optionA} 
                    onChange={(e) => setNewQ({ ...newQ, optionA: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option B</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newQ.optionB} 
                    onChange={(e) => setNewQ({ ...newQ, optionB: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option C</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newQ.optionC} 
                    onChange={(e) => setNewQ({ ...newQ, optionC: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Option D</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={newQ.optionD} 
                    onChange={(e) => setNewQ({ ...newQ, optionD: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Correct Answer</label>
                <select 
                  className="form-select" 
                  value={newQ.correctAnswer} 
                  onChange={(e) => setNewQ({ ...newQ, correctAnswer: e.target.value })}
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
                  value={newQ.explanation} 
                  onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
                  placeholder="Explain why the answer is correct..."
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
