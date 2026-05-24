import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  currentUser: any | null;
  token: string | null;

  // ✅ ADD THIS
  compareIds: string[];

  toggleCompare: (id: string) => { ok: boolean; error?: string };

  login: any;
  signup: any;
  logout: any;
  rehydrate: any;
}

export const useStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      token: null,

      // ✅ ADD THIS
      compareIds: [],

      toggleCompare: (id) => {
        const { compareIds } = get();

        if (compareIds.includes(id)) {
          set({ compareIds: compareIds.filter((x) => x !== id) });
          return { ok: true };
        }

        if (compareIds.length >= 3) {
          return { ok: false, error: "Max 3 products allowed" };
        }

        set({ compareIds: [...compareIds, id] });
        return { ok: true };
      },

      login: async (email, password) => {
        try {
          const res = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });

          const data = await res.json();

          if (!res.ok) {
            return { ok: false, error: data.error };
          }

          set({ currentUser: data.user, token: data.token });
          localStorage.setItem("token", data.token);

          return { ok: true };
        } catch {
          return { ok: false, error: "Network error" };
        }
      },

      signup: async (name, email, password, role) => {
        try {
          const res = await fetch("http://localhost:3000/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, role }),
          });

          const data = await res.json();

          if (!res.ok) {
            return { ok: false, error: data.error };
          }

          localStorage.setItem("token", data.token); // 🔥 ADD THI;

          return { ok: true };
        } catch {
          return { ok: false, error: "Network error" };
        }
      },
      logout: () => set({ currentUser: null, token: null }),

      rehydrate: async () => {
        const token = get().token;
        if (!token) return;

        try {
          const res = await fetch("http://localhost:3000/api/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const data = await res.json();

          if (!res.ok) throw new Error();

          set({ currentUser: data.user });
        } catch {
          set({ currentUser: null, token: null });
        }
      },
    }),
    {
      name: "investlens-auth",
      partialize: (state) => ({
        token: state.token,
        compareIds: state.compareIds, // ✅ IMPORTANT
      }),
    }
  )
);