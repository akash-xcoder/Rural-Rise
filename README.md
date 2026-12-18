<div align="center">
  <img src="public/assets/images/vidyanova-logo-transparent.png" alt="VidyaNova Logo" width="110" />
  <h1>VidyaNova</h1>
  <p><strong>Learning Today. Rising Tomorrow.</strong></p>
  <p>
    A lightweight, bilingual digital learning platform built for students and teachers in rural government schools (Grades 6–10).
  </p>

  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-Vanilla%20ES5%2F6-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="Vanilla JavaScript" />
    <img src="https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tests-22%20Passing-153B2D?style=flat-square" alt="22 Passing Unit Tests" />
    <img src="https://img.shields.io/badge/Theme-Light%20%26%20Dark%20Mode-D8F5A5?style=flat-square&labelColor=153B2D" alt="Light and Dark Mode" />
    <img src="https://img.shields.io/badge/Languages-English%20%7C%20Kannada-E8A83E?style=flat-square&labelColor=153B2D" alt="Bilingual Support" />
  </p>
</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Application Pages](#application-pages)
- [Demo Credentials](#demo-credentials)
- [Tech Stack & Architecture](#tech-stack--architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Testing & Quality Checks](#testing--quality-checks)
- [Client-Side Persistence (`localStorage`)](#client-side-persistence-localstorage)
- [Design System](#design-system)
- [Privacy & Limitations](#privacy--limitations)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [Contact](#contact)

---

## Overview

**VidyaNova** addresses common digital education barriers faced by rural government schools—limited access to structured resources, patchy connectivity, and language gaps—by delivering a fast-loading, browser-based platform engineered with **pure HTML5, CSS3, and Vanilla JavaScript**.

There are **zero runtime frontend frameworks or backend dependencies** required to use VidyaNova. Lesson completion, quiz marks, active sessions, and theme preferences persist locally in the browser, making it effortless to run offline, present in classrooms, or host on any static web server.

---

## Key Features

### For Students
- **Multi-Grade Curriculum (Grades 6–10):** Organized across 5 core subjects—**Mathematics**, **Science**, **Social Studies**, **English**, and **Kannada**.
- **YouTube IFrame Player API Integration:** Lessons play directly inside the Learning Hub via `new YT.Player(...)`. Completion is **automatically verified and locked** when a video reaches `YT.PlayerState.ENDED` (preventing manual tampering).
- **Bilingual Revision Notes (English & Kannada):** Low-bandwidth, text-first formula and summary cards with a built-in **Read Aloud (Text-to-Speech)** speaker control using the browser Web Speech API.
- **Timed Interactive Chapter Quizzes:** 5-question quizzes per chapter with a **30-second per-question countdown timer**, visual warning states, instant grading, and explanatory feedback.
- **Offline-Ready PDF Downloads:** Generates lightweight, client-side **PDF 1.4** subject summary study packs without external PDF libraries.
- **Private Personal Analytics:** On `analytics.html`, students see **only their own** video completion, quiz marks, overall progress, strongest subject, and direct resume links across all 5 subjects.

### For Teachers (Demo Mode)
- **Subject-Specific Teacher Login:** Pre-filled demo credentials automatically update when selecting a subject from the login modal dropdown.
- **Dedicated Teacher Dashboard:** Unlocks inside `analytics.html` after Teacher Login, merging the live student session with a realistic 7-student Grades 6–10 roster.
- **KPI Overview & Filtering:** Displays assigned faculty, total enrolled students, average video completion %, and average chapter quiz score with live **Switch Subject** and **Filter by Class** controls.
- **Performance Status Classification:** Automatically tags quiz scores as **Excellent (`80%+`)**, **On Track (`60–79%`)**, **Needs Help (`<60%`)**, or **Not Taken**.

### Accessibility & UX
- **Light & High-Contrast Dark Mode:** Defaults to Light Theme and persists preference across page loads via `localStorage` before first paint (no flash of unstyled theme).
- **Keyboard & Screen-Reader Ready:** Includes skip links, ARIA labels, live regions, progressbar roles, and `Escape` key closing for modals and menus.
- **Responsive Design:** Adapts cleanly across desktop (`1440px+`), tablet, and mobile (`390px`) viewports, converting data tables into stacked mobile cards.
- **Color-Coded Subject Badges & Motion:** Scannable subject pills with smooth card elevation transitions honoring `prefers-reduced-motion`.

---

## Application Pages

| Page | Path | Description |
| :--- | :--- | :--- |
| **Landing Page** | `index.html` | Hero overview, rural education challenges & solution narrative, feature cards with subject badges, 3-step onboarding, illustrative demo reach metrics, and login modal. |
| **Learning Hub** | `learning-hub.html` | Class & subject selector (supports `?class=` and `?subject=` query params), embedded YouTube lesson player, auto-tracked progress bar, bilingual quick notes with speech playback, offline PDF generator, and timed chapter quiz modal. |
| **Analytics** | `analytics.html` | Role-scoped analytics workspace. **Student Mode** displays only the active student's personal progress across all 5 subjects. **Teacher Mode** unlocks the full class roster and subject KPIs. |

---

## Demo Credentials

No backend setup or account registration is needed. Click **Login**, switch to the **Teacher Login** tab, and pick a subject to auto-fill credentials:

| Subject | Demo Teacher | Email | Password |
| :--- | :--- | :--- | :--- |
| **Mathematics** | Ramesh Kulkarni | `teacher.math@vidyanova.edu.in` | `vidyanova123` |
| **Science** | Sunita Rao | `teacher.science@vidyanova.edu.in` | `vidyanova123` |
| **Social Studies** | Prakash Gowda | `teacher.social@vidyanova.edu.in` | `vidyanova123` |
| **English** | Meera Nair | `teacher.english@vidyanova.edu.in` | `vidyanova123` |
| **Kannada** | Shivaraj Patil | `teacher.kannada@vidyanova.edu.in` | `vidyanova123` |

> **Student Mode:** Works immediately with no login required. Signing in optionally lets you customize your student profile name (default: `Aarav K.`).

---

## Tech Stack & Architecture

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| **Markup** | HTML5 | Semantic multi-page architecture (`index.html`, `learning-hub.html`, `analytics.html`) |
| **Styling** | CSS3 | Single modular stylesheet (`css/style.css`) with CSS Custom Properties for theming |
| **Logic** | Vanilla JavaScript | Modular `js/script.js` exposing pure helpers on `RuralRiseLogic` for direct unit testing |
| **Media & Speech** | YouTube IFrame Player API & Web Speech API | Video end-state detection (`YT.PlayerState.ENDED`) and browser-native read-aloud |
| **Dev & Build** | Vite & TypeScript (typecheck only) | Multi-page bundling and static asset copying via `vite.config.ts` |
| **Testing** | Node.js Test Runner (`node:test`) via `tsx` | 22 decoupled unit tests in `js/logic.test.mjs` |

---

## Project Structure

```text
.
├── index.html                        # Landing page & shared navigation/login modal
├── learning-hub.html                 # Interactive classes, videos, notes, PDF & quiz hub
├── analytics.html                    # Personal student analytics & teacher dashboard
├── css/
│   └── style.css                     # Complete design system, layouts & dark mode rules
├── js/
│   ├── script.js                     # Application logic + pure testable helpers
│   └── logic.test.mjs                # Node.js unit test suite (22 tests)
├── assets/
│   ├── icons/
│   │   └── ruralrise-logo.svg        # Legacy vector asset
│   └── images/
│       ├── hero-students.jpg         # Landing hero photograph
│       ├── about-classroom.jpg       # About section classroom photograph
│       └── learning-hub-study.jpg    # Video player ready-state cover
├── public/
│   └── assets/
│       └── images/
│           └── vidyanova-logo-transparent.png  # Primary transparent brand emblem & favicon
├── vite.config.ts                    # Multi-page Vite build & static directory copy plugin
├── tsconfig.json                     # TypeScript compiler config for lint checks
├── package.json                      # Project metadata, scripts & dev dependencies
├── metadata.json                     # Workspace metadata
└── README.md                         # Project documentation
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18.x` (required for Vite and `node:test`)
- **npm** `>= 9.x` (or `bun`)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build for production**
   ```bash
   npm run build
   ```
   The multi-page static output is generated in `dist/` and can be previewed locally with `npm run preview`.

> **Static Hosting Option:** Because VidyaNova's runtime uses pure HTML5, CSS3, and Vanilla JS, you can also deploy the built `dist/` folder directly to GitHub Pages, Netlify, Vercel, or Cloudflare Pages.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` (`0.0.0.0`). |
| `npm run build` | Builds all three HTML entry points and copies static assets into `dist/`. |
| `npm run preview` | Serves the production build locally for verification. |
| `npm run lint` | Runs TypeScript type verification (`tsc --noEmit`). |
| `npm run clean` | Removes build artifacts (`dist/`). |

---

## Testing & Quality Checks

Pure domain logic (validation, progress calculation, quiz grading, PDF generation, theme resolution, YouTube ID/state detection, timer formatting, speech script synthesis, student privacy analytics, and teacher KPI aggregation) is decoupled from the DOM and verified with **22 unit tests**.

Run the unit test suite:

```bash
npx tsx --test js/logic.test.mjs
```

Run build and typecheck together before opening a pull request:

```bash
npm run lint && npm run build
```

---

## Client-Side Persistence (`localStorage`)

All user state is stored locally in the browser using versioned keys:

| Key | Purpose |
| :--- | :--- |
| `ruralrise_theme_v1` | Stores the active theme (`light` or `dark`); defaults to `light`. |
| `ruralrise_completed_lessons_v1` | Array of lesson IDs completed via `YT.PlayerState.ENDED` (e.g., `c6-mathematics-1`). |
| `ruralrise_student_quiz_scores_v1` | Map of class-subject keys to saved quiz results (`{ score, total }`). |
| `ruralrise_student_profile_v1` | Active student display name, class, and email. |
| `ruralrise_auth_session_v1` | Active demo login session (`student` or `teacher` role and subject). |

> **Note:** Existing key prefixes are intentionally retained to preserve previously saved student progress across brand updates.

---

## Design System

VidyaNova uses an accessible, high-contrast nature-inspired palette designed for readability on mobile and classroom screens:

| Token | Color | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Forest Green** | ![#153B2D](https://img.shields.io/badge/-%20-153B2D?style=flat-square) | `#153B2D` | Primary headings, active states, navigation & buttons |
| **Fresh Lime** | ![#D8F5A5](https://img.shields.io/badge/-%20-D8F5A5?style=flat-square) | `#D8F5A5` | Primary accents, CTAs, dark-mode highlights & progress fills |
| **Soft Cream** | ![#F7F8F3](https://img.shields.io/badge/-%20-F7F8F3?style=flat-square) | `#F7F8F3` | Primary light-theme page canvas |
| **Warm Amber** | ![#E8A83E](https://img.shields.io/badge/-%20-E8A83E?style=flat-square) | `#E8A83E` | Highlights, timer warning state & status cues |
| **Charcoal Green** | ![#25352E](https://img.shields.io/badge/-%20-25352E?style=flat-square) | `#25352E` | Body typography and deep secondary surfaces |
| **White** | ![#FFFFFF](https://img.shields.io/badge/-%20-FFFFFF?style=flat-square) | `#FFFFFF` | Card surfaces and high-contrast light backgrounds |

---

## Privacy & Limitations

- **Frontend-Only Demonstration:** Authentication, teacher rosters, and reach statistics on the landing page are illustrative and run entirely client-side—no data is transmitted to a backend server.
- **Role-Based Privacy Separation:** Students browsing `analytics.html` can **only** view their own progress across subjects; peer records are strictly isolated inside Teacher Mode.
- **No Production Secrets:** Do not store real student PII or production credentials in this demo architecture without adding a secure backend, database, and proper server-side authentication.

---

## Contributing

Contributions are welcome! Please follow standard GitHub workflow practices:

1. **Fork** the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Follow Conventions:**
   - Keep UI code in **pure HTML5, CSS3, and Vanilla JavaScript** (no runtime frameworks).
   - Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
   - Add or update unit tests in `js/logic.test.mjs` for any pure logic changes.
3. **Verify Locally:**
   ```bash
   npx tsx --test js/logic.test.mjs && npm run lint && npm run build
   ```
4. **Open a Pull Request** with a clear summary, linked issue (if applicable), and desktop/mobile screenshots for UI changes.

---

## Roadmap

- [ ] Progressive Web App (PWA) service worker for full offline caching of pages and notes
- [ ] Optional backend integration for real multi-school teacher authentication & cloud sync
- [ ] Additional regional language packs (Hindi, Telugu, Tamil)
- [ ] Exportable CSV / PDF class reports in the Teacher Dashboard
- [ ] Automated end-to-end Playwright CI workflow via GitHub Actions

---

## Contact

- **Email:** `hello@vidyanova.edu.in`
- **Project Type:** Academic & Community Digital Education Initiative
- **Built With:** HTML5, CSS3 & Vanilla JavaScript

<div align="center">
  <sub>Made to help every rural learner study today and rise tomorrow.</sub>
</div>
