const features = [
  {
    id: 1,
    icon: "💬",
    title: "Honest Feedback",
    text: "Students can share their genuine opinions about their learning experience.",
  },
  {
    id: 2,
    icon: "👨‍🏫",
    title: "Better Teaching",
    text: "Feedback helps teachers identify strengths and areas that need improvement.",
  },
  {
    id: 3,
    icon: "📈",
    title: "Continuous Improvement",
    text: "Feedback can help improve courses and the overall learning environment.",
  },
];

function About() {
  return (
    <section className="section" id="about">
      <div className="heading">
        <span className="eyebrow">WHY IT MATTERS</span>
        <h2>
          Every Voice Helps Us <span>Improve.</span>
        </h2>
        <p>
          Student feedback helps teachers and institutions understand what is
          working well and what can be improved.
        </p>
      </div>
      <div className="features">
        {features.map((f) => (
          <div className="feature" key={f.id}>
            <div className="icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default About;
