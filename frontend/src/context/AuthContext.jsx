
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("herharmony_user")
      );
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const login = useCallback(async (credentials) => {
    setLoading(true);

    try {
      const response = await api.post(
        "/api/auth/login",
        credentials
      );

      if (!response?.token) {
        throw new Error("The server did not return a JWT token.");
      }

      const userData = {
        userId: response.userId,
        fullName: response.fullName,
        email: response.email,
      };

      localStorage.setItem("herharmony_token", response.token);
      localStorage.setItem(
        "herharmony_user",
        JSON.stringify(userData)
      );

      setUser(userData);

      return response;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (details) => {
    setLoading(true);

    try {
      return await api.post("/api/auth/register", details);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("herharmony_token");
    localStorage.removeItem("herharmony_user");
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();

    window.addEventListener(
      "herharmony:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "herharmony:unauthorized",
        handleUnauthorized
      );
    };
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
