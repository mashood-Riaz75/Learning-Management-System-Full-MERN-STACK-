import { useEffect, useRef, useState, useCallback } from "react";

export const useSocket = (token, role) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [studentRemovalData, setStudentRemovalData] = useState(null);
  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const removalCallbackRef = useRef(null);

  // Allow setting custom callback for removal event - stable function
  const setRemovalCallback = useCallback((callback) => {
    console.log("🔧 Callback set in useSocket");
    removalCallbackRef.current = callback;
  }, []);

  useEffect(() => {
    // Only initialize socket for students with valid token
    if (!token || role !== "student") {
      return;
    }

    // Prevent multiple connections
    if (socketRef.current?.connected) {
      return;
    }

    const initializeSocket = async () => {
      try {
        const { default: io } = await import("socket.io-client");
        
        const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
        
        console.log("🔌 Initializing socket connection to:", backendUrl);
        
        const newSocket = io(backendUrl, {
          auth: {
            token: token,
          },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 15,
          forceNew: false,
          transports: ["websocket", "polling"],
        });

        // Connection event
        newSocket.on("connect", () => {
          console.log("✅ Socket connected successfully", newSocket.id);
          setIsConnected(true);
          
          // Clear any pending reconnect timeouts
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
        });

        // Disconnect event
        newSocket.on("disconnect", (reason) => {
          console.log("❌ Socket disconnected:", reason);
          setIsConnected(false);
          
          // Only auto-reconnect for certain reasons
          if (reason === "io server disconnect") {
            // Server disconnected, reconnect manually
            console.log("🔄 Attempting to reconnect...");
            reconnectTimeoutRef.current = setTimeout(() => {
              newSocket.connect();
            }, 2000);
          }
        });

        // Connection error
        newSocket.on("connect_error", (error) => {
          console.error("❌ Socket connection error:", error);
        });

        // Listen for student removal event
        newSocket.on("studentRemoved", (data) => {
          console.log("🚨 Student removal event received in useSocket:", data);
          setStudentRemovalData(data);
          
          // Call custom callback if set
          console.log("🔍 Checking if callback is set...", removalCallbackRef.current);
          if (removalCallbackRef.current) {
            console.log("✅ Calling removal callback...");
            removalCallbackRef.current(data);
          } else {
            console.warn("⚠️  No removal callback set!");
          }
          
          // Acknowledge receipt
          newSocket.emit("acknowledgment", { received: true });
        });

        socketRef.current = newSocket;
        setSocket(newSocket);
      } catch (error) {
        console.error("Error initializing socket:", error);
      }
    };

    initializeSocket();

    // Cleanup function
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        console.log("🧹 Cleaning up socket connection");
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [token, role]);

  return { socket, isConnected, studentRemovalData, setRemovalCallback };
};
