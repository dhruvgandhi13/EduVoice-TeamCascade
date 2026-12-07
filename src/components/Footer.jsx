import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer id="contact">
      <div className="footer-grid">
        <div>
          <div className="footer-logo">
            <span className="logo-icon">EV</span>
            EduVoice
          </div>
          <p>Building better education through student voices.</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <a href="/#home">Home</a>
          <a href="/#about">About</a>
          <a href="/#how">How It Works</a>
          <Link to="/courses">Course Directory</Link>
          <Link to="/voice-wall">Student Voice Wall</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <a href="mailto:feedback@eduvoice.com">feedback@EduVoice.com</a>
          <p>University Student Portal</p>
        </div>
      </div>
      <div className="copy">© 2026 EduVoice. All rights reserved.</div>
    </footer>
  );
}

export default Footer;
