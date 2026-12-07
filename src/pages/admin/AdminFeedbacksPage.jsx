import { useState, useMemo, useRef, useCallback } from "react";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useDebounce } from "../../hooks/useDebounce.js";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const PAGE_SIZE = 6;

function AdminFeedbacksPage() {
  const { feedbacks, courseData, updateFeedback, deleteFeedback } = useFeedback();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [courseFilter, setCourseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [page, setPage] = useState(1);

  const [replyDrafts, setReplyDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const searchRef = useRef(null);

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return [...feedbacks]
      .filter((f) => {
        const text = `${f.course} ${f.subject} ${f.teacher} ${f.feedback}`.toLowerCase();
        const okSearch = !query || text.includes(query);
        const okCourse = !courseFilter || f.course === courseFilter;
        const okStatus = !statusFilter || (f.status || "Pending") === statusFilter;
        const okRating = !ratingFilter || String(f.rating) === ratingFilter;
        return okSearch && okCourse && okStatus && okRating;
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [feedbacks, debouncedSearch, courseFilter, statusFilter, ratingFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleStatusChange = useCallback(
    async (id, newStatus) => {
      setBusyId(id);
      try {
        await updateFeedback(id, { status: newStatus });
        showToast(`Status updated to ${newStatus}`);
      } catch (err) {
        showToast(err.message || "Update failed", "error");
      } finally {
        setBusyId(null);
      }
    },
    [updateFeedback, showToast]
  );

  const handleSaveReply = useCallback(
    async (entry) => {
      const text = (
        replyDrafts[entry.id] !== undefined
          ? replyDrafts[entry.id]
          : entry.adminReply || ""
      ).trim();
      setBusyId(entry.id);
      try {
        await updateFeedback(entry.id, {
          adminReply: text,
          status: text && entry.status === "Pending" ? "Reviewed" : entry.status,
        });
        showToast("Admin response saved!");
      } catch (err) {
        showToast(err.message || "Failed to save response", "error");
      } finally {
        setBusyId(null);
      }
    },
    [replyDrafts, updateFeedback, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteFeedback(deleteTarget.id);
      showToast("Feedback deleted by admin.");
    } catch (err) {
      showToast(err.message || "Delete failed", "error");
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteFeedback, showToast]);

  return (
    <div>
      <div className="ev-admin-header">
        <div>
          <span className="eyebrow">MODERATION QUEUE</span>
          <h1>Manage Student Feedbacks</h1>
        </div>
      </div>

      <div className="vp-filters">
        <input
          ref={searchRef}
          type="text"
          placeholder="Search teacher, subject, or feedback text..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Courses</option>
          {Object.keys(courseData).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} ★
            </option>
          ))}
        </select>
        <button
          type="button"
          className="vp-clear-btn"
          onClick={() => {
            setSearch("");
            setCourseFilter("");
            setStatusFilter("");
            setRatingFilter("");
            setPage(1);
            searchRef.current?.focus();
          }}
        >
          Reset
        </button>
      </div>

      {paginated.length === 0 ? (
        <div className="vp-no-match">No feedbacks match your filters.</div>
      ) : (
        <div className="vp-list" style={{ display: "flex" }}>
          {paginated.map((entry) => {
            const draftValue =
              replyDrafts[entry.id] !== undefined
                ? replyDrafts[entry.id]
                : entry.adminReply || "";

            return (
              <article key={entry.id} className="vp-card">
                <div className="vp-card-header">
                  <div className="vp-card-meta">
                    <span className="vp-meta-pill vp-pill-course">
                      {entry.course}
                    </span>
                    <span className="vp-meta-pill vp-pill-sem">
                      {entry.subject}
                    </span>
                    <span className="vp-meta-pill vp-pill-group">
                      {entry.teacher}
                    </span>
                    <span className="vp-rating-text">★ {entry.rating} / 5</span>
                  </div>

                  <div className="vp-card-right">
                    <select
                      className="ev-status-select"
                      value={entry.status || "Pending"}
                      disabled={busyId === entry.id}
                      onChange={(e) =>
                        handleStatusChange(entry.id, e.target.value)
                      }
                      aria-label="Update feedback status"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      className="vp-delete-btn"
                      title="Delete feedback"
                      onClick={() => setDeleteTarget(entry)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div className="vp-card-body">
                  <p className="vp-feedback-text">{entry.feedback}</p>
                  <div className="ev-admin-reply-form">
                    <input
                      type="text"
                      placeholder="Write official coordinator response or action taken..."
                      value={draftValue}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [entry.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="btn primary"
                      disabled={busyId === entry.id}
                      onClick={() => handleSaveReply(entry)}
                    >
                      {busyId === entry.id ? "Saving..." : "Save Note"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="ev-pagination">
          <button
            type="button"
            className="btn secondary"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Prev
          </button>
          <span>
            Page <strong>{currentPage}</strong> of {totalPages}
          </span>
          <button
            type="button"
            className="btn secondary"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Feedback Entry?"
        message="This will permanently remove the selected student feedback from storage."
        confirmText="Delete Entry"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminFeedbacksPage;
