import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { APP_NAME } from "../data/initialData.js";

const sectionLinks = [
  { id: 1, text: "Home", hash: "#home" },
  { id: 2, text: "About", hash: "#about" },
  { id: 3, text: "Gallery", hash: "#gallery" },
  { id: 4, text: "How It Works", hash: "#how" },
  { id: 5, text: "Contact", hash: "#contact" },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, currentUser, openLoginModal, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSectionClick(e, hash) {
    e.preventDefault();
    setMenuOpen(false);
    const id = hash.replace("#", "");
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function handlePortalClick(e) {
    e.preventDefault();
    setMenuOpen(false);
    if (isAuthenticated) {
      navigate(isAdmin ? "/admin" : "/portal");
    } else {
      openLoginModal("/portal");
    }
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="logo" onClick={() => setMenuOpen(false)}>
        <span className="logo-icon">EV</span>
        <span>{APP_NAME}</span>
      </NavLink>

      <button
        type="button"
        className="hamburger"
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </button>

      <nav className={menuOpen ? "open" : ""} aria-label="Main navigation">
        {sectionLinks.map((link) => (
          <a
            key={link.id}
            href={link.hash}
            onClick={(e) => handleSectionClick(e, link.hash)}
          >
            {link.text}
          </a>
        ))}

        <NavLink
          to="/courses"
          className={({ isActive }) => (isActive ? "nav-active-route" : "")}
          onClick={() => setMenuOpen(false)}
        >
          Courses
        </NavLink>

        <NavLink
          to="/voice-wall"
          className={({ isActive }) => (isActive ? "nav-active-route" : "")}
          onClick={() => setMenuOpen(false)}
        >
          Voice Wall
        </NavLink>

        {isAuthenticated && isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `nav-admin-link ${isActive ? "nav-active-route" : ""}`
            }
            onClick={() => setMenuOpen(false)}
          >
            Admin Panel
          </NavLink>
        )}

        <a
          href="#loginModal"
          className="nav-login"
          onClick={handlePortalClick}
        >
          {isAuthenticated
            ? isAdmin
              ? `Admin (${currentUser.name.split(" ")[0]})`
              : "My Portal"
            : "Login"}
        </a>

        {isAuthenticated && (
          <button
            type="button"
            className="nav-logout-chip"
            onClick={() => {
              setMenuOpen(false);
              logout();
              navigate("/");
            }}
          >
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
