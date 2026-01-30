import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if token and admin data exist on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");
    const savedAdmin = localStorage.getItem("adminUser");
    
    if (savedToken && savedAdmin) {
      try {
        setToken(savedToken);
        setAdmin(JSON.parse(savedAdmin));
        axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
      } catch (err) {
        console.error("Error restoring admin session:", err);
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
      }
    }
    setLoading(false);
  }, []);

  // Setup axios interceptor with token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const adminLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/login`,
        { email, password }
      );
      const { token: newToken, user } = response.data;
      
      setToken(newToken);
      setAdmin(user);
      localStorage.setItem("adminToken", newToken);
      localStorage.setItem("adminUser", JSON.stringify(user));
      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
      
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Login failed";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    delete axios.defaults.headers.common["Authorization"];
  };

  const value = {
    admin,
    token,
    loading,
    error,
    adminLogin,
    adminLogout,
    isAuthenticated: !!token && !!admin,
    setAdmin  // Export for updating admin data if needed
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};
