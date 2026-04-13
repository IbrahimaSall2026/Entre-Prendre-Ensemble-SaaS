import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  organization_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  avatar_url?: string;
}

interface Organization {
  id: string;
  name: string;
  email: string;
  subscription_plan: string;
  status: string;
}

interface AuthState {
  user: User | null;
  organization: Organization | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (userData: { user: User; token: string; organization: Organization }) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  updateOrganization: (organization: Partial<Organization>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      organization: null,
      token: null,
      isAuthenticated: false,
      
      login: (userData) => {
        set({
          user: userData.user,
          organization: userData.organization,
          token: userData.token,
          isAuthenticated: true,
        });
      },
      
      logout: () => {
        set({
          user: null,
          organization: null,
          token: null,
          isAuthenticated: false,
        });
      },
      
      updateUser: (userData) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: { ...currentUser, ...userData },
          });
        }
      },
      
      updateOrganization: (orgData) => {
        const currentOrg = get().organization;
        if (currentOrg) {
          set({
            organization: { ...currentOrg, ...orgData },
          });
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
