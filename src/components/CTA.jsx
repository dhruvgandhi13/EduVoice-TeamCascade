import { openPortal } from "../helpers.js";

function CTA() {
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
      <button className="btn white" onClick={openPortal}>
        Give Your Feedback
      </button>
    </section>
  );
}

export default CTA;
