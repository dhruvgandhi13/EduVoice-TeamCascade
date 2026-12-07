import { useState } from "react";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import ConfirmModal from "../../components/ConfirmModal.jsx";

function AdminAcademicsPage() {
  const {
    courseData,
    addCourse,
    deleteCourse,
    addSubjectAndTeacher,
    removeTeacherFromSubject,
  } = useFeedback();
  const { showToast } = useToast();

  const [newCourse, setNewCourse] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(
    () => Object.keys(courseData)[0] || ""
  );
  const [subjectName, setSubjectName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [busy, setBusy] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);

  async function handleAddCourse(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await addCourse(newCourse);
      showToast(`Course "${newCourse.trim()}" added!`);
      setSelectedCourse(newCourse.trim());
      setNewCourse("");
    } catch (err) {
      showToast(err.message || "Could not add course.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddAssignment(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await addSubjectAndTeacher({
        courseName: selectedCourse,
        subjectName,
        teacherName,
      });
      showToast(`Assigned ${teacherName.trim()} to ${subjectName.trim()}!`);
      setSubjectName("");
      setTeacherName("");
    } catch (err) {
      showToast(err.message || "Could not add assignment.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveTeacher(courseName, subject, teacher) {
    try {
      await removeTeacherFromSubject({
        courseName,
        subjectName: subject,
        teacherName: teacher,
      });
      showToast(`Removed ${teacher} from ${subject}.`, "info");
    } catch (err) {
      showToast(err.message || "Failed to remove teacher.", "error");
    }
  }

  async function handleConfirmDeleteCourse() {
    if (!courseToDelete) return;
    try {
      await deleteCourse(courseToDelete);
      showToast(`Deleted course "${courseToDelete}".`, "info");
    } catch (err) {
      showToast(err.message || "Could not delete course.", "error");
    } finally {
      setCourseToDelete(null);
    }
  }

  const courseNames = Object.keys(courseData);

  return (
    <div>
      <div className="ev-admin-header">
        <div>
          <span className="eyebrow">ACADEMIC CATALOG CRUD</span>
          <h1>Courses, Subjects &amp; Faculty</h1>
        </div>
      </div>

      <div className="ev-charts-grid">
        <form className="ev-panel-card ev-crud-form" onSubmit={handleAddCourse}>
          <h3>Add New Course</h3>
          <p className="ev-muted">
            Courses added here appear immediately in the Student Portal &amp;
            Directory.
          </p>
          <input
            type="text"
            placeholder="e.g. B.Tech AI & ML"
            value={newCourse}
            onChange={(e) => setNewCourse(e.target.value)}
            required
          />
          <button type="submit" className="btn primary" disabled={busy}>
            + Add Course
          </button>
        </form>

        <form
          className="ev-panel-card ev-crud-form"
          onSubmit={handleAddAssignment}
        >
          <h3>Assign Subject &amp; Faculty</h3>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            required
          >
            {courseNames.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Subject Name (e.g. Cloud Computing)"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Faculty Name (e.g. Dr. Kavita Rao)"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            required
          />
          <button type="submit" className="btn primary" disabled={busy}>
            + Assign Subject &amp; Teacher
          </button>
        </form>
      </div>

      <div className="ev-academics-list">
        {courseNames.map((course) => {
          const subjects = courseData[course] || {};
          return (
            <article key={course} className="ev-panel-card">
              <div className="ev-card-head-row">
                <h3>
                  {course} ({Object.keys(subjects).length} subjects)
                </h3>
                <button
                  type="button"
                  className="vp-clear-btn"
                  onClick={() => setCourseToDelete(course)}
                >
                  Delete Course
                </button>
              </div>

              {Object.keys(subjects).length === 0 ? (
                <p className="ev-muted">No subjects assigned yet.</p>
              ) : (
                <div className="ev-subject-chip-grid">
                  {Object.entries(subjects).map(([sub, teachers]) => (
                    <div key={sub} className="ev-subject-item">
                      <strong>{sub}</strong>
                      <div className="ev-teacher-pills">
                        {teachers.map((t) => (
                          <span key={t} className="ev-teacher-pill">
                            {t}
                            <button
                              type="button"
                              aria-label={`Remove ${t}`}
                              onClick={() =>
                                handleRemoveTeacher(course, sub, t)
                              }
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(courseToDelete)}
        title={`Delete "${courseToDelete}"?`}
        message="This removes the course and its subject mappings from the active catalog."
        confirmText="Delete Course"
        onConfirm={handleConfirmDeleteCourse}
        onCancel={() => setCourseToDelete(null)}
      />
    </div>
  );
}

export default AdminAcademicsPage;
