import { useRef } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useFeedback } from "../../context/FeedbackContext.jsx";

function StudentPortalLayout() {
  const { currentUser, isAdmin, logout } = useAuth();
  const { stats } = useFeedback();
  const navigate = useNavigate();
  const portalTopRef = useRef(null);

  const firstName = currentUser?.name?.split(" ")[0] || "Student";
  const initial = firstName.charAt(0).toUpperCase();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <main className="ev-portal-shell" ref={portalTopRef}>
      <div className="fb-page-inner">
        <div className="fb-page-header">
          <div className="fb-page-logo">
            <span className="logo-icon">EV</span>
            <span>Student Portal</span>
          </div>

          <div className="fb-header-actions">
            <div className="fb-user-greeting">
              <span className="fb-user-avatar">{initial}</span>
              <span id="fbUserName">Hi, {firstName}!</span>
            </div>

            <NavLink
              to="/portal"
              end
              className={({ isActive }) =>
                `fb-tab-btn ${isActive ? "fb-tab-active" : ""}`
              }
            >
              📝 Submit Feedback
            </NavLink>

            <NavLink
              to="/portal/history"
              className={({ isActive }) =>
                `fb-tab-btn ${isActive ? "fb-tab-active" : ""}`
              }
            >
              📋 View Feedbacks
              {stats.feedbacks > 0 && (
                <span className="fb-count-badge">{stats.feedbacks}</span>
              )}
            </NavLink>

            <NavLink
              to="/portal/analytics"
              className={({ isActive }) =>
                `fb-tab-btn ${isActive ? "fb-tab-active" : ""}`
              }
            >
              📊 Analytics
            </NavLink>

            {isAdmin && (
              <NavLink to="/admin" className="fb-tab-btn ev-admin-switch-btn">
                🛡️ Admin Portal
              </NavLink>
            )}

            <button
              type="button"
              className="fb-logout-btn"
              onClick={handleLogout}
            >
              ↩ Logout
            </button>
          </div>
        </div>

        <Outlet />
      </div>
    </main>
  );
}

export default StudentPortalLayout;
