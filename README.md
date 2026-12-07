# EduVoice — Student Feedback System

**Course:** Front End Engineering-II (`25CSE0203`) — Final Capstone Project  
**Team:** EduVoice-TeamCascade

EduVoice is a full-featured **React 18 + Vite** Student Feedback System designed to collect anonymous academic feedback, track faculty & course quality, and empower department coordinators with an interactive Admin Portal.

---

## Core Features

### 1. Public Homepage & Course Directory
- **Preserved Splash & Landing Page**: Custom loading screen, responsive `Navbar`, `Hero` preview card, live `Stats` bar, `About`, `How It Works`, `CTA`, and `Footer`.
- **Campus Showcase Gallery**: Interactive image gallery rendered dynamically from a JavaScript array (`CAMPUS_GALLERY_IMAGES`) with category filtering and lightbox modal preview.
- **Course & Faculty Directory (`/courses`, `/courses/:courseId`)**: Searchable course catalog with live rating summaries, assigned faculty avatars, and per-course feedback history.

### 2. Department-Restricted Authentication
- **Course / Department Lock**: Students select their enrolled course at registration and login (`@university.edu` domain validation). Cross-department submissions are blocked at both the UI and service layers.
- **Role-Based Access**: Separate **Student Portal** (`/portal`) and **Admin Portal** (`/admin`) protected by `ProtectedRoute`.

### 3. Student Portal (`/portal`)
- **Submit Feedback (`/portal`)**: Step-by-step Subject & Teacher selector (locked to the student's enrolled course), Semester & Group dropdowns, 1–5 star rating, multi-criteria sliders (*Concept Clarity*, *Class Interaction*, *Doubt Support*), quick highlight tags, and anonymous submission.
- **Feedback History (`/portal/history`)**: Debounced search, multi-filter (rating & status), sorting, pagination, inline edit, and delete with confirmation modal.
- **Student Analytics (`/portal/analytics`)**: Rating distribution bars and top-rated faculty leaderboard.

### 4. Student Voice Wall & Campus Polls (`/voice-wall`)
- **Improvement Wall**: Students propose and upvote (`▲`) campus/course improvements; admins can update statuses (`Under Review` → `Planned` → `Implemented`).
- **Campus Polls**: Interactive, topic-filterable student polls with live percentage bars persisted via Promises.

### 5. Admin Portal (`/admin`)
- **Overview & Reports (`/admin`)**: KPI cards, rating distribution & course-wise average charts, faculty leaderboard, and one-click **CSV / JSON** export.
- **Moderate Feedbacks (`/admin/feedbacks`)**: Filter, search, update status (`Pending` / `Reviewed` / `Resolved`), post official coordinator replies, or remove entries.
- **Courses & Faculty CRUD (`/admin/academics`)**: Add/remove courses, subjects, and faculty assignments in real time.
- **Users & Reviewers (`/admin/users`)**: Manage student account status, reset demo data, and sync external peer reviewer benchmarks.

---

## Technical Highlights & Rubric Alignment

| Requirement | Implementation |
| --- | --- |
| **React Hooks** | `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, `React.memo`, plus custom `useDebounce` hook |
| **Global State** | Context API (`AuthContext`, `FeedbackContext`, `ToastContext`) |
| **Routing** | `react-router-dom` with nested routes (`/portal/*`, `/admin/*`), dynamic routes (`/courses/:courseId`), and protected routes |
| **Images via Array** | `CAMPUS_GALLERY_IMAGES` & `FACULTY_AVATAR_IMAGES` in `src/data/galleryImages.js` |
| **Promises & Async** | Explicit `Promise` & `Promise.all` workflows in `src/services/feedbackService.js` + `fetch()` in `src/services/apiService.js` |
| **Optimization** | Route-level `React.lazy()` + `<Suspense>` code splitting & memoized selectors |
| **Testing** | Unit, integration, and UI tests with **Vitest** + **React Testing Library** |
| **Deployment** | `.env.example`, `vercel.json`, and `netlify.toml` SPA fallback configs |

---

## Project Structure

```text
src/
├── __tests__/          # Vitest + React Testing Library suite
├── components/         # Navbar, Hero, Stats, About, CampusGallery, AuthModals, etc.
├── context/            # AuthContext, FeedbackContext, ToastContext
├── data/               # Initial seeded data & image arrays
├── hooks/              # Custom hooks (useDebounce)
├── pages/              # HomePage, CoursesPage, CourseDetailPage, VoiceWallPage
│   ├── portal/         # StudentPortalLayout, Submit, History, Analytics
│   └── admin/          # AdminLayout, Overview, Feedbacks, Academics, Users
├── services/           # Promise-based storage & REST fetch services
└── styles/             # Modular React styles extending public/style1.css
```

---

## Demo Credentials

- **Student Demo:** `student@university.edu` / `Student@123` *(Enrolled: `B.E CSE`)*
- **Admin Demo:** `admin@university.edu` / `Admin@123` *(Role: `All Departments`)*  
*(One-click quick-fill buttons are also available inside the Login modal.)*

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run unit & UI tests
npm test

# 4. Build for production
npm run build
```
