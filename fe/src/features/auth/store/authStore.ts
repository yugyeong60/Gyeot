import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = "YOUTH" | "COUNSELOR" | "CLIENT";

interface AuthState {
    token: string | null;
    user: {
        id: string;
        name: string;
        role: Role;
    } | null;
    isAuthenticated: boolean;
    login: (token: string | null, user: any) => void;
    setUser: (user: any) => void;
    logout: () => void;
}

// Zustand Store with Persistence
export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            isAuthenticated: false,
            login: (token, user) => set({ token, user, isAuthenticated: true }),
            setUser: (user) => set({ user }),
            logout: () => {
                set({ isAuthenticated: false, user: null, token: null });
                localStorage.removeItem('auth-storage');
            },
        }),
        {
            name: 'auth-storage', // name of the item in the storage (must be unique)
        }
    )
);
