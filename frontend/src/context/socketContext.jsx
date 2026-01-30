import { createContext, useEffect, useState } from "react";
import io from "socket.io-client";

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastLoginTime, setLastLoginTime] = useState(null);

  // Watch for login changes
  useEffect(() => {
    const checkLogin = () => {
      const timestamp = localStorage.getItem("loginTimestamp");
      if (timestamp && timestamp !== lastLoginTime) {
        console.log("📝 Login detected, forcing socket reconnect");
        setLastLoginTime(timestamp);
        // Trigger socket effect to run
        window.dispatchEvent(new Event("login"));
      }
    };

    // Check on interval
    const interval = setInterval(checkLogin, 100);
    return () => clearInterval(interval);
  }, [lastLoginTime]);

  useEffect(() => {
    // Get token whenever it changes (on login/logout)
    const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

    console.log("🔄 Socket effect running - token present:", !!token);

    // Disconnect old socket if it exists
    if (socket) {
      console.log("🔌 Disconnecting previous socket");
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
    }

    if (token) {
      console.log("🔌 Initializing new socket with token");
      const newSocket = io(backendUrl, {
        auth: {
          token: token,
        },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
        forceNew: false,
      });

      newSocket.on("connect", () => {
        console.log("✅ Socket connected with ID:", newSocket.id);
        setIsConnected(true);
      });

      newSocket.on("disconnect", (reason) => {
        console.log("❌ Socket disconnected:", reason);
        setIsConnected(false);
      });

      newSocket.on("connect_error", (error) => {
        console.error("❌ Socket connection error:", error);
      });

      // Listen for deletion completed event
      newSocket.on("deletionCompleted", (data) => {
        console.log("📢 deletionCompleted event received in context:", data);
      });

      // Listen for student removed event  
      newSocket.on("studentRemoved", (data) => {
        console.log("🚨 studentRemoved event received in socketContext:", data);
      });

      setSocket(newSocket);

      return () => {
        console.log("🧹 Cleaning up socket connection on unmount/token change");
        newSocket.disconnect();
      };
    } else {
      console.log("❌ No token - socket not initialized");
      setSocket(null);
    }
  }, [lastLoginTime]); // Re-run when login happens // Only run on mount

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
