import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/features/auth/store/authStore';

// API Base URL from environment variable
const API_BASE_URL =
    (typeof window !== 'undefined' && window.location.hostname === 'localhost')
        ? 'http://localhost:8080'
        : (import.meta.env.VITE_APP_SERVER_URL || 'https://i14a308.p.ssafy.io/be');

// Create axios instance
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, // Enable cookies for session management
});

// Request interceptor: Add authorization token
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().token; // Change source of truth
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor: Handle token refresh on 401
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // If 401 and not already retrying
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // Queue this request while refresh is in progress
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                        }
                        return apiClient(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Attempt to refresh token
                const response = await axios.post(
                    `${API_BASE_URL}/auth/refresh`,
                    {},
                    {
                        withCredentials: true, // Send refresh token cookie
                    }
                );

                const { accessToken } = response.data;

                // Store new token in AuthStore
                useAuthStore.setState({ token: accessToken });

                // Update authorization header
                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                }

                // Process queued requests
                processQueue(null, accessToken);

                // Retry original request
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Refresh failed - clear auth
                processQueue(refreshError as AxiosError, null);

                useAuthStore.getState().logout(); // Call store logout
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        // 500 Server Error
        if (error.response?.status === 500) {
            // Let the calling component handle it or show a toast
            return Promise.reject(error);
        }

        // 404 Not Found
        if (error.response?.status === 404) {
            return Promise.reject(error);
        }

        return Promise.reject(error);
    }
);
