
import { create } from "zustand";
import type { Organization } from "../types";

interface AuthState {
  accessToken: string | null;
  organization: Organization | null;
  isAuthenticated: boolean;
  setAuth: (token: string, organization: Organization) => void;
  setAccessToken: (token: string) => void;
  setOrganization: (organization: Organization) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  organization: null,
  isAuthenticated: false,

  setAuth: (accessToken, organization) =>
    set({
      accessToken,
      organization,
      isAuthenticated: true,
    }),

  setAccessToken: (accessToken) =>
    set({
      accessToken,
      isAuthenticated: true,
    }),

  setOrganization: (organization) => set({ organization }),

  logout: () =>
    set({
      accessToken: null,
      organization: null,
      isAuthenticated: false,
    }),
}));
