import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useFeedback } from "../../context/FeedbackContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { fetchExternalBenchmarks } from "../../services/apiService.js";
import ConfirmModal from "../../components/ConfirmModal.jsx";

function AdminUsersPage() {
  const { users, toggleUserActive } = useAuth();
  const { resetDemoData } = useFeedback();
  const { showToast } = useToast();

  const [confirmReset, setConfirmReset] = useState(false);
  const [externalPeers, setExternalPeers] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const loadPeers = useCallback(async (signal) => {
    setApiLoading(true);
    setApiError("");
    try {
      const list = await fetchExternalBenchmarks({ signal });
      setExternalPeers(list);
    } catch (err) {
      if (err.name === "AbortError") return;
      setApiError(err.message || "Failed to fetch reviewer directory.");
    } finally {
      setApiLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadPeers(controller.signal);
    return () => controller.abort();
  }, [loadPeers]);

  async function handleToggleUser(id) {
    try {
      await toggleUserActive(id);
      showToast("User status updated.");
    } catch (err) {
      showToast(err.message || "Could not update user.", "error");
    }
  }

  async function handleResetDemo() {
    try {
      await resetDemoData();
      showToast("Demo data restored to initial state.");
    } catch {
      showToast("Could not reset data.", "error");
    } finally {
      setConfirmReset(false);
    }
  }

  return (
    <div>
      <div className="ev-admin-header">
        <div>
          <span className="eyebrow">USER ACCOUNTS &amp; DIRECTORY</span>
          <h1>Registered Users &amp; Reviewers</h1>
        </div>
        <button
          type="button"
          className="vp-clear-btn"
          onClick={() => setConfirmReset(true)}
        >
          ↺ Reset Demo Data
        </button>
      </div>

      <section className="ev-panel-card">
        <h3>Local Portal Accounts ({users.length})</h3>
        <div className="ev-table-wrap">
          <table className="ev-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span
                      className={`vp-meta-pill ${
                        u.role === "admin" ? "vp-pill-group" : "vp-pill-course"
                      }`}
                    >
                      {u.role || "student"}
                    </span>
                  </td>
                  <td>{u.department || "B.E CSE"}</td>
                  <td>
                    {u.active === false ? (
                      <span className="ev-status-badge ev-status-pending">
                        Inactive
                      </span>
                    ) : (
                      <span className="ev-status-badge ev-status-resolved">
                        Active
                      </span>
                    )}
                  </td>
                  <td>
                    {u.role === "admin" ? (
                      <span className="ev-muted">Protected</span>
                    ) : (
                      <button
                        type="button"
                        className="ev-mini-cta"
                        onClick={() => handleToggleUser(u.id)}
                      >
                        {u.active === false ? "Activate" : "Deactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="ev-panel-card" style={{ marginTop: "20px" }}>
        <div className="ev-card-head-row">
          <h3>External Peer Reviewers Directory</h3>
          <button
            type="button"
            className="btn secondary"
            onClick={() => loadPeers()}
          >
            ↻ Sync Directory
          </button>
        </div>

        {apiLoading && <p className="ev-muted">Loading external reviewers...</p>}
        {!apiLoading && apiError && (
          <div className="ev-api-error" role="alert">
            <p>{apiError}</p>
            <button
              type="button"
              className="btn primary"
              onClick={() => loadPeers()}
            >
              Retry
            </button>
          </div>
        )}
        {!apiLoading && !apiError && (
          <div className="ev-peers-grid">
            {externalPeers.map((p) => (
              <div key={p.id} className="ev-peer-card">
                <strong>
                  {p.firstName} {p.lastName}
                </strong>
                <small>{p.email}</small>
                <span>{p.university || p.company?.name || "Visiting Faculty"}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmReset}
        title="Reset All Demo Data?"
        message="This restores the default demo users, courses, and sample feedbacks in localStorage."
        confirmText="Reset Data"
        onConfirm={handleResetDemo}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}

export default AdminUsersPage;
