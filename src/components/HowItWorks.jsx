const steps = [
  { id: 1, number: "01", title: "Login", text: "Student enters the feedback system." },
  { id: 2, number: "02", title: "Choose & Share", text: "Pick course, subject and teacher, then rate." },
  { id: 3, number: "03", title: "Make an Impact", text: "Your feedback helps improve teaching." },
];

function HowItWorks() {
  return (
    <section className="how" id="how">
      <div className="heading">
        <span className="eyebrow">SIMPLE PROCESS</span>
        <h2>
          How It <span>Works</span>
        </h2>
      </div>
      <div className="steps">
        {steps.map((s) => (
          <div className="step" key={s.id}>
            <div className="number">{s.number}</div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;
