import { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { COURSE_METADATA } from "../data/initialData.js";
import { getFacultyAvatar } from "../data/galleryImages.js";
import Footer from "../components/Footer.jsx";

function CourseDetailPage() {
  const { courseId } = useParams();
  const courseName = decodeURIComponent(courseId || "");
  const { courseData, feedbacks } = useFeedback();
  const { isAuthenticated, isAdmin, currentUser, openLoginModal } = useAuth();
  const navigate = useNavigate();

  const isOtherDepartment =
    isAuthenticated &&
    !isAdmin &&
    currentUser?.department &&
    currentUser.department !== courseName;

  const subjectsObj = courseData[courseName];

  const courseStats = useMemo(() => {
    const entries = feedbacks.filter((f) => f.course === courseName);
    const total = entries.length;
    const avg =
      total > 0
        ? (
            entries.reduce((s, f) => s + Number(f.rating || 0), 0) / total
          ).toFixed(1)
        : "–";
    return {
      entries: [...entries].reverse(),
      total,
      avg,
    };
  }, [feedbacks, courseName]);

  if (!subjectsObj) {
    return (
      <main className="ev-guard-page">
        <div className="ev-guard-card">
          <h2>Course Not Found</h2>
          <p>
            We couldn&apos;t find &ldquo;{courseName}&rdquo; in the current
            academic catalog.
          </p>
          <Link to="/courses" className="btn primary">
            ← Back to Courses
          </Link>
        </div>
      </main>
    );
  }

  const meta = COURSE_METADATA[courseName] || {
    code: "UNIV-100",
    department: "University Department",
    description: "Structured academic coursework and faculty mentorship.",
    credits: 20,
  };

  function handleQuickFeedback(subject = "", teacher = "") {
    const targetState = {
      preselected: { course: courseName, subject, teacher },
    };
    if (isAuthenticated) {
      navigate("/portal", { state: targetState });
    } else {
      openLoginModal("/portal");
    }
  }

  return (
    <main className="ev-subpage">
      <section className="ev-subpage-hero">
        <div className="ev-breadcrumb">
          <Link to="/courses">← All Courses</Link>
        </div>
        <span className="badge">{meta.code} • {meta.department}</span>
        <h1>
          {courseName} <span>Overview</span>
        </h1>
        <p>{meta.description}</p>

        <div className="ev-detail-stats">
          <div>
            <strong>{Object.keys(subjectsObj).length}</strong>
            <span>Subjects</span>
          </div>
          <div>
            <strong>{courseStats.total}</strong>
            <span>Total Reviews</span>
          </div>
          <div>
            <strong>{courseStats.avg}</strong>
            <span>Average Rating</span>
          </div>
          <div>
            <strong>{meta.credits}</strong>
            <span>Credits</span>
          </div>
        </div>
      </section>

      <section className="ev-subpage-content">
        <h2 className="ev-section-title">Subjects &amp; Assigned Faculty</h2>
        <div className="ev-subjects-grid">
          {Object.entries(subjectsObj).map(([subjectName, teachers]) => (
            <article key={subjectName} className="ev-subject-card">
              <h3>{subjectName}</h3>
              <div className="ev-faculty-list">
                {teachers.map((teacher) => {
                  const tReviews = courseStats.entries.filter(
                    (f) => f.teacher === teacher && f.subject === subjectName
                  );
                  const tAvg =
                    tReviews.length > 0
                      ? (
                          tReviews.reduce((s, f) => s + f.rating, 0) /
                          tReviews.length
                        ).toFixed(1)
                      : "New";
                  return (
                    <div key={teacher} className="ev-faculty-row">
                      <img
                        src={getFacultyAvatar(teacher)}
                        alt={teacher}
                        className="ev-faculty-avatar"
                      />
                      <div className="ev-faculty-info">
                        <strong>{teacher}</strong>
                        <small>
                          ★ {tAvg} ({tReviews.length} reviews)
                        </small>
                      </div>
                      <button
                        type="button"
                        className="ev-mini-cta"
                        disabled={isOtherDepartment}
                        title={
                          isOtherDepartment
                            ? `Restricted to ${courseName} students`
                            : `Rate ${teacher}`
                        }
                        onClick={() => handleQuickFeedback(subjectName, teacher)}
                      >
                        {isOtherDepartment ? "Locked" : "Rate"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        <h2 className="ev-section-title" style={{ marginTop: "42px" }}>
          Recent Anonymous Reviews for {courseName}
        </h2>
        {courseStats.entries.length === 0 ? (
          <div className="vp-empty" style={{ display: "flex" }}>
            <div className="vp-empty-icon">📝</div>
            <h3>No reviews yet for {courseName}</h3>
            <p>Be the first student to share anonymous feedback for this course.</p>
            <button
              type="button"
              className="btn primary"
              style={{ marginTop: "14px" }}
              onClick={() => handleQuickFeedback()}
            >
              Submit Feedback
            </button>
          </div>
        ) : (
          <div className="vp-list" style={{ display: "flex" }}>
            {courseStats.entries.slice(0, 6).map((entry) => (
              <div key={entry.id} className="vp-card">
                <div className="vp-card-header">
                  <div className="vp-card-meta">
                    <span className="vp-meta-pill vp-pill-sem">{entry.subject}</span>
                    <span className="vp-meta-pill vp-pill-group">{entry.teacher}</span>
                  </div>
                  <span className="vp-rating-text">★ {entry.rating} / 5</span>
                </div>
                <div className="vp-card-body">
                  <p className="vp-feedback-text">{entry.feedback}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}

export default CourseDetailPage;
