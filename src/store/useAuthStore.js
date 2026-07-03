import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      permissions: [],
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => {
        set({ _hasHydrated: state });
      },

      login: (user, token) => {
        set({
          user,
          token,
          permissions: user.permissions || [],
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          permissions: [],
          isAuthenticated: false,
        });
      },

      updateUser: (data) => {
        set({
          user: { ...get().user, ...data },
          permissions: data.permissions || get().permissions,
        });
      },

      getToken: () => get().token,

      hasPermission: (permission) => get().permissions.includes(permission),
      hasAnyPermission: (...perms) => perms.some((p) => get().permissions.includes(p)),
      hasAllPermissions: (...perms) => perms.every((p) => get().permissions.includes(p)),
    }),
    {
      name: 'admin-auth',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export default useAuthStore;