import { openPortal } from "../helpers.js";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="badge">🎓 Student Feedback System</span>
        <h1>
          Your Feedback.
          <br />
          <span>Our Improvement.</span>
        </h1>
        <p>
          EduVoice is a simple student feedback system that lets students share
          their honest feedback about courses and teachers.
        </p>
        <div className="hero-buttons">
          <a href="#loginModal" className="btn primary" onClick={openPortal}>
            Give Feedback
          </a>
          <a href="#about" className="btn secondary">
            Learn More
          </a>
        </div>
        <div className="trust">
          ✓ Your voice matters &nbsp; • &nbsp; ✓ Your feedback helps improve
        </div>
      </div>

      <div className="hero-visual">
        <div className="dashboard">
          <div className="dash-top">
            <div>
              <small>SAMPLE PREVIEW</small>
              <h3>Web Technologies</h3>
            </div>
            <span className="check">✓</span>
          </div>
          <div className="row">
            <span>Teaching Quality</span>
            <strong>92%</strong>
          </div>
          <div className="progress">
            <span></span>
          </div>
          <div className="row">
            <span>Overall Experience</span>
            <strong>4.6 / 5</strong>
          </div>
          <div className="stars">★★★★★</div>
          <div className="mini">
            <div className="avatar">S</div>
            <div>
              <strong>Student Feedback</strong>
              <p>{'"Clear explanations and great interaction."'}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
