import { useEffect, useCallback } from 'react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { AUTO_LOGOUT_TIME, STORAGE_KEY } from "@/features/auth/constants";

export const useAutoLogout = () => {
    const { isAuthenticated } = useAuthStore();

    // 활동 시간 업데이트 함수
    const updateActivityTime = useCallback(() => {
        localStorage.setItem(STORAGE_KEY, Date.now().toString());
    }, []);

    // 0. 로그인 상태 변경 감지 (안전장치)
    useEffect(() => {
        if (isAuthenticated) {
            updateActivityTime();
        }
    }, [isAuthenticated, updateActivityTime]);

    // 1. 사용자 액션 감지 (Alive Signal)
    useEffect(() => {
        if (!isAuthenticated) return;

        // 초기 시간 설정
        if (!localStorage.getItem(STORAGE_KEY)) {
            updateActivityTime();
        }

        const handleActivity = () => {
            const lastTime = localStorage.getItem(STORAGE_KEY);
            if (lastTime) {
                const elapsed = Date.now() - parseInt(lastTime, 10);

                // 만료되지 않았을 때만 갱신 (만료된 상태면 갱신 안 함 -> 이동 시 가드에 걸림)
                if (elapsed <= AUTO_LOGOUT_TIME) {
                    updateActivityTime();
                }
            } else {
                updateActivityTime();
            }
        };

        const events = ['mousedown', 'keypress', 'scroll', 'touchstart', 'click'];

        events.forEach((event) => {
            window.addEventListener(event, handleActivity);
        });

        return () => {
            events.forEach((event) => {
                window.removeEventListener(event, handleActivity);
            });
        };
    }, [isAuthenticated, updateActivityTime]);
};
