import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

import { useAuth } from "./AuthContext.jsx";
import api from "../api/axios.js";

const SocketContext = createContext(null);

// Get backend origin from existing Axios configuration
const SOCKET_URL = new URL(api.defaults.baseURL, window.location.origin).origin;

export const SocketProvider = ({ children }) => {
  const { user, token, loading } = useAuth();

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Wait until authentication restoration finishes
    if (loading) return;

    // Disconnect if user is logged out
    if (!user || !token) {
      setSocket(null);
      setIsConnected(false);
      return;
    }

    // Create authenticated Socket.IO connection
    const socketInstance = io(SOCKET_URL, {
      auth: {
        token,
      },
      withCredentials: true,
    });

    setSocket(socketInstance);

    socketInstance.on("connect", () => {
      console.log("Socket connected:", socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      setIsConnected(false);
    });

    socketInstance.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
      setIsConnected(false);
    });

    // Cleanup connection when user logs out or token changes
    return () => {
      socketInstance.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [user, token, loading]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
