# EduVoice — Student Feedback System (React 18 + Vite)

**Course:** Front End Engineering-II (`25CSE0203`) — Final Project  
**Team:** EduVoice-TeamCascade

---

## Key Features & Rubric Alignment

1. **100% React Architecture (SPA)**
   - Preserves the original `#loadingPage` splash screen, homepage (`Hero`, `Stats`, `About`, `HowItWorks`, `CTA`, `Footer`), and `#24483F` / `#F7F3EA` / `#C96A4A` theme.
   - Entire application converted to React functional components with semantic HTML5 and responsive CSS3.
2. **Compulsory Hooks & React Concepts**
   - `useState`, `useEffect`, `useRef` (auto-focus, debounce timers, toast timers, Escape key handlers), `useMemo`, `useCallback`, and `React.memo`.
   - **Global State Management**: Context API (`AuthContext`, `FeedbackContext`, `ToastContext`).
   - **Nested & Dynamic Routing** (`react-router-dom`): `/`, `/courses`, `/courses/:courseId`, `/voice-wall`, `/portal` (`/portal/history`, `/portal/analytics`), and `/admin` (`/admin/feedbacks`, `/admin/academics`, `/admin/users`).
   - **Code Splitting & Lazy Loading**: Route-level `React.lazy()` + `<Suspense>`.
3. **Images via Array (`src/data/galleryImages.js`)**
   - `CAMPUS_GALLERY_IMAGES` and `FACULTY_AVATAR_IMAGES` rendered dynamically via `.map()` with category filtering and lightbox modal preview.
4. **Promises & REST API Workflows (`src/services/`)**
   - `feedbackService.js` wraps Auth (with strict department/course lock), Feedback CRUD, Voice Wall upvoting/suggestions, Campus Polls voting, and Course/Faculty CRUD in explicit `Promise`s and `Promise.all`.
   - `apiService.js` provides REST `fetch` integration for external peer reviewer benchmarks inside the Admin directory alongside persisted Campus Polls.
5. **Admin Portal (`/admin`)**
   - Executive KPI cards, rating distribution & course-wise performance charts, faculty leaderboard, CSV/JSON export, feedback moderation (Pending / Reviewed / Resolved + official replies), Courses/Subjects/Faculty CRUD, and User management.

---

## Demo Credentials

- **Student Demo:** `student@university.edu` / `Student@123`
- **Admin Demo:** `admin@university.edu` / `Admin@123`
*(One-click quick-fill buttons are also available inside the Login modal.)*

---

## Commands

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest + React Testing Library suite
npm run build    # Create optimized production bundle in dist/
```
