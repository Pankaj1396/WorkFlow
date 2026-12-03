import { createContext, useContext, useEffect, useState } from "react";

import api from "../api/axios.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("workflow_token"));
  const [loading, setLoading] = useState(true);

  // Restore the user's session after page refresh
  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await api.get("/auth/me");
      setUser(response.data.data);

      setLoading(false);
    };

    restoreSession();
  }, [token]);

  //Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token: accessToken, data: userData } = response.data;

    localStorage.setItem("workflow_token", accessToken);
    setToken(accessToken);
    setUser(userData);

    return userData;
  };

  // Register
  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    const { token: accessToken, data: userData } = response.data;

    localStorage.setItem("workflow_token", accessToken);
    setToken(accessToken);
    setUser(userData);

    return userData;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("workflow_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
