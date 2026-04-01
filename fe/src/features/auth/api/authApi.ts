import { apiClient } from '@/lib/axios';
import type { AuthUser, YouthSignupData, CounselorSignupData } from '@/types/auth';

// ============================================
// Signup API Functions (Backend Integration)
// ============================================

/**
 * Youth signup
 * POST /youth/info
 */
export const signupYouth = async (data: YouthSignupData): Promise<void> => {
    await apiClient.post('/youth/info', data);
};

/**
 * Counselor signup
 * POST /counselor/info
 */
export const signupCounselor = async (data: CounselorSignupData, imageFile?: File | null): Promise<void> => {
    const formData = new FormData();

    // 1. JSON Data (wrapped in Blob)
    const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    formData.append('request', jsonBlob);

    // 2. Image
    // If user provided a file, use it. Otherwise send an empty placeholder.
    if (imageFile) {
        formData.append('image', imageFile);
    } else {
        const emptyFile = new File([""], "empty.jpg", { type: "image/jpeg" });
        formData.append('image', emptyFile);
    }

    await apiClient.post('/counselor/info', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};



// ============================================
// Mock Functions (Keep for development)
// ============================================

// 2. Mock Counselor Certification Check
// 8자리 숫자면 통과
export const checkCounselorCert = async (certNumber: string): Promise<boolean> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const isValid = /^\d{8}$/.test(certNumber);
            resolve(isValid);
        }, 600);
    });
};

// ============================================
// Real API Functions (Backend Integration)
// ============================================

/**
 * Get current user information
 * GET /auth/me
 */
export const getCurrentUser = async (): Promise<AuthUser> => {
    try {
        const response = await apiClient.get('/auth/me');

        // Backend Response Structure:
        // {
        //   status: 200,
        //   message: "...",
        //   data: {
        //     userId: 13,
        //     role: "YOUTH",
        //     status: "ACTIVE"
        //   }
        // }

        const apiData = response.data.data;

        // Map backend data to frontend AuthUser interface
        const user: AuthUser = {
            id: String(apiData.userId),
            role: apiData.role,
            // Fallback for missing fields (Backend needs to send these or we fetch them separately)
            name: apiData.name || '사용자',
            email: apiData.email || '',
            profileImage: apiData.profileImage
        };

        return user;
    } catch (error) {
        throw error;
    }
};

/**
 * Refresh access token
 * POST /auth/refresh
 * Note: This is called automatically by axios interceptor
 */
export const refreshToken = async (): Promise<{ accessToken: string }> => {
    const response = await apiClient.post('/auth/refresh');
    return response.data;
};

/**
 * Logout user
 * POST /auth/logout
 */
export const logout = async (): Promise<void> => {
    await apiClient.post('/auth/logout');
};

