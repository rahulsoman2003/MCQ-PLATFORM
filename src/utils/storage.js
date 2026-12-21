import { INITIAL_QUESTIONS } from '../data/initialQuestions.js';

const STORAGE_KEYS = {
  QUESTIONS: 'mcq_questions_v1',
  STUDY_SESSIONS: 'mcq_study_sessions_v1',
  TEST_HISTORY: 'mcq_test_history_v1',
  BOOKMARKS: 'mcq_bookmarks_v1',
  SETTINGS: 'mcq_settings_v1',
  THEME: 'mcq_theme_v1'
};

const DEFAULT_SETTINGS = {
  testDurationMinutes: 10,
  randomizeQuestions: false,
  enableNegativeMarking: true,
  negativeMarkPenalty: 0.25, // 0.25 marks deducted for wrong answer
  marksPerQuestion: 1.0
};

// Safe JSON get/set
function getStoredItem(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

function setStoredItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

// QUESTIONS
export function getQuestions() {
  const stored = getStoredItem(STORAGE_KEYS.QUESTIONS, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    setStoredItem(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    return INITIAL_QUESTIONS;
  }
  return stored;
}

export function saveQuestions(questions) {
  setStoredItem(STORAGE_KEYS.QUESTIONS, questions);
}

export function resetQuestionsToDefault() {
  setStoredItem(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
  return INITIAL_QUESTIONS;
}

// STUDY SESSIONS
export function getStudySessions() {
  return getStoredItem(STORAGE_KEYS.STUDY_SESSIONS, {});
}

export function markStudyCompleted(date, totalQuestions) {
  const sessions = getStudySessions();
  sessions[date] = {
    completedAt: new Date().toISOString(),
    totalQuestions: totalQuestions,
    status: 'completed'
  };
  setStoredItem(STORAGE_KEYS.STUDY_SESSIONS, sessions);
  return sessions;
}

// TEST HISTORY
export function getTestHistory() {
  return getStoredItem(STORAGE_KEYS.TEST_HISTORY, []);
}

export function saveTestAttempt(attempt) {
  const history = getTestHistory();
  const newAttempt = {
    ...attempt,
    id: attempt.id || 'test_' + Date.now(),
    timestamp: attempt.timestamp || new Date().toISOString()
  };
  const updated = [newAttempt, ...history];
  setStoredItem(STORAGE_KEYS.TEST_HISTORY, updated);
  return updated;
}

// BOOKMARKS
export function getBookmarks() {
  return getStoredItem(STORAGE_KEYS.BOOKMARKS, []); // array of question IDs
}

export function toggleBookmark(questionId) {
  const bookmarks = getBookmarks();
  let updated;
  if (bookmarks.includes(questionId)) {
    updated = bookmarks.filter(id => id !== questionId);
  } else {
    updated = [...bookmarks, questionId];
  }
  setStoredItem(STORAGE_KEYS.BOOKMARKS, updated);
  return updated;
}

export function isBookmarked(questionId) {
  const bookmarks = getBookmarks();
  return bookmarks.includes(questionId);
}

// SETTINGS
export function getSettings() {
  const stored = getStoredItem(STORAGE_KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...stored };
}

export function saveSettings(settings) {
  setStoredItem(STORAGE_KEYS.SETTINGS, settings);
}

// THEME
export function getTheme() {
  return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
}

export function setTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

// BACKUP & RESTORE ALL DATA
export function exportAllData() {
  const payload = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    questions: getQuestions(),
    studySessions: getStudySessions(),
    testHistory: getTestHistory(),
    bookmarks: getBookmarks(),
    settings: getSettings()
  };
  return JSON.stringify(payload, null, 2);
}

export function importAllData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid JSON structure.');
    }
    if (data.questions && Array.isArray(data.questions)) {
      setStoredItem(STORAGE_KEYS.QUESTIONS, data.questions);
    }
    if (data.studySessions && typeof data.studySessions === 'object') {
      setStoredItem(STORAGE_KEYS.STUDY_SESSIONS, data.studySessions);
    }
    if (data.testHistory && Array.isArray(data.testHistory)) {
      setStoredItem(STORAGE_KEYS.TEST_HISTORY, data.testHistory);
    }
    if (data.bookmarks && Array.isArray(data.bookmarks)) {
      setStoredItem(STORAGE_KEYS.BOOKMARKS, data.bookmarks);
    }
    if (data.settings && typeof data.settings === 'object') {
      setStoredItem(STORAGE_KEYS.SETTINGS, data.settings);
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// RESET ALL LOCALSTORAGE
export function resetAllPlatformData() {
  localStorage.removeItem(STORAGE_KEYS.QUESTIONS);
  localStorage.removeItem(STORAGE_KEYS.STUDY_SESSIONS);
  localStorage.removeItem(STORAGE_KEYS.TEST_HISTORY);
  localStorage.removeItem(STORAGE_KEYS.BOOKMARKS);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
}

