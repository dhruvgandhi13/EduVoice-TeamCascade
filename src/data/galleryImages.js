/**
 * Image Array Data for EduVoice
 * Satisfies the compulsory requirement to render images dynamically through an Array.
 * Local SVG assets live under public/images/ so they load reliably offline and online.
 */
export const CAMPUS_GALLERY_IMAGES = [
  {
    id: "img-1",
    src: "/images/gallery-lectures.svg",
    alt: "Interactive Smart Classroom Lecture Session",
    title: "Interactive Lectures",
    category: "Classroom",
    caption: "Real-time feedback helps faculty tailor pacing and live coding demos.",
  },
  {
    id: "img-2",
    src: "/images/gallery-labs.svg",
    alt: "Collaborative Engineering Computer Lab",
    title: "Hands-on Coding Labs",
    category: "Labs",
    caption: "Students review lab exercises, mentorship quality, and project guidance.",
  },
  {
    id: "img-3",
    src: "/images/gallery-analytics.svg",
    alt: "Academic Quality Analytics Dashboard",
    title: "Actionable Analytics",
    category: "Analytics",
    caption: "Department coordinators monitor rating trends and resolve concerns faster.",
  },
  {
    id: "img-4",
    src: "/images/gallery-mentoring.svg",
    alt: "Faculty Mentorship and Doubt Resolution",
    title: "Faculty Mentorship",
    category: "Mentorship",
    caption: "Anonymous insights highlight top mentors and areas needing extra support.",
  },
  {
    id: "img-5",
    src: "/images/gallery-privacy.svg",
    alt: "Anonymous Student Privacy Shield",
    title: "100% Anonymous Voice",
    category: "Privacy",
    caption: "Student identity is never stored alongside submitted feedback entries.",
  },
  {
    id: "img-6",
    src: "/images/gallery-outcomes.svg",
    alt: "Continuous Curriculum Improvement",
    title: "Curriculum Growth",
    category: "Classroom",
    caption: "Each semester evolves based on transparent student evaluation metrics.",
  },
];

export const FACULTY_AVATAR_IMAGES = [
  "/images/avatar-sage.svg",
  "/images/avatar-forest.svg",
  "/images/avatar-terracotta.svg",
  "/images/avatar-slate.svg",
];

export function getFacultyAvatar(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % FACULTY_AVATAR_IMAGES.length;
  }
  return FACULTY_AVATAR_IMAGES[Math.abs(hash) % FACULTY_AVATAR_IMAGES.length];
}
