import { useFeedback } from "../../context/FeedbackContext.jsx";
import { getFacultyAvatar } from "../../data/galleryImages.js";

function StudentAnalyticsPage() {
  const { stats } = useFeedback();
  const total = stats.feedbacks || 1;

  return (
    <div className="ev-analytics-wrap">
      <div className="ev-kpi-grid">
        <div className="ev-kpi-card">
          <small>Total Submissions</small>
          <strong>{stats.feedbacks}</strong>
        </div>
        <div className="ev-kpi-card">
          <small>Campus Average</small>
          <strong>{stats.avg}</strong>
        </div>
        <div className="ev-kpi-card">
          <small>Reviewed / Resolved</small>
          <strong>
            {stats.statusCounts.Reviewed + stats.statusCounts.Resolved}
          </strong>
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
          <h3>Top Rated Faculty</h3>
          {stats.teacherRankings.length === 0 ? (
            <p className="ev-muted">No faculty ratings recorded yet.</p>
          ) : (
            <div className="ev-leaderboard">
              {stats.teacherRankings.slice(0, 5).map((item) => (
                <div key={item.teacher} className="ev-leader-row">
                  <img
                    src={getFacultyAvatar(item.teacher)}
                    alt={item.teacher}
                    className="ev-faculty-avatar"
                  />
                  <div className="ev-faculty-info">
                    <strong>{item.teacher}</strong>
                    <small>
                      {item.course} • {item.subject}
                    </small>
                  </div>
                  <span className="ev-rating-pill">★ {item.avg}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default StudentAnalyticsPage;
