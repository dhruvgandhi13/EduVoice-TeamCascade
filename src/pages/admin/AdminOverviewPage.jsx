import { useCallback } from "react";
import { Link } from "react-router-dom";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { getFacultyAvatar } from "../../data/galleryImages.js";

function AdminOverviewPage() {
  const { stats, feedbacks } = useFeedback();
  const { showToast } = useToast();

  const total = stats.feedbacks || 1;
  const resolvedCount = stats.statusCounts.Reviewed + stats.statusCounts.Resolved;
  const resolvedPct = stats.feedbacks
    ? Math.round((resolvedCount / stats.feedbacks) * 100)
    : 0;

  const exportCsv = useCallback(() => {
    const headers = [
      "ID",
      "Course",
      "Subject",
      "Teacher",
      "Semester",
      "Group",
      "Rating",
      "Status",
      "Feedback",
      "AdminReply",
      "Timestamp",
    ];
    const rows = feedbacks.map((f) =>
      [
        f.id,
        f.course,
        f.subject,
        f.teacher,
        f.semester,
        f.group,
        f.rating,
        f.status || "Pending",
        `"${String(f.feedback || "").replace(/"/g, '""')}"`,
        `"${String(f.adminReply || "").replace(/"/g, '""')}"`,
        f.timestamp,
      ].join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `eduvoice-feedback-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("CSV report exported!");
  }, [feedbacks, showToast]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(feedbacks, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `eduvoice-feedbacks-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("JSON backup downloaded!");
  }, [feedbacks, showToast]);

  return (
    <div>
      <div className="ev-admin-header">
        <div>
          <span className="eyebrow">ADMIN DASHBOARD</span>
          <h1>Quality Overview &amp; Analytics</h1>
        </div>
        <div className="ev-admin-actions">
          <button type="button" className="btn secondary" onClick={exportCsv}>
            ⬇ Export CSV
          </button>
          <button type="button" className="btn primary" onClick={exportJson}>
            ⬇ Export JSON
          </button>
        </div>
      </div>

      <div className="ev-kpi-grid admin">
        <div className="ev-kpi-card">
          <small>Total Feedbacks</small>
          <strong>{stats.feedbacks}</strong>
        </div>
        <div className="ev-kpi-card">
          <small>Average Rating</small>
          <strong>{stats.avg}</strong>
        </div>
        <div className="ev-kpi-card">
          <small>Pending Review</small>
          <strong style={{ color: "#C96A4A" }}>
            {stats.statusCounts.Pending}
          </strong>
        </div>
        <div className="ev-kpi-card">
          <small>Action Rate</small>
          <strong>{resolvedPct}%</strong>
        </div>
        <div className="ev-kpi-card">
          <small>Registered Students</small>
          <strong>{stats.students}</strong>
        </div>
      </div>

      <div className="ev-charts-grid">
        <section className="ev-panel-card">
          <h3>Rating Distribution</h3>
          <div className="ev-bars-list">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.ratingDist[star] || 0;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={star} className="ev-bar-row">
                  <span className="ev-bar-label">{star} ★</span>
                  <div className="ev-bar-track">
                    <div
                      className="ev-bar-fill"
                      style={{ width: `${stats.feedbacks ? pct : 0}%` }}
                    ></div>
                  </div>
                  <span className="ev-bar-value">
                    {count} ({stats.feedbacks ? pct : 0}%)
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="ev-panel-card">
          <h3>Course-Wise Average Rating</h3>
          <div className="ev-bars-list">
            {stats.courseAverages.map((c) => {
              const pct = Math.round((c.avg / 5) * 100);
              return (
                <div key={c.course} className="ev-bar-row">
                  <span className="ev-bar-label wide">{c.course}</span>
                  <div className="ev-bar-track">
                    <div
                      className="ev-bar-fill accent"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <span className="ev-bar-value">
                    {c.count > 0 ? `${c.avg} ★ (${c.count})` : "No data"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="ev-panel-card" style={{ marginTop: "20px" }}>
        <div className="ev-card-head-row">
          <h3>Faculty Performance Leaderboard</h3>
          <Link to="/admin/feedbacks" className="ev-inline-link">
            Moderate All Feedbacks →
          </Link>
        </div>

        {stats.teacherRankings.length === 0 ? (
          <p className="ev-muted">No faculty ratings submitted yet.</p>
        ) : (
          <div className="ev-leaderboard">
            {stats.teacherRankings.map((item, idx) => (
              <div key={item.teacher} className="ev-leader-row">
                <span className="ev-rank-num">#{idx + 1}</span>
                <img
                  src={getFacultyAvatar(item.teacher)}
                  alt={item.teacher}
                  className="ev-faculty-avatar"
                />
                <div className="ev-faculty-info">
                  <strong>{item.teacher}</strong>
                  <small>
                    {item.course} • {item.subject} ({item.count} review
                    {item.count === 1 ? "" : "s"})
                  </small>
                </div>
                <span className="ev-rating-pill">★ {item.avg} / 5</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOverviewPage;
