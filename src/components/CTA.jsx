import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function CTA() {
  const { isAuthenticated, isAdmin, openLoginModal } = useAuth();
  const navigate = useNavigate();

  function handleClick() {
    if (isAuthenticated) {
      navigate(isAdmin ? "/admin" : "/portal");
    } else {
      openLoginModal("/portal");
    }
  }

  return (
    <section className="cta" id="login">
      <div>
        <span className="eyebrow">YOUR VOICE MATTERS</span>
        <h2>Your Voice Can Make a Difference.</h2>
        <p>
          Take a moment to share your experience and help us build a better
          learning environment.
        </p>
      </div>
      <button type="button" className="btn white" onClick={handleClick}>
        Give Your Feedback
      </button>
    </section>
  );
}

export default CTA;
