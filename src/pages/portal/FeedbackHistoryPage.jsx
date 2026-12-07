import { useState, useMemo, useCallback, useRef, memo } from "react";
import { useNavigate } from "react-router-dom";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useDebounce } from "../../hooks/useDebounce.js";
import ConfirmModal from "../../components/ConfirmModal.jsx";

const PAGE_SIZE = 5;

const FeedbackCard = memo(function FeedbackCard({
  entry,
  onEditStart,
  onDeleteRequest,
}) {
  const d = new Date(entry.timestamp);
  const dateStr = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const statusClass =
    entry.status === "Resolved"
      ? "ev-status-resolved"
      : entry.status === "Reviewed"
      ? "ev-status-reviewed"
      : "ev-status-pending";

  return (
    <article className="vp-card">
      <div className="vp-card-header">
        <div className="vp-card-meta">
          <span className="vp-meta-pill vp-pill-course">{entry.course}</span>
          {entry.subject && (
            <span className="vp-meta-pill vp-pill-sem">{entry.subject}</span>
          )}
          {entry.teacher && (
            <span className="vp-meta-pill vp-pill-group">{entry.teacher}</span>
          )}
          <span className={`ev-status-badge ${statusClass}`}>
            {entry.status || "Pending"}
          </span>
        </div>

        <div className="vp-card-right">
          <span className="vp-timestamp">
            {dateStr} &bull; {timeStr}
          </span>
          <button
            type="button"
            className="vp-delete-btn"
            title="Edit this feedback"
            aria-label="Edit feedback"
            onClick={() => onEditStart(entry)}
          >
            ✏️
          </button>
          <button
            type="button"
            className="vp-delete-btn"
            title="Delete this entry"
            aria-label="Delete feedback"
            onClick={() => onDeleteRequest(entry)}
          >
            🗑
          </button>
        </div>
      </div>

      <div className="vp-card-body">
        <div className="vp-rating">
          <span className="vp-stars">
            {"★".repeat(entry.rating)}
            <span className="vp-stars-empty">{"★".repeat(5 - entry.rating)}</span>
          </span>
          <span className="vp-rating-text">{entry.rating} / 5</span>
        </div>

        {Array.isArray(entry.tags) && entry.tags.length > 0 && (
          <div className="ev-card-tags">
            {entry.tags.map((tag) => (
              <span key={tag} className="ev-mini-tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <p className="vp-feedback-text">{entry.feedback}</p>

        {entry.adminReply && (
          <div className="ev-admin-reply-box">
            <strong>Admin Response:</strong> {entry.adminReply}
          </div>
        )}
      </div>

      <div className="vp-card-footer">
        <span className="vp-anon-tag">🔒 Anonymous</span>
        <span className="vp-entry-num">
          {entry.semester} &bull; {entry.group}
        </span>
      </div>
    </article>
  );
});

function FeedbackHistoryPage() {
  const { feedbacks, stats, updateFeedback, deleteFeedback } = useFeedback();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 250);
  const [ratingFilter, setRatingFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [editComment, setEditComment] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [savingEdit, setSavingEdit] = useState(false);

  const searchRef = useRef(null);

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const matched = feedbacks.filter((entry) => {
      const hay = `${entry.course} ${entry.subject || ""} ${entry.teacher || ""} ${
        entry.feedback || ""
      }`.toLowerCase();
      const okSearch = !query || hay.includes(query);
      const okRating = !ratingFilter || String(entry.rating) === ratingFilter;
      const okStatus = !statusFilter || (entry.status || "Pending") === statusFilter;
      return okSearch && okRating && okStatus;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.timestamp) - new Date(b.timestamp);
      if (sortBy === "highest") return b.rating - a.rating;
      if (sortBy === "lowest") return a.rating - b.rating;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  }, [feedbacks, debouncedSearch, ratingFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleClearFilters = useCallback(() => {
    setSearchText("");
    setRatingFilter("");
    setStatusFilter("");
    setSortBy("newest");
    setPage(1);
    searchRef.current?.focus();
  }, []);

  const handleEditStart = useCallback((entry) => {
    setEditingEntry(entry);
    setEditComment(entry.feedback);
    setEditRating(entry.rating);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteFeedback(deleteTarget.id);
      showToast("Feedback deleted.");
    } catch (err) {
      showToast(err.message || "Delete failed.", "error");
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteFeedback, showToast]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingEntry) return;
    if (editComment.trim().length < 10) {
      showToast("Feedback must be at least 10 characters.", "error");
      return;
    }
    setSavingEdit(true);
    try {
      await updateFeedback(editingEntry.id, {
        feedback: editComment.trim(),
        rating: Number(editRating),
      });
      showToast("Feedback updated!");
      setEditingEntry(null);
    } catch (err) {
      showToast(err.message || "Failed to update feedback.", "error");
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <div className="vp-panel">
      <div className="vp-stats">
        <div className="vp-stat-box">
          <strong>{stats.feedbacks}</strong>
          <span>Total Feedbacks</span>
        </div>
        <div className="vp-stat-box">
          <strong>{stats.avg}</strong>
          <span>Average Rating</span>
        </div>
      </div>

      <div className="vp-course-counts">
        {Object.entries(stats.courseCounts).map(([course, count]) => (
          <span key={course} className="vp-course-chip">
            {course}: {count}
          </span>
        ))}
      </div>

      <div className="vp-filters">
        <input
          ref={searchRef}
          type="text"
          placeholder="Search course, subject, teacher, or comment..."
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setPage(1);
          }}
        />
        <select
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by rating"
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} stars
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort feedbacks"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest">Highest Rating</option>
          <option value="lowest">Lowest Rating</option>
        </select>
        <button
          type="button"
          className="vp-clear-btn"
          onClick={handleClearFilters}
        >
          Clear Filters
        </button>
      </div>

      <div className="vp-toolbar">
        <div className="vp-toolbar-left">
          <span className="vp-title">📋 Feedback History</span>
          <span className="vp-subtitle">
            Showing {paginated.length} of {filtered.length} matching feedbacks
          </span>
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="vp-empty" style={{ display: "flex" }}>
          <div className="vp-empty-icon">📭</div>
          <h3>No feedbacks yet</h3>
          <p>Submitted feedbacks will appear here.</p>
          <button
            type="button"
            className="fb-submit-btn"
            style={{ maxWidth: "240px", marginTop: "16px" }}
            onClick={() => navigate("/portal")}
          >
            📝 Submit First Feedback
          </button>
        </div>
      ) : paginated.length === 0 ? (
        <div className="vp-no-match">
          No feedback matches your search or filter.
        </div>
      ) : (
        <>
          <div className="vp-list" style={{ display: "flex" }}>
            {paginated.map((entry) => (
              <FeedbackCard
                key={entry.id}
                entry={entry}
                onEditStart={handleEditStart}
                onDeleteRequest={setDeleteTarget}
              />
            ))}
          </div>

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
        </>
      )}

      {/* Edit Modal */}
      {editingEntry && (
        <div
          className="login-modal"
          style={{ display: "flex" }}
          role="dialog"
          aria-modal="true"
          aria-label="Edit feedback"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingEntry(null);
          }}
        >
          <div className="login-box">
            <button
              type="button"
              className="login-close"
              aria-label="Close"
              onClick={() => setEditingEntry(null)}
            >
              &times;
            </button>
            <div className="login-header">
              <h2>Edit Feedback</h2>
              <p>
                {editingEntry.course} • {editingEntry.teacher}
              </p>
            </div>
            <form className="login-form" onSubmit={handleSaveEdit}>
              <div className="field">
                <label htmlFor="editRating">Rating (1-5)</label>
                <select
                  id="editRating"
                  className="ev-input-select"
                  value={editRating}
                  onChange={(e) => setEditRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} ★
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="editComment">Comment</label>
                <textarea
                  id="editComment"
                  className="fb-textarea"
                  style={{ minHeight: "120px" }}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  maxLength={1000}
                />
              </div>
              <button
                type="submit"
                className="login-submit"
                disabled={savingEdit}
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Feedback?"
        message="This anonymous feedback entry will be permanently removed. Continue?"
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default FeedbackHistoryPage;
