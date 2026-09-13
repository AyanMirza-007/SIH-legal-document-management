import React, { createContext, useState, useEffect } from "react";
import { authService } from "../services/authService";
import { USER_ROLES } from "../utils/constants";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const login = async (email, password, masterKey) => {
    setLoading(true);
    try {
      const { user } = await authService.login(email, password, masterKey);
      setUser(user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const { user } = await authService.register(userData);
      setUser(user);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const role = typeof user?.role === "string" ? user.role.toLowerCase() : "";
  const isAdmin = role === "admin" || role === "managing partner" || role === "super_admin";
  const isLawyer = role === "legal_officer" || role === "paralegal" || role === "senior_lawyer" || role === "junior_lawyer" || role === "admin" || role === "super_admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin,
        isLawyer
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
