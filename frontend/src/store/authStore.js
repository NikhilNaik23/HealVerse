import { create } from "zustand";
import { apiRequest, getToken, setToken } from "../lib/api";

export const useAuthStore = create((set, get) => ({
  token: getToken(),
  user: null, // { authType: 'Patient'|'Staff', role: 'patient'|'admin'|'doctor'|..., profile: {...} }
  loading: false,
  initialized: false,

  fetchProfile: async () => {
    const token = getToken();
    if (!token) {
      set({ user: null, token: null, initialized: true, loading: false });
      return null;
    }
    set({ loading: true });
    try {
      const data = await apiRequest("/api/profile");
      if (data.patient) {
        const user = {
          authType: "Patient",
          role: "patient",
          profile: data.patient,
        };
        set({ user, token, loading: false, initialized: true });
        return user;
      }
      if (data.staff) {
        const user = {
          authType: "Staff",
          role: data.staff.role,
          profile: data.staff,
        };
        set({ user, token, loading: false, initialized: true });
        return user;
      }
      set({ user: null, loading: false, initialized: true });
      return null;
    } catch (err) {
      setToken(null);
      set({ user: null, token: null, loading: false, initialized: true });
      return null;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await apiRequest("/api/login", {
        method: "POST",
        body: { email, password },
      });
      setToken(data.token);
      set({ token: data.token });
      const user = await get().fetchProfile();
      return { success: true, message: data.message, user };
    } catch (err) {
      set({ loading: false });
      return { success: false, message: err.message };
    }
  },

  registerPatient: async (payload) => {
    set({ loading: true });
    try {
      const data = await apiRequest("/api/register", {
        method: "POST",
        body: payload,
      });
      setToken(data.token);
      set({ token: data.token });
      const user = await get().fetchProfile();
      return { success: true, message: data.message, user };
    } catch (err) {
      set({ loading: false });
      return { success: false, message: err.message };
    }
  },

  logout: () => {
    setToken(null);
    set({ token: null, user: null, initialized: true });
  },
}));
