import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi, getAuthToken, setAuthToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    if (!getAuthToken()) {
      setUser(null);
      setIsLoading(false);
      return null;
    }

    try {
      const response = await authApi.me();
      setUser(response.data.user);
      return response.data.user;
    } catch (error) {
      if (error.status !== 401) console.error("Could not restore session:", error.message);
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  useEffect(() => {
    const clearExpiredSession = () => setUser(null);
    window.addEventListener("bookgram:unauthorized", clearExpiredSession);
    return () => window.removeEventListener("bookgram:unauthorized", clearExpiredSession);
  }, []);

  const register = async (values) => {
    const response = await authApi.register(values);
    setAuthToken(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  };

  const login = async (values) => {
    const response = await authApi.login(values);
    setAuthToken(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    refreshUser,
  }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
