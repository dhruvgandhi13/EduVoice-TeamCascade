import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  FEEDBACK_TAGS,
  GROUPS,
  RATING_LABELS,
  SEMESTERS,
} from "../../data/initialData.js";
import { getFacultyAvatar } from "../../data/galleryImages.js";

function SubmitFeedbackPage() {
  const { currentUser, isAdmin } = useAuth();
  const { courseData, submitFeedback } = useFeedback();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const lockedCourse = !isAdmin ? currentUser?.department || "" : "";

  const [selected, setSelected] = useState({
    course: lockedCourse,
    subject: "",
    teacher: "",
  });
  const [semester, setSemester] = useState("");
  const [group, setGroup] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [criteria, setCriteria] = useState({
    clarity: 5,
    interaction: 5,
    support: 5,
  });
  const [selectedTags, setSelectedTags] = useState([]);
  const [feedbackText, setFeedbackText] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const textareaRef = useRef(null);

  // Enforce locked department for students, and allow preselection when valid
  useEffect(() => {
    const pre = location.state?.preselected;
    if (lockedCourse) {
      if (pre && pre.course === lockedCourse) {
        setSelected({
          course: lockedCourse,
          subject: pre.subject || "",
          teacher: pre.teacher || "",
        });
      } else {
        setSelected((prev) => ({
          course: lockedCourse,
          subject: prev.course === lockedCourse ? prev.subject : "",
          teacher: prev.course === lockedCourse ? prev.teacher : "",
        }));
      }
    } else if (pre && pre.course && courseData[pre.course]) {
      setSelected({
        course: pre.course,
        subject: pre.subject || "",
        teacher: pre.teacher || "",
      });
    }
  }, [location.state, courseData, lockedCourse]);

  // Determine step options
  let stepTitle = "Step 1: Select your course";
  let options = Object.keys(courseData);
  let isTeacherStep = false;

  if (selected.course && !selected.subject) {
    stepTitle = lockedCourse
      ? `Step 1 (${lockedCourse}): Select your subject`
      : "Step 2: Select the subject";
    options = Object.keys(courseData[selected.course] || {});
  } else if (selected.course && selected.subject && !selected.teacher) {
    stepTitle = lockedCourse
      ? "Step 2: Select the teacher"
      : "Step 3: Select the teacher";
    options = courseData[selected.course]?.[selected.subject] || [];
    isTeacherStep = true;
  } else if (selected.teacher) {
    stepTitle =
      "✓ Done! Now choose semester and group, rate and write your feedback.";
    options = [];
  }

  function chooseOption(name) {
    setFormError("");
    if (!selected.course) {
      setSelected({ course: name, subject: "", teacher: "" });
    } else if (!selected.subject) {
      setSelected((prev) => ({ ...prev, subject: name, teacher: "" }));
    } else {
      setSelected((prev) => ({ ...prev, teacher: name }));
    }
  }

  function goBackStep() {
    if (selected.teacher) {
      setSelected((prev) => ({ ...prev, teacher: "" }));
    } else if (selected.subject) {
      setSelected((prev) => ({ ...prev, subject: "" }));
    } else if (!lockedCourse) {
      setSelected({ course: "", subject: "", teacher: "" });
    }
  }

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function resetForm() {
    setSelected({ course: lockedCourse, subject: "", teacher: "" });
    setSemester("");
    setGroup("");
    setRating(0);
    setHoverRating(0);
    setCriteria({ clarity: 5, interaction: 5, support: 5 });
    setSelectedTags([]);
    setFeedbackText("");
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await submitFeedback({
        course: selected.course,
        subject: selected.subject,
        teacher: selected.teacher,
        semester,
        group,
        rating,
        criteria,
        tags: selectedTags,
        feedback: feedbackText,
        anonymous,
      });
      resetForm();
      showToast("Feedback submitted anonymously! Thank you.");
    } catch (err) {
      setFormError(err.message || "Could not submit feedback.");
      if (err.message?.toLowerCase().includes("10 characters")) {
        textareaRef.current?.focus();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const charCount = feedbackText.length;
  const counterColor =
    charCount > 900 ? "#C96A4A" : charCount > 700 ? "#b07d3a" : "#68736D";

  const canGoBack = lockedCourse ? Boolean(selected.subject) : Boolean(selected.course);

  return (
    <div>
      <div className="fb-hero-label">
        <span className="badge">📝 Anonymous Feedback Portal</span>
        <h1 className="fb-heading">
          Share Your <span>Feedback.</span>
        </h1>
        <p className="fb-subheading">
          Welcome, {currentUser?.name}! Your honest opinion helps improve teaching
          quality. No personal identity is stored with anonymous submissions.
        </p>
      </div>

      <form className="fb-form" onSubmit={handleSubmit} noValidate>
        {/* BOX 1: Academic Details */}
        <div className="fb-box fb-box-animate">
          <div className="fb-box-header">
            <div className="fb-box-icon">🎓</div>
            <div>
              <h2 className="fb-box-title">Academic Details</h2>
              <p className="fb-box-subtitle">
                {lockedCourse
                  ? `Locked to your enrolled course (${lockedCourse}) — pick subject & teacher`
                  : "Choose course, then subject, then teacher"}
              </p>
            </div>
          </div>

          {lockedCourse && (
            <div className="ev-dept-lock-banner">
              🔒 Enrolled Department: <strong>{lockedCourse}</strong> — You can
              only submit feedback for subjects in this course.
            </div>
          )}

          <div className="fb-pills" aria-label="Your selection">
            <span className={`fb-pill ${selected.course ? "fb-pill-active" : ""}`}>
              {selected.course || "Course"}
            </span>
            <span className="fb-pill-sep">›</span>
            <span className={`fb-pill ${selected.subject ? "fb-pill-active" : ""}`}>
              {selected.subject || "Subject"}
            </span>
            <span className="fb-pill-sep">›</span>
            <span className={`fb-pill ${selected.teacher ? "fb-pill-active" : ""}`}>
              {selected.teacher || "Teacher"}
            </span>
          </div>

          <p className="step-title">{stepTitle}</p>

          {options.length > 0 && (
            <div className="choice-grid">
              {options.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="choice-btn ev-choice-card-btn"
                  onClick={() => chooseOption(name)}
                >
                  {isTeacherStep && (
                    <img
                      src={getFacultyAvatar(name)}
                      alt={name}
                      className="ev-choice-avatar"
                    />
                  )}
                  <span>{name}</span>
                </button>
              ))}
            </div>
          )}

          {canGoBack && (
            <button
              type="button"
              className="step-back"
              style={{ display: "inline-block" }}
              onClick={goBackStep}
            >
              ← Back
            </button>
          )}

          <div className="fb-fields-grid two-col">
            <div className="fb-field-wrap">
              <div className="fb-field-icon">📅</div>
              <div className="fb-field-inner">
                <label className="fb-floating-label" htmlFor="fbSemester">
                  Semester
                </label>
                <select
                  id="fbSemester"
                  className="fb-select"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select Semester
                  </option>
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="fb-field-wrap">
              <div className="fb-field-icon">👥</div>
              <div className="fb-field-inner">
                <label className="fb-floating-label" htmlFor="fbGroup">
                  Group
                </label>
                <select
                  id="fbGroup"
                  className="fb-select"
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select Group
                  </option>
                  {GROUPS.map((grp) => (
                    <option key={grp} value={grp}>
                      {grp}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* BOX 2 & 3 & 4: Shown after teacher selection */}
        {selected.teacher && (
          <>
            <div className="fb-box fb-box-animate">
              <div className="fb-box-header">
                <div className="fb-box-icon">⭐</div>
                <div>
                  <h2 className="fb-box-title">Rate {selected.teacher}</h2>
                  <p className="fb-box-subtitle">
                    Overall rating plus detailed teaching criteria
                  </p>
                </div>
              </div>

              <div className="fb-rating-wrap">
                <div className="fb-stars" role="group" aria-label="Overall Rating">
                  {[1, 2, 3, 4, 5].map((val) => {
                    const active = val <= rating;
                    const hovered = hoverRating > 0 && val <= hoverRating;
                    return (
                      <button
                        key={val}
                        type="button"
                        className={`fb-star ev-star-btn ${
                          active ? "fb-star-active" : ""
                        } ${hovered ? "fb-star-hover" : ""}`}
                        onMouseEnter={() => setHoverRating(val)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(val)}
                        aria-label={`Rate ${val} out of 5`}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
                <span className="fb-rating-label">
                  {rating > 0
                    ? `${rating} / 5 - ${RATING_LABELS[rating]}`
                    : "Tap a star to rate"}
                </span>
              </div>

              <div className="ev-criteria-grid">
                {[
                  { key: "clarity", label: "Concept Clarity" },
                  { key: "interaction", label: "Class Interaction" },
                  { key: "support", label: "Doubt Support" },
                ].map((item) => (
                  <label key={item.key} className="ev-criteria-item">
                    <span>
                      {item.label}: <strong>{criteria[item.key]}/5</strong>
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={criteria[item.key]}
                      onChange={(e) =>
                        setCriteria((prev) => ({
                          ...prev,
                          [item.key]: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="fb-box fb-box-animate">
              <div className="fb-box-header">
                <div className="fb-box-icon">💬</div>
                <div>
                  <h2 className="fb-box-title">Your Feedback</h2>
                  <p className="fb-box-subtitle">
                    Select quick highlights and write specific comments
                  </p>
                </div>
              </div>

              <div className="ev-tag-picker">
                {FEEDBACK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`ev-tag-chip ${
                      selectedTags.includes(tag) ? "active" : ""
                    }`}
                    onClick={() => toggleTag(tag)}
                  >
                    {selectedTags.includes(tag) ? "✓ " : "+ "}
                    {tag}
                  </button>
                ))}
              </div>

              <div className="fb-textarea-wrap">
                <textarea
                  ref={textareaRef}
                  id="fbText"
                  className="fb-textarea"
                  placeholder="Share your experience — what worked well, what could be improved, and any suggestions..."
                  maxLength={1000}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  required
                  aria-label="Write your feedback"
                />
                <div className="fb-char-counter" style={{ color: counterColor }}>
                  <span>{charCount}</span> / 1000
                </div>
              </div>
            </div>

            <div className="fb-box fb-box-action fb-box-animate">
              <div className="fb-anon-badge">
                <span className="fb-anon-icon">🔒</span>
                <div style={{ flex: 1 }}>
                  <strong>Anonymous Submission</strong>
                  <p>
                    Your name, email, and login details are never stored with your
                    feedback.
                  </p>
                </div>
                <label className="ev-anon-toggle">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  <span>Keep Anonymous</span>
                </label>
              </div>

              {formError && (
                <div className="fb-form-error" role="alert" aria-live="polite">
                  {formError}
                </div>
              )}

              <div className="ev-submit-row">
                <button
                  type="submit"
                  className="fb-submit-btn"
                  disabled={submitting}
                >
                  <span className="fb-submit-icon">🚀</span>
                  {submitting ? "Submitting..." : "Submit Feedback"}
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => navigate("/portal/history")}
                >
                  View All Feedbacks
                </button>
              </div>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

export default SubmitFeedbackPage;
