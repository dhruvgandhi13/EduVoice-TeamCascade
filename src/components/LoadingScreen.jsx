import { useState, useEffect } from "react";

/**
 * Preserves the original EduVoice loading splash screen in pure React.
 */
function LoadingScreen({ duration = 2000 }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div id="loadingPage" role="status" aria-label="Loading EduVoice">
      <div className="loading-box">
        <div className="loading-logo">EV</div>
        <h1>EduVoice</h1>
        <p>Student Feedback System</p>
        <div className="container">
          <div className="square"></div>
        </div>
        <div className="load">Loading...</div>
      </div>
    </div>
  );
}

export default LoadingScreen;
