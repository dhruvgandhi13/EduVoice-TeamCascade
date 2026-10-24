import { useState, useEffect } from "react";
import { openPortal } from "../helpers.js";

const navLinks = [
  { id: 1, text: "Home", href: "#home" },
  { id: 2, text: "About", href: "#about" },
  { id: 3, text: "How It Works", href: "#how" },
  { id: 4, text: "Contact", href: "#contact" },
];

// Same rule as before: "My Portal" when logged in, otherwise "Login"
function getLoginText() {
  if (window.getCurrentUser && window.getCurrentUser()) {
    return "My Portal";
  }
  return "Login";
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false); // is the mobile menu open?
  const [loginText, setLoginText] = useState(getLoginText());

  // script1.js sends "authChanged" after login/logout, so we refresh the text
  useEffect(() => {
    function refresh() {
      setLoginText(getLoginText());
    }
    window.addEventListener("authChanged", refresh);
    return () => window.removeEventListener("authChanged", refresh);
  }, []);

  function handleLoginClick(e) {
    setMenuOpen(false);
    openPortal(e);
  }

  return (
    <header className="navbar">
      <a href="#home" className="logo">
        <span className="logo-icon">EV</span>
        <span>EduVoice</span>
      </a>

      <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
        <span className="bar"></span>
        <span className="bar"></span>
        <span className="bar"></span>
      </div>

      <nav className={menuOpen ? "open" : ""}>
        {navLinks.map((link) => (
          <a key={link.id} href={link.href} onClick={() => setMenuOpen(false)}>
            {link.text}
          </a>
        ))}
        <a href="#loginModal" className="nav-login" onClick={handleLoginClick}>
          {loginText}
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
