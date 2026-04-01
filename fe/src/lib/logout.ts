import { logout as logoutApi } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/features/auth/store/authStore';

/**
 * Logout utility function
 * Handles complete logout flow:
 * 1. Call backend logout API
 * 2. Clear local storage
 * 3. Clear auth store
 * 4. Redirect to public page
 */
export const handleLogout = async () => {
    try {
        // Call backend logout API
        await logoutApi();
    } catch (error) {
        console.error('Logout API error:', error);
        // Continue with local cleanup even if API fails
    } finally {
        // Clear local storage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('auth-storage');
        localStorage.removeItem('lastActivityTime');

        // Clear auth store
        useAuthStore.getState().logout();

        // Redirect to root intro page
        window.location.href = '/';
    }
};
