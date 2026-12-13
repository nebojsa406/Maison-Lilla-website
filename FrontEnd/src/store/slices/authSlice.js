import { getApiUrl, readResponse } from "../api.js";

export const createAuthSlice = (set) => ({
  accessToken: null,
  authUser: null,
  authReady: false,
  authLoading: false,
  authError: null,

  loginUser: async (email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const data = await readResponse(
        await fetch(`${getApiUrl()}/user/login`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }),
      );
      set({
        accessToken: data.accessToken,
        authUser: data.user,
        authReady: true,
        authLoading: false,
      });
      return data.user;
    } catch (error) {
      set({
        authLoading: false,
        authReady: true,
        authError: error.message,
      });
      throw error;
    }
  },

  refreshSession: async () => {
    try {
      const data = await readResponse(
        await fetch(`${getApiUrl()}/user/refresh`, {
          method: "POST",
          credentials: "include",
        }),
      );
      set({
        accessToken: data.accessToken,
        authUser: data.user,
        authReady: true,
        authError: null,
      });
      return data.accessToken;
    } catch (error) {
      if (error.status === 401) {
        set({
          accessToken: null,
          authUser: null,
          authReady: true,
          authError: null,
        });
        return null;
      }

      set({ authReady: true, authError: error.message });
      throw error;
    }
  },

  logoutUser: async () => {
    try {
      await readResponse(
        await fetch(`${getApiUrl()}/user/logout`, {
          method: "POST",
          credentials: "include",
        }),
      );
    } finally {
      set({
        accessToken: null,
        authUser: null,
        authReady: true,
        authLoading: false,
        authError: null,
      });
    }
  },

  clearAuthError: () => set({ authError: null }),
});
