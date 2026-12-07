import { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { COURSE_METADATA } from "../data/initialData.js";
import { useDebounce } from "../hooks/useDebounce.js";
import Footer from "../components/Footer.jsx";

function CoursesPage() {
  const { courseData, feedbacks } = useFeedback();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const searchInputRef = useRef(null);

  const coursesList = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return Object.keys(courseData)
      .map((name) => {
        const subjectsObj = courseData[name] || {};
        const subjects = Object.keys(subjectsObj);
        const teachersSet = new Set();
        subjects.forEach((sub) => {
          (subjectsObj[sub] || []).forEach((t) => teachersSet.add(t));
        });
        const courseFeedbacks = feedbacks.filter((f) => f.course === name);
        const avg =
          courseFeedbacks.length > 0
            ? (
                courseFeedbacks.reduce((s, f) => s + Number(f.rating || 0), 0) /
                courseFeedbacks.length
              ).toFixed(1)
            : "–";
        const meta = COURSE_METADATA[name] || {
          code: "UNIV-100",
          department: "University Department",
          description: "Structured undergraduate/postgraduate academic track.",
          credits: 20,
        };
        return {
          name,
          ...meta,
          subjectCount: subjects.length,
          teacherCount: teachersSet.size,
          feedbackCount: courseFeedbacks.length,
          avg,
          subjects,
        };
      })
      .filter((c) => {
        if (!query) return true;
        return (
          c.name.toLowerCase().includes(query) ||
          c.department.toLowerCase().includes(query) ||
          c.subjects.some((s) => s.toLowerCase().includes(query))
        );
      });
  }, [courseData, feedbacks, debouncedSearch]);

  return (
    <main className="ev-subpage">
      <section className="ev-subpage-hero">
        <span className="badge">📚 Course &amp; Faculty Directory</span>
        <h1>
          Explore Academic <span>Courses.</span>
        </h1>
        <p>
          Browse all active programs, view assigned faculty members, and inspect
          live anonymous rating summaries.
        </p>

        <div className="ev-search-bar">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by course, department, or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search courses"
          />
          {search && (
            <button
              type="button"
              className="vp-clear-btn"
              onClick={() => {
                setSearch("");
                searchInputRef.current?.focus();
              }}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      <section className="ev-subpage-content">
        {coursesList.length === 0 ? (
          <div className="vp-empty" style={{ display: "flex" }}>
            <div className="vp-empty-icon">🔍</div>
            <h3>No courses matched &ldquo;{debouncedSearch}&rdquo;</h3>
            <p>Try searching another course or subject name.</p>
          </div>
        ) : (
          <div className="ev-courses-grid">
            {coursesList.map((course) => (
              <article key={course.name} className="ev-course-card">
                <div className="ev-course-top">
                  <span className="vp-meta-pill vp-pill-course">
                    {course.code}
                  </span>
                  <span className="ev-rating-pill">
                    ★ {course.avg}
                  </span>
                </div>
                <h2>{course.name}</h2>
                <small className="ev-course-dept">{course.department}</small>
                <p>{course.description}</p>

                <div className="ev-course-metrics">
                  <span>{course.subjectCount} Subjects</span>
                  <span>{course.teacherCount} Faculty</span>
                  <span>{course.feedbackCount} Reviews</span>
                </div>

                <Link
                  to={`/courses/${encodeURIComponent(course.name)}`}
                  className="btn primary ev-course-btn"
                >
                  View Details &amp; Faculty →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}

export default CoursesPage;
