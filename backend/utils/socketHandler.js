import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;
const connectedUsers = new Map(); // Store userId -> socketId mapping

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 60000,
  });

  // Socket authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication error - No token provided"));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      return next(new Error("Authentication error - Invalid token"));
    }
  });

  // Socket connection
  io.on("connection", (socket) => {
    const userId = socket.userId;
    connectedUsers.set(userId, socket.id);

    console.log(`✅ User connected: ${userId} (Socket: ${socket.id})`);

    // Notify others that user is online
    io.emit("userOnline", { userId, timestamp: new Date() });

    // Handle disconnect
    socket.on("disconnect", () => {
      connectedUsers.delete(userId);
      console.log(`❌ User disconnected: ${userId}`);
      io.emit("userOffline", { userId, timestamp: new Date() });
    });

    // Listen for event acknowledgment
    socket.on("acknowledgment", (data) => {
      console.log(`✅ Client acknowledged event`);
    });
  });

  return io;
};

// Emit event to specific user with retry mechanism
export const emitToUser = (userId, eventName, data, retries = 3) => {
  if (!io) {
    console.error("❌ Socket.IO not initialized");
    return false;
  }

  const socketId = connectedUsers.get(userId);
  console.log(`\n🔍 emitToUser called for user: ${userId}`);
  console.log(`   Connected users map:`, Array.from(connectedUsers.entries()));
  console.log(`   Looking for userId: ${userId}, Socket ID found: ${socketId || "NOT FOUND"}`);
  
  if (socketId) {
    console.log(`✅ Emitting "${eventName}" to user ${userId} (socket: ${socketId})`);
    try {
      io.to(socketId).emit(eventName, data);
      console.log(`✅✅ Event "${eventName}" successfully emitted`);
      return true;
    } catch (error) {
      console.error(`❌ Error emitting event: ${error.message}`);
      return false;
    }
  } else {
    console.warn(`⚠️  User ${userId} not found in connection map. Available users:`, Array.from(connectedUsers.keys()));
    
    // Retry if user not connected yet
    if (retries > 0) {
      console.log(`⏳ Retrying in 500ms... (${retries} retries left)`);
      setTimeout(() => {
        emitToUser(userId, eventName, data, retries - 1);
      }, 500);
      return true;
    }
    return false;
  }
};

// Emit event to all connected users
export const emitToAll = (eventName, data) => {
  if (!io) {
    console.error("❌ Socket.IO not initialized");
    return false;
  }
  const connectedCount = Object.keys(io.sockets.sockets).length;
  console.log(`📢 Broadcasting "${eventName}" to ${connectedCount} connected socket(s)`);
  console.log(`📊 Connected users:`, Array.from(connectedUsers.keys()));
  io.emit(eventName, data);
  console.log(`✅ Event "${eventName}" emitted successfully`);
  return true;
};

// Get all connected users
export const getConnectedUsers = () => {
  return Array.from(connectedUsers.keys());
};

// Check if user is online
export const isUserOnline = (userId) => {
  return connectedUsers.has(userId);
};

export const getIO = () => io;

