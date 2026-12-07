export const UNI_DOMAIN = import.meta.env.VITE_UNI_DOMAIN || "@university.edu";
export const APP_NAME = import.meta.env.VITE_APP_NAME || "EduVoice";
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || "2.0.0";

export const INITIAL_COURSE_DATA = {
  "B.E CSE": {
    "Object Oriented Programming": ["Dr. Anita Sharma", "Prof. Rahul Verma"],
    "Programming in Java": ["Dr. Soumay Sharma", "Prof. Neha Gupta"],
    "Database Management System": ["Prof. Amit Kumar", "Dr. Pooja Mehta"],
    "Computer Networks": ["Prof. Sandeep Arora", "Dr. Ritu Bansal"],
    "Discrete Structures": ["Prof. Anand Arora", "Dr. Simran Bansal"],
    "Front End Engineering": ["Dr. Abhishek Singh", "Dr. Veronica"],
  },
  "B.E ECE": {
    "Digital Electronics": ["Dr. Manoj Rana", "Prof. Seema Jain"],
    "Signals and Systems": ["Prof. Vikas Malhotra", "Dr. Alka Bedi"],
  },
  "B.E Mechanical": {
    "Thermodynamics": ["Dr. Harpreet Gill", "Prof. Sunil Dhillon"],
    "Fluid Mechanics": ["Prof. Gurpreet Sandhu", "Dr. Ajay Sood"],
  },
  "B.E Civil": {
    "Structural Analysis": ["Dr. Ramesh Bajwa", "Prof. Komal Chopra"],
    "Surveying": ["Prof. Jatinder Brar", "Dr. Meena Kapoor"],
  },
  "BBA": {
    "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
    "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"],
  },
  "MBA": {
    "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
    "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"],
  },
  "BCA": {
    "Business Analytics": ["Dr. Nisha Walia", "Prof. Tarun Khanna"],
    "Marketing Management": ["Prof. Simran Kaur", "Dr. Rohit Anand"],
  },
  "MCA": {
    "Advanced Java": ["Dr. Deepak Thakur", "Prof. Isha Sethi"],
    "Software Engineering": ["Prof. Lalit Bhatia", "Dr. Priya Oberoi"],
  },
};

export const COURSE_METADATA = {
  "B.E CSE": {
    code: "CSE-203",
    department: "Computer Science & Engineering",
    description:
      "Core software engineering, algorithms, databases, networking, and modern front-end development.",
    credits: 24,
  },
  "B.E ECE": {
    code: "ECE-201",
    department: "Electronics & Communication",
    description:
      "Digital logic design, signal processing, embedded hardware, and communication systems.",
    credits: 22,
  },
  "B.E Mechanical": {
    code: "MEC-204",
    department: "Mechanical Engineering",
    description:
      "Thermal sciences, fluid dynamics, manufacturing systems, and machine design.",
    credits: 22,
  },
  "B.E Civil": {
    code: "CIV-202",
    department: "Civil Engineering",
    description:
      "Structural mechanics, geospatial surveying, sustainable infrastructure, and construction tech.",
    credits: 21,
  },
  BBA: {
    code: "BBA-105",
    department: "Management Studies",
    description:
      "Foundations of business analytics, marketing strategy, and organizational leadership.",
    credits: 20,
  },
  MBA: {
    code: "MBA-501",
    department: "Graduate Management",
    description:
      "Executive decision analytics, brand management, and enterprise operations.",
    credits: 24,
  },
  BCA: {
    code: "BCA-202",
    department: "Computer Applications",
    description:
      "Applied computing, business analytics, and enterprise software workflows.",
    credits: 20,
  },
  MCA: {
    code: "MCA-401",
    department: "Postgraduate Computing",
    description:
      "Enterprise Java architecture, agile software engineering, and cloud systems.",
    credits: 24,
  },
};

export const FEEDBACK_TAGS = [
  "Clear Explanations",
  "Interactive Labs",
  "Helpful Notes",
  "Great Doubt Solving",
  "Needs More Examples",
  "Fast Paced",
];

export const RATING_LABELS = [
  "",
  "Poor",
  "Fair",
  "Good",
  "Very Good",
  "Excellent",
];

export const SEMESTERS = Array.from(
  { length: 8 },
  (_, idx) => `Semester ${idx + 1}`
);

export const GROUPS = Array.from(
  { length: 16 },
  (_, idx) => `Group ${idx + 1}`
);

export const INITIAL_USERS = [
  {
    id: "usr-admin-1",
    name: "Dr. Admin Coordinator",
    email: `admin${UNI_DOMAIN}`,
    password: "Admin@123",
    role: "admin",
    department: "Academic Quality Cell",
    joinedAt: "2026-08-15T09:00:00.000Z",
    active: true,
  },
  {
    id: "usr-student-1",
    name: "Dhruv Gandhi",
    email: `student${UNI_DOMAIN}`,
    password: "Student@123",
    role: "student",
    department: "B.E CSE",
    joinedAt: "2026-09-01T10:30:00.000Z",
    active: true,
  },
  {
    id: "usr-student-2",
    name: "Ananya Verma",
    email: `ananya${UNI_DOMAIN}`,
    password: "Student@123",
    role: "student",
    department: "B.E CSE",
    joinedAt: "2026-09-05T11:15:00.000Z",
    active: true,
  },
];

