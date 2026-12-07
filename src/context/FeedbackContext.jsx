import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { INITIAL_COURSE_DATA } from "../data/initialData.js";
import {
  loadPortalBundle,
  createFeedbackPromise,
  updateFeedbackPromise,
  deleteFeedbackPromise,
  saveCoursesPromise,
  resetAllDemoDataPromise,
  createSuggestionPromise,
  toggleUpvoteSuggestionPromise,
  updateSuggestionStatusPromise,
  deleteSuggestionPromise,
} from "../services/feedbackService.js";
import { useAuth } from "./AuthContext.jsx";

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const { users, currentUser, syncUsers } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [courseData, setCourseData] = useState(INITIAL_COURSE_DATA);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const bundle = await loadPortalBundle();
      setCourseData(bundle.courses);
      setFeedbacks(bundle.feedbacks);
      setSuggestions(bundle.suggestions || []);
      syncUsers(bundle.users);
    } catch (err) {
      setError(err.message || "Failed to load EduVoice data.");
    } finally {
      setLoading(false);
    }
  }, [syncUsers]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const submitFeedback = useCallback(
    async (payload) => {
      const result = await createFeedbackPromise(payload, currentUser);
      setFeedbacks(result.feedbacks);
      return result.entry;
    },
    [currentUser]
  );

  const updateFeedback = useCallback(async (id, updates) => {
    const result = await updateFeedbackPromise(id, updates);
    setFeedbacks(result.feedbacks);
    return result.updated;
  }, []);

  const deleteFeedback = useCallback(async (id) => {
    const next = await deleteFeedbackPromise(id);
    setFeedbacks(next);
    return next;
  }, []);

  // Admin Course / Subject / Teacher CRUD using Promises
  const addCourse = useCallback(
    async (courseName) => {
      const clean = courseName.trim();
      if (!clean) throw new Error("Course name is required.");
      if (courseData[clean]) throw new Error("Course already exists.");
      const next = { ...courseData, [clean]: {} };
      const saved = await saveCoursesPromise(next);
      setCourseData(saved);
      return saved;
    },
    [courseData]
  );

  const deleteCourse = useCallback(
    async (courseName) => {
      const next = { ...courseData };
      delete next[courseName];
      const saved = await saveCoursesPromise(next);
      setCourseData(saved);
      return saved;
    },
    [courseData]
  );

  const addSubjectAndTeacher = useCallback(
    async ({ courseName, subjectName, teacherName }) => {
      const cleanSubject = subjectName.trim();
      const cleanTeacher = teacherName.trim();
      if (!courseName || !cleanSubject || !cleanTeacher) {
        throw new Error("Course, subject, and teacher name are all required.");
      }
      const existingCourse = courseData[courseName] || {};
      const existingTeachers = existingCourse[cleanSubject] || [];
      if (existingTeachers.includes(cleanTeacher)) {
        throw new Error("This teacher is already assigned to that subject.");
      }
      const next = {
        ...courseData,
        [courseName]: {
          ...existingCourse,
          [cleanSubject]: [...existingTeachers, cleanTeacher],
        },
      };
      const saved = await saveCoursesPromise(next);
      setCourseData(saved);
      return saved;
    },
    [courseData]
  );

  const removeTeacherFromSubject = useCallback(
    async ({ courseName, subjectName, teacherName }) => {
      const existingCourse = courseData[courseName];
      if (!existingCourse || !existingCourse[subjectName]) return;
      const remainingTeachers = existingCourse[subjectName].filter(
        (t) => t !== teacherName
      );
      const nextCourse = { ...existingCourse };
      if (remainingTeachers.length === 0) {
        delete nextCourse[subjectName];
      } else {
        nextCourse[subjectName] = remainingTeachers;
      }
      const next = { ...courseData, [courseName]: nextCourse };
      const saved = await saveCoursesPromise(next);
      setCourseData(saved);
      return saved;
    },
    [courseData]
  );

  const resetDemoData = useCallback(async () => {
    const bundle = await resetAllDemoDataPromise();
    setCourseData(bundle.courses);
    setFeedbacks(bundle.feedbacks);
    setSuggestions(bundle.suggestions || []);
    syncUsers(bundle.users);
    return bundle;
  }, [syncUsers]);

  const createSuggestion = useCallback(async (payload) => {
    const result = await createSuggestionPromise(payload);
    setSuggestions(result.suggestions);
    return result.entry;
  }, []);

  const toggleUpvoteSuggestion = useCallback(async (id, increment = true) => {
    const next = await toggleUpvoteSuggestionPromise(id, increment);
    setSuggestions(next);
    return next;
  }, []);

  const updateSuggestionStatus = useCallback(async (id, status) => {
    const next = await updateSuggestionStatusPromise(id, status);
    setSuggestions(next);
    return next;
  }, []);

  const deleteSuggestion = useCallback(async (id) => {
    const next = await deleteSuggestionPromise(id);
    setSuggestions(next);
    return next;
  }, []);

  // Memoized derived stats for Homepage, Student Analytics & Admin Overview
  const stats = useMemo(() => {
    const totalFeedbacks = feedbacks.length;
    const sum = feedbacks.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
    const avgNumeric = totalFeedbacks > 0 ? sum / totalFeedbacks : 0;
    const avgDisplay = totalFeedbacks > 0 ? `${avgNumeric.toFixed(1)} / 5` : "–";

    const courseCounts = {};
    const statusCounts = { Pending: 0, Reviewed: 0, Resolved: 0 };
    const ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const teacherMap = {};

    feedbacks.forEach((fb) => {
      courseCounts[fb.course] = (courseCounts[fb.course] || 0) + 1;
      const st = fb.status || "Pending";
      statusCounts[st] = (statusCounts[st] || 0) + 1;
      const r = Math.min(5, Math.max(1, Number(fb.rating) || 5));
      ratingDist[r] = (ratingDist[r] || 0) + 1;

      if (fb.teacher) {
        if (!teacherMap[fb.teacher]) {
          teacherMap[fb.teacher] = {
            teacher: fb.teacher,
            course: fb.course,
            subject: fb.subject,
            count: 0,
            sum: 0,
          };
        }
        teacherMap[fb.teacher].count += 1;
        teacherMap[fb.teacher].sum += Number(fb.rating) || 0;
      }
    });

    const teacherRankings = Object.values(teacherMap)
      .map((t) => ({
        ...t,
        avg: Number((t.sum / t.count).toFixed(2)),
      }))
      .sort((a, b) => b.avg - a.avg || b.count - a.count);

    const courseAverages = Object.keys(courseData).map((course) => {
      const items = feedbacks.filter((f) => f.course === course);
      const total = items.length;
      const avg =
        total > 0
          ? Number(
              (
                items.reduce((s, x) => s + (Number(x.rating) || 0), 0) / total
              ).toFixed(2)
            )
          : 0;
      return {
        course,
        count: total,
        avg,
        subjectsCount: Object.keys(courseData[course] || {}).length,
      };
    });

    const studentCount = users.filter((u) => u.role !== "admin").length;

    return {
      students: studentCount,
      totalUsers: users.length,
      courses: Object.keys(courseData).length,
      feedbacks: totalFeedbacks,
      avg: avgDisplay,
      avgNumeric,
      courseCounts,
      statusCounts,
      ratingDist,
      teacherRankings,
      courseAverages,
    };
  }, [feedbacks, courseData, users]);

  const value = useMemo(
    () => ({
      feedbacks,
      courseData,
      suggestions,
      loading,
      error,
      stats,
      refreshAll,
      submitFeedback,
      updateFeedback,
      deleteFeedback,
      addCourse,
      deleteCourse,
      addSubjectAndTeacher,
      removeTeacherFromSubject,
      resetDemoData,
      createSuggestion,
      toggleUpvoteSuggestion,
      updateSuggestionStatus,
      deleteSuggestion,
    }),
    [
      feedbacks,
      courseData,
      suggestions,
      loading,
      error,
      stats,
      refreshAll,
      submitFeedback,
      updateFeedback,
      deleteFeedback,
      addCourse,
      deleteCourse,
      addSubjectAndTeacher,
      removeTeacherFromSubject,
      resetDemoData,
      createSuggestion,
      toggleUpvoteSuggestion,
      updateSuggestionStatus,
      deleteSuggestion,
    ]
  );

  return (
    <FeedbackContext.Provider value={value}>
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }
  return ctx;
}
