import {
  INITIAL_COURSE_DATA,
  INITIAL_FEEDBACKS,
  INITIAL_SUGGESTIONS,
  INITIAL_USERS,
  UNI_DOMAIN,
} from "../data/initialData.js";
import { CAMPUS_POLLS } from "./apiService.js";

const KEYS = {
  USERS: "eduVoiceUsers",
  FEEDBACKS: "studentFeedbacks",
  COURSES: "eduVoiceCourses",
  SUGGESTIONS: "eduVoiceSuggestions",
  POLLS: "eduVoicePolls",
  VOTED_POLLS: "eduVoiceVotedPolls",
  SEEDED: "eduVoiceSeededV2",
  SESSION: "evCurrentUser",
};

/**
 * Helper to wrap synchronous operations in an async Promise
 * (demonstrates Promise construction & async delay cleanly).
 */
export function delayPromise(ms = 220) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function readJson(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Ensures initial users, courses, and sample feedbacks are seeded once.
 * Migrates older plain-student accounts from the original script1.js cleanly.
 */
export function ensureSeededStorage() {
  const alreadySeeded = localStorage.getItem(KEYS.SEEDED);

  const existingUsers = readJson(localStorage, KEYS.USERS, null);
  if (!Array.isArray(existingUsers) || existingUsers.length === 0) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
  } else if (!alreadySeeded) {
    // Ensure demo admin and demo student exist alongside any previously registered users
    const merged = [...existingUsers];
    INITIAL_USERS.forEach((seedUser) => {
      if (!merged.some((u) => u.email.toLowerCase() === seedUser.email.toLowerCase())) {
        merged.push(seedUser);
      }
    });
    const normalized = merged.map((u) => ({
      id: u.id || `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: u.role || "student",
      department: u.department || "B.E CSE",
      joinedAt: u.joinedAt || new Date().toISOString(),
      active: u.active !== false,
      ...u,
    }));
    localStorage.setItem(KEYS.USERS, JSON.stringify(normalized));
  }

  const existingCourses = readJson(localStorage, KEYS.COURSES, null);
  if (!existingCourses || typeof existingCourses !== "object") {
    localStorage.setItem(KEYS.COURSES, JSON.stringify(INITIAL_COURSE_DATA));
  }

  const rawFeedbacks = localStorage.getItem(KEYS.FEEDBACKS);
  if (rawFeedbacks === null) {
    localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(INITIAL_FEEDBACKS));
  } else if (!alreadySeeded) {
    const existingFb = readJson(localStorage, KEYS.FEEDBACKS, []);
    const normalizedFb = existingFb.map((fb, idx) => ({
      id: fb.id || `fb-legacy-${idx}-${Date.now()}`,
      status: fb.status || "Pending",
      adminReply: fb.adminReply || "",
      tags: Array.isArray(fb.tags) ? fb.tags : [],
      criteria: fb.criteria || {
        clarity: fb.rating || 4,
        interaction: fb.rating || 4,
        support: fb.rating || 4,
      },
      anonymous: fb.anonymous !== false,
      ...fb,
    }));
    localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(normalizedFb));
  }

  const rawSuggestions = localStorage.getItem(KEYS.SUGGESTIONS);
  if (rawSuggestions === null) {
    localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(INITIAL_SUGGESTIONS));
  }

  const rawPolls = localStorage.getItem(KEYS.POLLS);
  if (rawPolls === null) {
    localStorage.setItem(KEYS.POLLS, JSON.stringify(CAMPUS_POLLS));
  }

  if (!alreadySeeded) {
    localStorage.setItem(KEYS.SEEDED, "true");
  }
}

export function isValidUniversityEmail(email) {
  return String(email || "").trim().toLowerCase().endsWith(UNI_DOMAIN);
}

/**
 * Loads all core EduVoice datasets concurrently using Promise.all.
 */
export function loadPortalBundle() {
  ensureSeededStorage();

  const usersPromise = new Promise((resolve) => {
    setTimeout(() => {
      resolve(readJson(localStorage, KEYS.USERS, []));
    }, 120);
  });

  const coursesPromise = new Promise((resolve) => {
    setTimeout(() => {
      resolve(readJson(localStorage, KEYS.COURSES, INITIAL_COURSE_DATA));
    }, 140);
  });

  const feedbacksPromise = new Promise((resolve) => {
    setTimeout(() => {
      resolve(readJson(localStorage, KEYS.FEEDBACKS, []));
    }, 160);
  });

  const suggestionsPromise = new Promise((resolve) => {
    setTimeout(() => {
      resolve(readJson(localStorage, KEYS.SUGGESTIONS, INITIAL_SUGGESTIONS));
    }, 150);
  });

  return Promise.all([
    usersPromise,
    coursesPromise,
    feedbacksPromise,
    suggestionsPromise,
  ]).then(([users, courses, feedbacks, suggestions]) => ({
    users,
    courses,
    feedbacks,
    suggestions,
  }));
}

export function getSessionUser() {
  return readJson(sessionStorage, KEYS.SESSION, null);
}

export function setSessionUser(user) {
  if (!user) {
    sessionStorage.removeItem(KEYS.SESSION);
    return;
  }
  const safeSession = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "student",
    department: user.department || "B.E CSE",
  };
  sessionStorage.setItem(KEYS.SESSION, JSON.stringify(safeSession));
}

export function loginUserPromise({ email, password, department }) {
  ensureSeededStorage();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanDept = String(department || "").trim();

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!cleanEmail || !password) {
        reject(new Error("Please enter both email and password."));
        return;
      }
      if (!cleanDept) {
        reject(new Error("Please select your course or department."));
        return;
      }
      if (!isValidUniversityEmail(cleanEmail)) {
        reject(new Error(`Only ${UNI_DOMAIN} emails are allowed.`));
        return;
      }

      const users = readJson(localStorage, KEYS.USERS, []);
      const found = users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );

      if (!found) {
        reject(
          new Error("Invalid email or password. Not registered? Click Sign up.")
        );
        return;
      }
      if (found.active === false) {
        reject(new Error("This account has been deactivated by an administrator."));
        return;
      }

      const enrolledDept = found.department || "B.E CSE";
      if (found.role !== "admin") {
        if (cleanDept === "ALL") {
          reject(
            new Error(
              `Only administrators can select All Departments. Please choose ${enrolledDept}.`
            )
          );
          return;
        }
        if (enrolledDept !== cleanDept) {
          reject(
            new Error(
              `Department mismatch: your account is enrolled in ${enrolledDept}, not ${cleanDept}.`
            )
          );
          return;
        }
      }

      const sessionObj = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role || "student",
        department: enrolledDept,
      };
      setSessionUser(sessionObj);
      resolve(sessionObj);
    }, 450);
  });
}

export function registerUserPromise({ name, email, password, confirmPassword, department = "B.E CSE" }) {
  ensureSeededStorage();
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (cleanName.length < 2) {
        reject(new Error("Please enter your full name (at least 2 characters)."));
        return;
      }
      if (!isValidUniversityEmail(cleanEmail)) {
        reject(new Error(`Email must end with ${UNI_DOMAIN}`));
        return;
      }
      if (!password || password.length < 6) {
        reject(new Error("Password must be at least 6 characters."));
        return;
      }
      if (password !== confirmPassword) {
        reject(new Error("Passwords do not match."));
        return;
      }

      const users = readJson(localStorage, KEYS.USERS, []);
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        reject(new Error("This email is already registered. Please login."));
        return;
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role: "student",
        department,
        joinedAt: new Date().toISOString(),
        active: true,
      };

      const updated = [...users, newUser];
      localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
      resolve({ newUser, users: updated });
    }, 500);
  });
}

export function createFeedbackPromise(payload, currentUser = null) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (
        currentUser &&
        currentUser.role !== "admin" &&
        currentUser.department &&
        payload.course !== currentUser.department
      ) {
        reject(
          new Error(
            `Access restricted: you can only submit feedback for your enrolled course (${currentUser.department}).`
          )
        );
        return;
      }
      if (!payload.course || !payload.subject || !payload.teacher) {
        reject(new Error("Please choose course, subject, and teacher first."));
        return;
      }
      if (!payload.semester) {
        reject(new Error("Please select a Semester."));
        return;
      }
      if (!payload.group) {
        reject(new Error("Please select a Group."));
        return;
      }
      if (!payload.rating || payload.rating < 1) {
        reject(new Error("Please give a star rating (1 to 5)."));
        return;
      }
      const trimmed = String(payload.feedback || "").trim();
      if (trimmed.length < 10) {
        reject(new Error("Please write at least 10 characters of feedback."));
        return;
      }

      const entry = {
        id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        course: payload.course,
        subject: payload.subject,
        teacher: payload.teacher,
        semester: payload.semester,
        group: payload.group,
        rating: Number(payload.rating),
        criteria: payload.criteria || {
          clarity: Number(payload.rating),
          interaction: Number(payload.rating),
          support: Number(payload.rating),
        },
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        feedback: trimmed,
        status: "Pending",
        adminReply: "",
        anonymous: payload.anonymous !== false,
        timestamp: new Date().toISOString(),
      };

      try {
        const all = readJson(localStorage, KEYS.FEEDBACKS, []);
        const next = [...all, entry];
        localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(next));
        resolve({ entry, feedbacks: next });
      } catch {
        reject(new Error("Could not save feedback (browser storage is full or blocked)."));
      }
    }, 350);
  });
}

export function updateFeedbackPromise(id, updates) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const all = readJson(localStorage, KEYS.FEEDBACKS, []);
      const idx = all.findIndex((item) => item.id === id);
      if (idx === -1) {
        reject(new Error("Feedback entry not found."));
        return;
      }
      const next = all.map((item) =>
        item.id === id
          ? { ...item, ...updates, updatedAt: new Date().toISOString() }
          : item
      );
      localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(next));
      resolve({ updated: next[idx], feedbacks: next });
    }, 250);
  });
}

export function deleteFeedbackPromise(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const all = readJson(localStorage, KEYS.FEEDBACKS, []);
      const exists = all.some((item) => item.id === id);
      if (!exists) {
        reject(new Error("Feedback entry no longer exists."));
        return;
      }
      const next = all.filter((item) => item.id !== id);
      localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(next));
      resolve(next);
    }, 220);
  });
}

export function saveCoursesPromise(nextCourseData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      localStorage.setItem(KEYS.COURSES, JSON.stringify(nextCourseData));
      resolve(nextCourseData);
    }, 220);
  });
}

export function toggleUserActivePromise(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = readJson(localStorage, KEYS.USERS, []);
      const target = users.find((u) => u.id === userId);
      if (!target) {
        reject(new Error("User not found."));
        return;
      }
      if (target.role === "admin") {
        reject(new Error("Primary admin account cannot be deactivated."));
        return;
      }
      const next = users.map((u) =>
        u.id === userId ? { ...u, active: u.active === false } : u
      );
      localStorage.setItem(KEYS.USERS, JSON.stringify(next));
      resolve(next);
    }, 200);
  });
}

export function resetAllDemoDataPromise() {
  return new Promise((resolve) => {
    setTimeout(() => {
      localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
      localStorage.setItem(KEYS.COURSES, JSON.stringify(INITIAL_COURSE_DATA));
      localStorage.setItem(KEYS.FEEDBACKS, JSON.stringify(INITIAL_FEEDBACKS));
      localStorage.setItem(
        KEYS.SUGGESTIONS,
        JSON.stringify(INITIAL_SUGGESTIONS)
      );
      localStorage.setItem(KEYS.POLLS, JSON.stringify(CAMPUS_POLLS));
      localStorage.removeItem(KEYS.VOTED_POLLS);
      localStorage.setItem(KEYS.SEEDED, "true");
      resolve({
        users: INITIAL_USERS,
        courses: INITIAL_COURSE_DATA,
        feedbacks: INITIAL_FEEDBACKS,
        suggestions: INITIAL_SUGGESTIONS,
      });
    }, 300);
  });
}

export function createSuggestionPromise({
  title,
  description,
  category = "Curriculum",
  course = "B.E CSE",
}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const cleanTitle = String(title || "").trim();
      const cleanDesc = String(description || "").trim();
      if (cleanTitle.length < 4) {
        reject(new Error("Please enter a suggestion title (min 4 characters)."));
        return;
      }
      if (cleanDesc.length < 10) {
        reject(
          new Error("Please describe your suggestion (min 10 characters).")
        );
        return;
      }
      const all = readJson(localStorage, KEYS.SUGGESTIONS, []);
      const entry = {
        id: `sug-${Date.now()}`,
        title: cleanTitle,
        description: cleanDesc,
        category,
        course,
        upvotes: 1,
        status: "Under Review",
        createdAt: new Date().toISOString(),
      };
      const next = [entry, ...all];
      localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(next));
      resolve({ entry, suggestions: next });
    }, 240);
  });
}

export function toggleUpvoteSuggestionPromise(id, increment = true) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const all = readJson(localStorage, KEYS.SUGGESTIONS, []);
      const next = all.map((item) =>
        item.id === id
          ? {
              ...item,
              upvotes: Math.max(0, (item.upvotes || 0) + (increment ? 1 : -1)),
            }
          : item
      );
      localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(next));
      resolve(next);
    }, 120);
  });
}

export function updateSuggestionStatusPromise(id, status) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const all = readJson(localStorage, KEYS.SUGGESTIONS, []);
      const next = all.map((item) =>
        item.id === id ? { ...item, status } : item
      );
      localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(next));
      resolve(next);
    }, 160);
  });
}

export function deleteSuggestionPromise(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const all = readJson(localStorage, KEYS.SUGGESTIONS, []);
      const next = all.filter((item) => item.id !== id);
      localStorage.setItem(KEYS.SUGGESTIONS, JSON.stringify(next));
      resolve(next);
    }, 160);
  });
}

export function loadPollsPromise() {
  ensureSeededStorage();
  return new Promise((resolve) => {
    setTimeout(() => {
      const polls = readJson(localStorage, KEYS.POLLS, CAMPUS_POLLS);
      const voted = readJson(localStorage, KEYS.VOTED_POLLS, {});
      resolve({ polls, voted });
    }, 100);
  });
}

export function votePollPromise(pollId, optionId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const voted = readJson(localStorage, KEYS.VOTED_POLLS, {});
      if (voted[pollId]) {
        reject(new Error("You already voted on this poll."));
        return;
      }
      const polls = readJson(localStorage, KEYS.POLLS, CAMPUS_POLLS);
      const nextPolls = polls.map((p) =>
        p.id !== pollId
          ? p
          : {
              ...p,
              options: p.options.map((opt) =>
                opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
              ),
            }
      );
      const nextVoted = { ...voted, [pollId]: optionId };
      localStorage.setItem(KEYS.POLLS, JSON.stringify(nextPolls));
      localStorage.setItem(KEYS.VOTED_POLLS, JSON.stringify(nextVoted));
      resolve({ polls: nextPolls, voted: nextVoted });
    }, 120);
  });
}
