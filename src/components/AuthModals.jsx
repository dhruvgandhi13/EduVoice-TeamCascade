import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { UNI_DOMAIN } from "../data/initialData.js";

function AuthModals() {
  const {
    modalMode,
    prefillEmail,
    redirectAfterLogin,
    openLoginModal,
    openRegisterModal,
    closeAuthModal,
    login,
    register,
  } = useAuth();
  const { courseData } = useFeedback();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const courseOptions = Object.keys(courseData);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginDepartment, setLoginDepartment] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regDepartment, setRegDepartment] = useState(
    () => courseOptions[0] || "B.E CSE"
  );
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regBusy, setRegBusy] = useState(false);

  // useRef for focusing inputs cleanly without manual DOM queries
  const loginEmailRef = useRef(null);
  const regNameRef = useRef(null);

  useEffect(() => {
    if (modalMode === "login") {
      setLoginError("");
      if (prefillEmail) setLoginEmail(prefillEmail);
      setTimeout(() => loginEmailRef.current?.focus(), 40);
    } else if (modalMode === "register") {
      setRegError("");
      setRegSuccess("");
      setTimeout(() => regNameRef.current?.focus(), 40);
    }
  }, [modalMode, prefillEmail]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && modalMode) {
        closeAuthModal();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalMode, closeAuthModal]);

  if (!modalMode) return null;

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    try {
      const user = await login({
        email: loginEmail,
        password: loginPassword,
        department: loginDepartment,
      });
      setLoginPassword("");
      setShowLoginPass(false);
      showToast(
        user.role === "admin"
          ? `Welcome, ${user.name.split(" ")[0]} (Admin)!`
          : `Welcome, ${user.name.split(" ")[0]} (${user.department})!`
      );
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate(redirectAfterLogin || "/portal");
      }
    } catch (err) {
      setLoginError(err.message || "Unable to login.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");
    setRegBusy(true);
    try {
      const created = await register({
        name: regName,
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirm,
        department: regDepartment,
      });
      setLoginDepartment(created.department);
      setRegSuccess("Account created! Switching to login...");
      setRegName("");
      setRegEmail("");
      setRegPassword("");
      setRegConfirm("");
      showToast(`Account created for ${created.department}! Please sign in.`);
      setTimeout(() => {
        setRegSuccess("");
        openLoginModal(redirectAfterLogin, created.email);
      }, 1000);
    } catch (err) {
      setRegError(err.message || "Could not create account.");
    } finally {
      setRegBusy(false);
    }
  }

  function fillDemoCredentials(type) {
    setLoginError("");
    if (type === "admin") {
      setLoginEmail(`admin${UNI_DOMAIN}`);
      setLoginPassword("Admin@123");
      setLoginDepartment("ALL");
    } else {
      setLoginEmail(`student${UNI_DOMAIN}`);
      setLoginPassword("Student@123");
      setLoginDepartment("B.E CSE");
    }
  }

  if (modalMode === "login") {
    return (
      <div
        className="login-modal"
        id="loginModal"
        style={{ display: "flex" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="loginModalTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeAuthModal();
        }}
      >
        <div className="login-box">
          <button
            type="button"
            className="login-close"
            aria-label="Close"
            onClick={closeAuthModal}
          >
            &times;
          </button>
          <div className="login-header">
            <span className="logo-icon">EV</span>
            <h2 id="loginModalTitle">Welcome Back</h2>
            <p>Select your course &amp; login to share feedback</p>
          </div>

          <div className="demo-quick-bar">
            <span>Quick Demo Fill:</span>
            <button
              type="button"
              className="demo-chip-btn"
              onClick={() => fillDemoCredentials("student")}
            >
              Student Demo
            </button>
            <button
              type="button"
              className="demo-chip-btn demo-chip-admin"
              onClick={() => fillDemoCredentials("admin")}
            >
              Admin Demo
            </button>
          </div>

          <form className="login-form" onSubmit={handleLoginSubmit} noValidate>
            <div className="field">
              <label htmlFor="loginDepartment">Course / Department</label>
              <select
                id="loginDepartment"
                name="department"
                className="ev-input-select"
                value={loginDepartment}
                onChange={(e) => setLoginDepartment(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select your course / department
                </option>
                {courseOptions.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
                <option value="ALL">All Departments (Admin)</option>
              </select>
              <small className="field-hint">
                Students can only submit feedback for their enrolled course.
              </small>
            </div>

            <div className="field">
              <label htmlFor="loginEmail">Email Address</label>
              <input
                ref={loginEmailRef}
                type="email"
                id="loginEmail"
                name="email"
                placeholder={`you${UNI_DOMAIN}`}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="loginPassword">Password</label>
              <input
                type={showLoginPass ? "text" : "password"}
                id="loginPassword"
                name="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <label className="show-pass">
                <input
                  type="checkbox"
                  checked={showLoginPass}
                  onChange={(e) => setShowLoginPass(e.target.checked)}
                />
                Show password
              </label>
            </div>

            {loginError && (
              <div className="login-error" role="alert" aria-live="polite">
                {loginError}
              </div>
            )}

            <button type="submit" className="login-submit" disabled={loginBusy}>
              {loginBusy ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="demo-note">
            ⚠ Student project demo only. Credentials are stored locally in browser
            storage for demonstration.
          </p>
          <div className="login-divider">OR</div>
          <p className="login-footer-text">
            Don&apos;t have an account?{" "}
            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                openRegisterModal();
              }}
            >
              Sign up
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="login-modal"
      id="registerModal"
      style={{ display: "flex" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="regModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="login-box">
        <button
          type="button"
          className="login-close"
          aria-label="Close"
          onClick={closeAuthModal}
        >
          &times;
        </button>
        <div className="login-header">
          <span className="logo-icon">EV</span>
          <h2 id="regModalTitle">Create Account</h2>
          <p>Join EduVoice with your university email &amp; course</p>
        </div>
        <form className="login-form" onSubmit={handleRegisterSubmit} noValidate>
          <div className="field">
            <label htmlFor="regName">Full Name</label>
            <input
              ref={regNameRef}
              type="text"
              id="regName"
              name="name"
              placeholder="e.g. Anand Kumar"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="regEmail">University Email</label>
            <input
              type="email"
              id="regEmail"
              name="email"
              placeholder={`you${UNI_DOMAIN}`}
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
            />
            <small className="field-hint">Must end with {UNI_DOMAIN}</small>
          </div>
          <div className="field">
            <label htmlFor="regDept">Enrolled Course / Department</label>
            <select
              id="regDept"
              className="ev-input-select"
              value={regDepartment}
              onChange={(e) => setRegDepartment(e.target.value)}
            >
              {courseOptions.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
            <small className="field-hint">
              Your feedback submissions will be locked to this course.
            </small>
          </div>
          <div className="field">
            <label htmlFor="regPassword">Password</label>
            <input
              type={showRegPass ? "text" : "password"}
              id="regPassword"
              name="password"
              placeholder="Min 6 characters"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="regConfirm">Confirm Password</label>
            <input
              type={showRegPass ? "text" : "password"}
              id="regConfirm"
              name="confirm"
              placeholder="Re-enter password"
              value={regConfirm}
              onChange={(e) => setRegConfirm(e.target.value)}
              required
            />
            <label className="show-pass">
              <input
                type="checkbox"
                checked={showRegPass}
                onChange={(e) => setShowRegPass(e.target.checked)}
              />
              Show passwords
            </label>
          </div>
          {regError && (
            <div className="login-error" role="alert" aria-live="polite">
              {regError}
            </div>
          )}
          {regSuccess && (
            <div className="reg-success" role="status" aria-live="polite">
              {regSuccess}
            </div>
          )}
          <button type="submit" className="login-submit" disabled={regBusy}>
            {regBusy ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <div className="login-divider">OR</div>
        <p className="login-footer-text">
          Already have an account?{" "}
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              openLoginModal();
            }}
          >
            Login
          </a>
        </p>
      </div>
    </div>
  );
}

export default AuthModals;
