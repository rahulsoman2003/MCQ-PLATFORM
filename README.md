# Current Affairs - Date-wise MCQ Study and Test Platform

A modern, fast, professional web-based Multiple Choice Question (MCQ) study and examination platform.

**Key Highlights:**
- **Zero Backend / No Database:** All data runs locally in the browser with **HTML5 LocalStorage**.
- **Instant Launch:** Can be opened and run immediately in any browser by double-clicking `index.html` with zero installations or runtime required.
- **Full Modular React Architecture:** Source code is fully organized in `src/` (`components/`, `pages/`, `data/`, `utils/`, `styles/`).
- **No Date Required in Question JSON Files:** Easily choose the destination section in the UI (or import directly inside a section in Settings).
- **Study Mode Without Distracting Options:** Displays question, verified correct answer, and explanation for rapid learning.

---

## 🚀 Quick Start (Zero-Install Method)

1. Open your File Explorer and navigate to:
   ```
   C:\Users\Rahul\OneDrive\Documents\mcq-platform
   ```
2. Double-click **`index.html`** to launch the platform in Microsoft Edge, Google Chrome, Firefox, or Brave.
3. The platform will immediately start with curated date-wise questions (November 1–4, 2026), local storage persistence, test simulations, and performance dashboards.

---

## 🌟 Core Features & Modules

### 1. Date-wise Question Sections
- Browse questions organized by specific calendar dates (e.g., *November 1, 2, 3, 4, 2026*).
- Cards display question counts, topics, study status (`✓ Completed` / `Pending`), mock test attempt status, and personal best scores.
- One-click shortcuts to **Study**, **Take Test**, or **Review & Manage Questions** in Settings.

### 2. Study Mode (Option-Free Learning)
- **Direct Learning Interface:** Displays one question at a time.
- **No Multiple-Choice Options:** Focuses purely on learning by presenting the question, the direct **Verified Correct Answer** badge, and an **In-depth Explanation**.
- **Navigation Controls:** Previous/Next buttons, keyboard navigation (`←` / `→`), question palette for jumping directly to any question, and progress percentage.
- **Bookmarks:** Save important questions for rapid revision (shortcut: `B` or button).
- **Completion Summary:** Automatically marks the date section as studied and records it in LocalStorage.

### 3. Test Mode (Timed Examination Simulation)
- Simulates real competitive examinations.
- Displays all 4 multiple-choice options with answers **strictly hidden** during the test.
- **Question Navigation Palette:**
  - 🟢 **Answered**
  - 🟠 **Marked for Review**
  - ⚪ **Unanswered**
  - 🔵 **Currently Selected**
- **Configurable Countdown Timer:** Configurable test duration with auto-submit when time expires.
- **Negative Marking:** Optional deduction (-0.25 marks penalty per incorrect answer).
- **Confirmation Modal:** Prevents accidental test submissions.

### 4. Test Results & Answer Review
- Comprehensive scoring summary:
  - Total Questions & Marks
  - Correct Answers
  - Wrong Answers (with penalty deduction)
  - Unanswered Questions
  - Accuracy Percentage
  - Total Time Taken
- **Detailed Question-by-Question Review:**
  - View your chosen option alongside the verified correct answer.
  - Read detailed explanations for every question.
  - Filter answers by *All*, *Correct*, *Wrong*, or *Unanswered*.
  - Bookmark tricky questions right from the review screen.

### 5. Performance Analytics
- Date-wise score tracking with visual progress bars.
- Overall accuracy, average scores, and highest score tracking.
- Complete history table with direct links to review any past attempt.

### 6. Bookmarks Management
- Dedicated Bookmarks page to review all saved questions across all dates and subjects.
- Read full answers and explanations, or remove questions from bookmarks anytime.

