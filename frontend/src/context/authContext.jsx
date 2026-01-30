import { createContext, useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import { SocketContext } from "./socketContext";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // Initialize auth from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");
    const userStr = localStorage.getItem("user");

    if (storedToken && storedRole) {
      setToken(storedToken);
      setRole(storedRole);
      try {
        const userData = userStr ? JSON.parse(userStr) : { role: storedRole };
        setUser(userData);
      } catch {
        setUser({ role: storedRole });
      }
    }
    setLoading(false);
  }, []);

  // Get socket from SocketContext instead of creating a new one
  const { socket, isConnected } = useContext(SocketContext);

  // Handle socket events for student removal
  useEffect(() => {
    if (!socket) {
      return;
    }

    if (role !== "student") {
      return;
    }

    console.log("✅ Setting up studentRemoved listener for student", {
      socketId: socket.id,
      socketConnected: socket.connected,
      role: role
    });

    const handleStudentRemoved = (data) => {
      console.log("🚨🚨🚨 STUDENT REMOVAL EVENT RECEIVED:", data);
      
      // Acknowledge receipt to backend
      socket.emit("acknowledgment", { 
        message: "Student received removal notification",
        timestamp: Date.now()
      });
      
      // Show error notification
      toast.error(
        data.message || "Your account has been removed by admin",
        {
          position: "top-center",
          autoClose: false,
          hideProgressBar: false,
          closeButton: true,
          pauseOnHover: false,
          draggable: false,
        }
      );

      // Wait before logout to let user see the notification
      setTimeout(() => {
        console.log("🧹 Clearing auth data and logging out");
        
        // Clear all auth data
        localStorage.clear();
        setUser(null);
        setToken(null);
        setRole(null);

        // Disconnect socket
        if (socket) {
          socket.disconnect();
        }

        // Redirect to login
        console.log("↩️ Redirecting to login page");
        window.location.href = "/login";
      }, 2500);
    };

    // Register listener
    socket.on("studentRemoved", handleStudentRemoved);
    console.log("✅✅ LISTENER REGISTERED for studentRemoved on socket", socket.id);

    // Cleanup listener
    return () => {
      console.log("🧹 Removing studentRemoved listener");
      socket.off("studentRemoved", handleStudentRemoved);
    };
  }, [socket, role]);

  const login = (newToken, newRole, userData) => {
    console.log("🔐 User logging in with role:", newRole);
    localStorage.setItem("token", newToken);
    localStorage.setItem("role", newRole);
    localStorage.setItem("loginTimestamp", Date.now().toString());
    const userObj = userData || { role: newRole };
    localStorage.setItem("user", JSON.stringify(userObj));
    
    // Force socket reconnection by disconnecting and letting context re-initialize
    if (socket && socket.connected) {
      console.log("🔌 Disconnecting old socket to force reconnection with new token");
      socket.disconnect();
    }
    
    setToken(newToken);
    setRole(newRole);
    setUser(userObj);
  };

  const logout = () => {
    console.log("👋 User logging out");
    localStorage.clear();
    setUser(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        logout, 
        loading, 
        socket, 
        isConnected,
        token,
        role 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

