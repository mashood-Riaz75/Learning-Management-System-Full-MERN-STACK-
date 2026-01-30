import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

export const useSocketConnection = () => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // Check for token whenever component mounts or localStorage changes
    const initSocket = () => {
      const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
      const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

      console.log("🔌 useSocketConnection effect - token present:", !!token);

      // Disconnect old socket
      if (socketRef.current) {
        console.log("🔌 Disconnecting old socket");
        socketRef.current.disconnect();
        socketRef.current = null;
      }

      if (token) {
        console.log("🔌 Creating new socket connection");
        const newSocket = io(backendUrl, {
          auth: { token },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 15,
          forceNew: false,
        });

        newSocket.on("connect", () => {
          console.log("✅ Socket connected:", newSocket.id);
          setIsConnected(true);
        });

        newSocket.on("disconnect", (reason) => {
          console.log("❌ Socket disconnected:", reason);
          setIsConnected(false);
        });

        newSocket.on("connect_error", (error) => {
          console.error("❌ Socket connection error:", error);
        });

        socketRef.current = newSocket;
        setSocket(newSocket);
      } else {
        console.log("❌ No token - socket will not initialize");
        setSocket(null);
      }
    };

    initSocket();

    // Cleanup
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  return { socket, isConnected };
};
