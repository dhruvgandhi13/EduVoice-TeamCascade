import { memo } from "react";
import { useFeedback } from "../context/FeedbackContext.jsx";

function Stats() {
  const { stats } = useFeedback();

  const items = [
    { id: 1, value: stats.students, label: "Registered Students" },
    { id: 2, value: stats.courses, label: "Courses Available" },
    { id: 3, value: stats.feedbacks, label: "Feedbacks Received" },
    { id: 4, value: stats.avg, label: "Average Rating" },
  ];

  return (
    <section className="stats" aria-label="Platform Statistics">
      {items.map((item) => (
        <div className="stat" key={item.id}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </section>
  );
}

export default memo(Stats);
