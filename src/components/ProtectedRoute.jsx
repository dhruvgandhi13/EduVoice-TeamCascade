import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, isAdmin, openLoginModal } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <main className="ev-guard-page">
        <div className="ev-guard-card">
          <div className="logo-icon" style={{ margin: "0 auto 14px" }}>
            EV
          </div>
          <h2>Sign In Required</h2>
          <p>
            Please log in with your university account to access{" "}
            {requiredRole === "admin" ? "the Admin Portal" : "the Student Portal"}.
          </p>
          <div className="ev-guard-actions">
            <button
              type="button"
              className="btn primary"
              onClick={() => openLoginModal(location.pathname)}
            >
              Open Login
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (requiredRole === "admin" && !isAdmin) {
    return <Navigate to="/portal" replace />;
  }

  return children;
}

export default ProtectedRoute;
