import { Navigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
import { toast } from "react-toastify";

export default function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 🚫 Not logged in
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    // ⏰ Token expired
    if (decoded.exp * 1000 < Date.now()) {
      localStorage.clear();
      toast.error("Session expired. Please login again.");
      return <Navigate to="/login" replace />;
    }

    // 🎭 Role mismatch
    if (allowedRole && role !== allowedRole) {
      return <Navigate to="/login" replace />;
    }

    return children;
  } catch (err) {
    // Invalid token
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }
}
