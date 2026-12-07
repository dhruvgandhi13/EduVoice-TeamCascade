import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { FeedbackProvider } from "./context/FeedbackContext.jsx";
import LoadingScreen from "./components/LoadingScreen.jsx";
import Navbar from "./components/Navbar.jsx";
import AuthModals from "./components/AuthModals.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HomePage from "./pages/HomePage.jsx";

// Lazy-loaded routes for code splitting & production performance
const CoursesPage = lazy(() => import("./pages/CoursesPage.jsx"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage.jsx"));
const VoiceWallPage = lazy(() => import("./pages/VoiceWallPage.jsx"));
const StudentPortalLayout = lazy(() =>
  import("./pages/portal/StudentPortalLayout.jsx")
);
const SubmitFeedbackPage = lazy(() =>
  import("./pages/portal/SubmitFeedbackPage.jsx")
);
const FeedbackHistoryPage = lazy(() =>
  import("./pages/portal/FeedbackHistoryPage.jsx")
);
const StudentAnalyticsPage = lazy(() =>
  import("./pages/portal/StudentAnalyticsPage.jsx")
);
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.jsx"));
const AdminOverviewPage = lazy(() =>
  import("./pages/admin/AdminOverviewPage.jsx")
);
const AdminFeedbacksPage = lazy(() =>
  import("./pages/admin/AdminFeedbacksPage.jsx")
);
const AdminAcademicsPage = lazy(() =>
  import("./pages/admin/AdminAcademicsPage.jsx")
);
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage.jsx"));

function RouteFallback() {
  return (
    <div className="ev-route-loader" role="status" aria-live="polite">
      <div className="ev-spinner"></div>
      <span>Loading view...</span>
    </div>
  );
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <AuthModals />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:courseId" element={<CourseDetailPage />} />
          <Route path="/voice-wall" element={<VoiceWallPage />} />
          <Route path="/insights" element={<Navigate to="/voice-wall" replace />} />

          {/* Student Portal (Protected + Nested Routes) */}
          <Route
            path="/portal"
            element={
              <ProtectedRoute>
                <StudentPortalLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<SubmitFeedbackPage />} />
            <Route path="history" element={<FeedbackHistoryPage />} />
            <Route path="analytics" element={<StudentAnalyticsPage />} />
          </Route>

          {/* Admin Portal (Role-Protected + Nested Routes) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="feedbacks" element={<AdminFeedbacksPage />} />
            <Route path="academics" element={<AdminAcademicsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App({ skipSplash = false }) {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <FeedbackProvider>
            {!skipSplash && <LoadingScreen />}
            <AppRoutes />
          </FeedbackProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
