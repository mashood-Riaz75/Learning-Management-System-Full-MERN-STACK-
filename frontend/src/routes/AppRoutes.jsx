import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useContext, useEffect } from "react";
import Landing from "../pages/home/landing";
import Login from "../pages/auth/login";
import Register from "../pages/auth/Register";
import TeacherDashboard from "../pages/teacher/TeacherDashboard";
import StudentDashboard from "../pages/student/StudentDashboard";
import AdminDashboard from "../pages/admin/adminDashboard";
import PrivateRoute from "./PrivateRoute";
import AdminProtectedRoute from "./adminProtectedRoute";
import { AdminAuthProvider, AdminAuthContext } from "../context/adminAuthContext";

function AdminDashboardGuard() {
  const { isAuthenticated } = useContext(AdminAuthContext);
  const location = useLocation();

  useEffect(() => {
    // If admin is authenticated and tries to navigate away from admin-dashboard, prevent it
    if (isAuthenticated && location.pathname !== "/admin-dashboard" && location.pathname !== "/admin-login") {
      // Log attempt (optional for debugging)
      console.log("Admin tried to navigate to:", location.pathname, "- Redirecting to dashboard");
      // The redirect will happen through the router
    }
  }, [isAuthenticated, location.pathname]);

  return null;
}

function RoutesContent() {
  const { isAuthenticated } = useContext(AdminAuthContext);
  const location = useLocation();

  // Redirect admin users away from other pages
  if (isAuthenticated && location.pathname !== "/admin-dashboard" && location.pathname !== "/admin-login") {
    return <Navigate to="/admin-dashboard" replace />;
  }

  return (
    <>
      <AdminDashboardGuard />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Routes */}
        <Route
          path="/admin-dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* Teacher Routes */}
        <Route
          path="/teacher-dashboard"
          element={
            <PrivateRoute role="teacher">
              <TeacherDashboard />
            </PrivateRoute>
          }
        />

        {/* Student Routes */}
        <Route
          path="/student-dashboard"
          element={
            <PrivateRoute role="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />

        {/* Default Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function AppRoutes() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <RoutesContent />
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