export const INITIAL_FEEDBACKS = [
  {
    id: "fb-101",
    course: "B.E CSE",
    subject: "Front End Engineering",
    teacher: "Dr. Abhishek Singh",
    semester: "Semester 3",
    group: "Group 4",
    rating: 5,
    criteria: { clarity: 5, interaction: 5, support: 5 },
    tags: ["Clear Explanations", "Interactive Labs"],
    feedback:
      "React hooks, Context API, and live component refactoring sessions made state management crystal clear.",
    status: "Reviewed",
    adminReply: "Shared appreciation note with faculty and added extra lab examples.",
    anonymous: true,
    timestamp: "2026-11-18T10:15:00.000Z",
  },
  {
    id: "fb-102",
    course: "B.E CSE",
    subject: "Front End Engineering",
    teacher: "Dr. Veronica",
    semester: "Semester 3",
    group: "Group 2",
    rating: 5,
    criteria: { clarity: 5, interaction: 4, support: 5 },
    tags: ["Helpful Notes", "Great Doubt Solving"],
    feedback:
      "Great guidance on REST API error handling and testing workflows. Lab rubrics were very structured.",
    status: "Resolved",
    adminReply: "Lab guide archived in department repository for next batch.",
    anonymous: true,
    timestamp: "2026-11-22T14:40:00.000Z",
  },
  {
    id: "fb-103",
    course: "B.E CSE",
    subject: "Database Management System",
    teacher: "Prof. Amit Kumar",
    semester: "Semester 3",
    group: "Group 7",
    rating: 4,
    criteria: { clarity: 4, interaction: 4, support: 4 },
    tags: ["Clear Explanations", "Needs More Examples"],
    feedback:
      "Normalization concepts were explained well; a few more real-world SQL join exercises would help even more.",
    status: "Pending",
    adminReply: "",
    anonymous: true,
    timestamp: "2026-11-26T09:20:00.000Z",
  },
  {
    id: "fb-104",
    course: "B.E ECE",
    subject: "Digital Electronics",
    teacher: "Dr. Manoj Rana",
    semester: "Semester 3",
    group: "Group 1",
    rating: 4,
    criteria: { clarity: 5, interaction: 4, support: 4 },
    tags: ["Interactive Labs", "Helpful Notes"],
    feedback:
      "K-map simplification and flip-flop lab demonstrations were super practical and easy to follow.",
    status: "Reviewed",
    adminReply: "Additional simulation sheets uploaded.",
    anonymous: true,
    timestamp: "2026-11-29T16:05:00.000Z",
  },
  {
    id: "fb-105",
    course: "BBA",
    subject: "Business Analytics",
    teacher: "Dr. Nisha Walia",
    semester: "Semester 2",
    group: "Group 3",
    rating: 5,
    criteria: { clarity: 5, interaction: 5, support: 5 },
    tags: ["Clear Explanations", "Great Doubt Solving"],
    feedback:
      "Case studies on predictive dashboards made analytics relatable and engaging throughout the term.",
    status: "Resolved",
    adminReply: "Featured in semester best-practices showcase.",
    anonymous: true,
    timestamp: "2026-12-01T11:50:00.000Z",
  },
  {
    id: "fb-106",
    course: "MCA",
    subject: "Software Engineering",
    teacher: "Dr. Priya Oberoi",
    semester: "Semester 1",
    group: "Group 5",
    rating: 3,
    criteria: { clarity: 4, interaction: 3, support: 3 },
    tags: ["Fast Paced", "Needs More Examples"],
    feedback:
      "Good coverage of SDLC and testing models, though sprint planning sessions felt slightly rushed.",
    status: "Pending",
    adminReply: "",
    anonymous: true,
    timestamp: "2026-12-04T15:10:00.000Z",
  },
];

export const SUGGESTION_CATEGORIES = [
  "Curriculum",
  "Labs & Tech",
  "Teaching",
  "Study Resources",
];

export const INITIAL_SUGGESTIONS = [
  {
    id: "sug-201",
    title: "Add Weekly React Debugging & Live Code Clinics",
    description:
      "A 45-minute Friday clinic to debug Hooks, Context API, and API state issues together before lab evaluations.",
    category: "Labs & Tech",
    course: "B.E CSE",
    upvotes: 18,
    status: "Planned",
    createdAt: "2026-11-24T10:00:00.000Z",
  },
  {
    id: "sug-202",
    title: "Share Curated Reference Books Per Subject Module",
    description:
      "Having 2-3 recommended textbooks and practice links directly inside each course page saves hours before mid-terms.",
    category: "Study Resources",
    course: "B.E CSE",
    upvotes: 24,
    status: "Implemented",
    createdAt: "2026-11-20T14:30:00.000Z",
  },
  {
    id: "sug-203",
    title: "Upload Annotated SQL & Normalization Practice Sheets",
    description:
      "Extra step-by-step query walkthroughs for BCNF and complex joins would really boost exam confidence.",
    category: "Curriculum",
    course: "B.E CSE",
    upvotes: 14,
    status: "Under Review",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "sug-204",
    title: "Interactive Case Study Presentations in Business Analytics",
    description:
      "Group mini-dashboards using real retail datasets make analytics lectures much more engaging.",
    category: "Teaching",
    course: "BBA",
    upvotes: 11,
    status: "Under Review",
    createdAt: "2026-12-03T16:40:00.000Z",
  },
];
