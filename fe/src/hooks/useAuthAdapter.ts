
import { useAuthStore } from '@/features/auth/store/authStore';

type Role = "YOUTH" | "COUNSELOR" | "CLIENT";

interface AuthState {
    isAuthenticated: boolean;
    role: Role | null;
}

/**
 * useAuthAdapter
 * - authStore의 어댑터 역할
 * - router.tsx에서 요구하는 형식으로 변환
 */
export function useAuthAdapter(): AuthState {
    const { isAuthenticated, user } = useAuthStore();
    return {
        isAuthenticated,
        role: user?.role ?? null,
    };
}
