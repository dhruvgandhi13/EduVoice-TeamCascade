import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useFeedback } from "../../context/FeedbackContext.jsx";

function AdminLayout() {
  const { currentUser, logout } = useAuth();
  const { stats } = useFeedback();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <main className="ev-admin-shell">
      <aside className="ev-admin-sidebar" aria-label="Admin navigation">
        <div className="ev-admin-brand">
          <span className="logo-icon">EV</span>
          <div>
            <strong>EduVoice Admin</strong>
            <small>{currentUser?.name}</small>
          </div>
        </div>

        <nav className="ev-admin-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            📈 Overview &amp; Reports
          </NavLink>
          <NavLink
            to="/admin/feedbacks"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            🗂️ Moderate Feedbacks
            {stats.statusCounts.Pending > 0 && (
              <span className="ev-nav-pill">{stats.statusCounts.Pending}</span>
            )}
          </NavLink>
          <NavLink
            to="/admin/academics"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            🎓 Courses &amp; Faculty
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            👥 Users &amp; Reviewers
          </NavLink>
        </nav>

        <div className="ev-admin-sidebar-footer">
          <NavLink to="/portal" className="ev-sidebar-link">
            📝 Student Portal View
          </NavLink>
          <button
            type="button"
            className="fb-logout-btn"
            style={{ width: "100%" }}
            onClick={handleLogout}
          >
            ↩ Logout
          </button>
        </div>
      </aside>

      <section className="ev-admin-main">
        <Outlet />
      </section>
    </main>
  );
}

export default AdminLayout;