### 7. Section Review, Question Management & JSON Import
Accessible from **Settings** or the **Manage Questions** tab:
- **Section-by-Section Review:** Choose any date section to inspect all its questions, options, correct answers, and explanations.
- **Delete Individual Question:** Delete specific unwanted questions from any date section.
- **Delete Entire Section:** Permanently delete an entire date section and its questions with confirmation.
- **Add Question Manually to Section:** Modal form pre-locked to the selected date section.
- **Upload JSON to Section:** Upload a JSON file or paste JSON text directly into that section.
- **No Date Required in JSON Files:** The platform lets you select the destination date section (or create a new date section). Questions in the JSON only need question text, options, and correctAnswer!
- **Topic is Completely Optional:** No validation or required topic.
- **File Upload & Drag-and-Drop:** Browse and select any `.json` file from your computer or drag it into the dropzone.

---

## 📋 Simplified Question JSON Schema

**Note:** `date` is **NOT** required in the JSON file. You select the target section in the platform UI. `topic` is completely optional.

```json
[
  {
    "question": "Which is the largest and deepest ocean on Earth?",
    "options": [
      "Atlantic Ocean",
      "Indian Ocean",
      "Pacific Ocean",
      "Arctic Ocean"
    ],
    "correctAnswer": 2,
    "explanation": "The Pacific Ocean is both the largest and deepest of Earth's oceanic divisions."
  },
  {
    "question": "Light year is a unit of which physical quantity?",
    "options": [
      "Time",
      "Distance",
      "Speed",
      "Intensity of Light"
    ],
    "correctAnswer": 1,
    "explanation": "A light-year is a unit of astronomical distance travelled by light in one year."
  }
]
```

Ready-to-test sample files:
- `public/sample_questions.json` (pure questions with no date)
- `public/sample_questions_without_topic.json` (questions with no topic or date)

---

## 💾 LocalStorage Persistence

The platform stores all state client-side in browser `localStorage`:
- `mcq_questions_v1`: Complete array of active MCQ questions.
- `mcq_study_sessions_v1`: Record of dates studied and completion timestamps.
- `mcq_test_history_v1`: Complete logs of past test attempts and detailed answer sheets.
- `mcq_bookmarks_v1`: Array of bookmarked question IDs.
- `mcq_settings_v1`: User test preferences (duration, negative marking penalty, randomization).
- `mcq_theme_v1`: User interface theme (`light` or `dark`).

To clear or reset data, use the **Reset Platform Data** section under **Settings**.

---

## 📁 Project Structure

```
mcq-platform/
├── index.html                                 # Zero-install standalone executable
├── package.json                               # Modular React package definition
├── README.md                                  # Documentation & user guide
├── public/
│   ├── sample_questions.json                  # Sample pure questions (no date required)
│   └── sample_questions_without_topic.json    # Sample questions without topic
└── src/
    ├── App.jsx                                # Main application component
    ├── main.jsx                               # React root renderer
    ├── components/
    │   └── layout/
    │       ├── Header.jsx                     # Navigation header & theme toggle
    │       └── Sidebar.jsx                    # Navigation sidebar
    ├── pages/
    │   ├── Dashboard.jsx                      # Overview statistics & recent activity
    │   ├── DateSections.jsx                   # Date cards with Study / Test options
    │   ├── StudyMode.jsx                      # Study mode without options (question + answer)
    │   ├── TestMode.jsx                       # Timed examination with palette & timer
    │   ├── TestReview.jsx                     # Detailed test result review
    │   ├── PerformanceAnalysis.jsx            # Score charts & history analytics
    │   ├── Bookmarks.jsx                      # Bookmarked question manager
    │   ├── ManageQuestions.jsx                # Destination section selector & JSON upload
    │   └── Settings.jsx                       # Section review, delete question/section, add/upload
    ├── data/
    │   └── initialQuestions.js                # Default question bank (Nov 1-4, 2026)
    ├── styles/
    │   └── index.css                          # Navy blue examination platform styles
    └── utils/
        └── storage.js                         # LocalStorage CRUD and backup utilities
```
