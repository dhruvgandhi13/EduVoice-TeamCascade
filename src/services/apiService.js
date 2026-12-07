const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://dummyjson.com";

export const CAMPUS_POLLS = [
  {
    id: "poll-1",
    topic: "Teaching",
    question: "Which session format helps you learn tough concepts fastest?",
    options: [
      { id: "a", label: "Live Coding / Lab Walkthroughs", votes: 42 },
      { id: "b", label: "Recorded Short Recap Videos", votes: 29 },
      { id: "c", label: "Weekly Doubt-Clearing Clinics", votes: 19 },
    ],
  },
  {
    id: "poll-2",
    topic: "Evaluations",
    question: "How early should assignment rubrics be published on the portal?",
    options: [
      { id: "a", label: "2 Weeks Before Deadline", votes: 51 },
      { id: "b", label: "1 Week Before Deadline", votes: 23 },
      { id: "c", label: "Start of the Semester", votes: 34 },
    ],
  },
  {
    id: "poll-3",
    topic: "Labs",
    question: "What type of lab support helps most before practical evaluations?",
    options: [
      { id: "a", label: "Sample Problem Sets with Solutions", votes: 38 },
      { id: "b", label: "1-on-1 Mentor Debugging Slots", votes: 31 },
      { id: "c", label: "Mock Viva Practice Rounds", votes: 27 },
    ],
  },
  {
    id: "poll-4",
    topic: "Feedback",
    question: "How often should anonymous course feedback be collected?",
    options: [
      { id: "a", label: "Twice Per Semester (Mid + End)", votes: 46 },
      { id: "b", label: "Monthly Quick Check-Ins", votes: 33 },
      { id: "c", label: "After Every Major Unit", votes: 21 },
    ],
  },
  {
    id: "poll-5",
    topic: "Curriculum",
    question: "Which extra resource would improve your current course the most?",
    options: [
      { id: "a", label: "Real-World Project Case Studies", votes: 54 },
      { id: "b", label: "Annotated Lecture Slides & Notes", votes: 37 },
      { id: "c", label: "Industry Guest Sessions", votes: 18 },
    ],
  },
  {
    id: "poll-6",
    topic: "Schedule",
    question: "What time slot works best for optional doubt-clearing sessions?",
    options: [
      { id: "a", label: "Evening Online Session", votes: 44 },
      { id: "b", label: "Afternoon Lab Break", votes: 28 },
      { id: "c", label: "Morning Before Classes", votes: 16 },
    ],
  },
];

/**
 * Fetches external academic peer reviewer directory sample via REST API.
 */
export async function fetchExternalBenchmarks({ signal } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/users?limit=6&select=id,firstName,lastName,email,university,company`,
    { signal }
  );
  if (!response.ok) {
    throw new Error(`Directory request failed (${response.status})`);
  }
  const data = await response.json();
  return Array.isArray(data.users) ? data.users : [];
}
