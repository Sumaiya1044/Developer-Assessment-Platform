import { create } from "zustand";
import type { UserRole } from "../../lib/auth";

type AuthState = {
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  setAuth: (token: string, role: UserRole) => void;
  logout: () => void;
  initializeAuth: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  role: null,
  isAuthenticated: false,

  setAuth: (token, role) => {
    localStorage.setItem("accessToken", token);
    localStorage.setItem("userRole", role);

    set({
      token,
      role,
      isAuthenticated: true,
    });
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userRole");

    set({
      token: null,
      role: null,
      isAuthenticated: false,
    });
  },

  initializeAuth: () => {
    const token = localStorage.getItem("accessToken");
    const role = localStorage.getItem("userRole") as UserRole | null;

    set({
      token,
      role,
      isAuthenticated: Boolean(token && role),
    });
  },
}));
