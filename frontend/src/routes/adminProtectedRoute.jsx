import React, { useContext, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AdminAuthContext } from "../context/adminAuthContext";

export default function AdminProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useContext(AdminAuthContext);
  const location = useLocation();

  // If admin is authenticated and tries to go anywhere except admin-dashboard or logout, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && location.pathname !== "/admin-dashboard") {
      // Only check if not already at admin-dashboard
      if (location.pathname !== "/admin-login") {
        // Allow redirect only if trying to access admin-login for logout purposes
      }
    }
  }, [isAuthenticated, location.pathname]);

  if (loading) {
    return (
      <div className="loading-container">
        <div style={{ 
          textAlign: "center", 
          padding: "40px", 
          fontSize: "16px",
          color: "#666"
        }}>
          Loading...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
}
