import { useState, useEffect } from "react";

// Read the numbers that script1.js calculated from localStorage
function readStats() {
  return window.homeStats || { students: 0, courses: 0, feedbacks: 0, avg: "–" };
}

function Stats() {
  const [data, setData] = useState(readStats());

  // script1.js sends "statsUpdated" whenever the numbers change
  useEffect(() => {
    function refresh() {
      setData(readStats());
    }
    window.addEventListener("statsUpdated", refresh);
    return () => window.removeEventListener("statsUpdated", refresh);
  }, []);

  const items = [
    { id: 1, value: data.students, label: "Registered Students" },
    { id: 2, value: data.courses, label: "Courses Available" },
    { id: 3, value: data.feedbacks, label: "Feedbacks Received" },
    { id: 4, value: data.avg, label: "Average Rating" },
  ];

  return (
    <section className="stats">
      {items.map((item) => (
        <div className="stat" key={item.id}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </section>
  );
}

export default Stats;
