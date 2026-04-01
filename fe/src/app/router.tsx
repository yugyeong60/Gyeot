// src/app/router.tsx

import { useState, useEffect } from "react";
import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router-dom";
import CounselorLayout from "@/layouts/CounselorLayout";
import CounselorHomePage from "@/features/home/pages/CounselorHomePage";
// import LandingPage from "@/features/home/pages/LandingPage"; // 불필요해진 랜딩페이지 제거
import LoginPage from "@/features/auth/pages/LoginPage";
import LoginSuccessPage from "@/features/auth/pages/LoginSuccessPage";
import RoleSelectPage from "@/features/auth/pages/RoleSelectPage";
import YouthSignupPage from "@/features/auth/pages/YouthSignupPage";
import CounselorSignupPage from "@/features/auth/pages/CounselorSignupPage";
import CounselorMyPage from "@/features/mypage/counselor/pages/CounselorMyPage";
import ScheduleDetailPage from "@/features/mypage/counselor/pages/ScheduleDetailPage";
import CounselorSessionPage from "@/features/session/counselor/pages/CounselorSessionPage";
import CounselorNotebookPage from "@/features/mypage/counselor/pages/CounselorNotebookPage";
import CounselorGroupCreatePage from "@/features/mypage/counselor/pages/CounselorGroupCreatePage";

import YouthHomePageReal from "@/home/pages/YouthHomePage";
import YouthMyPageReal from "@/mypage/youth/pages/YouthMyPage";
import YouthSessionResultsPageReal from "@/mypage/youth/pages/YouthSessionResultsPage";
import YouthOtherResultsPageReal from "@/mypage/youth/pages/YouthOtherResultsPage";
import { UserProfileProvider } from "@/contexts/UserProfileContext";
import { ScheduledCounselingProvider } from "@/contexts/ScheduledCounselingContext";
import ChatbotLauncher from "@/chatbot/components/ChatbotLauncher";

// Intro Pages
import ServiceIntroPage from "@/intro/pages/ServiceIntroPage";
import CounselorIntroPage from "@/intro/pages/CounselorIntroPage";
import VideoRoom from '@/rtc/components/VideoRoom';

// Counseling Pages
import YouthGroupListPage from "@/counseling/pages/YouthGroupListPage";
import YouthGroupApplyPage from "@/counseling/pages/YouthGroupApplyPage";
import YouthPrivateApplyPage from "@/counseling/pages/YouthPrivateApplyPage";
import ApplyResultPage from "@/counseling/pages/ApplyResultPage";

// HTP Pages
import HtpIntroPage from "@/htp/pages/HtpIntroPage";
import HtpFormPage from "@/htp/pages/HtpFormPage";
import HtpLandingPage from "@/htp/pages/HtpLandingPage";
import HtpResultPage from "@/htp/pages/HtpResultPage";

// Error Pages
import NotFoundPage from "@/pages/NotFoundPage";
import ServerErrorPage from "@/pages/ServerErrorPage";

// Hooks & Store
import { useAuthAdapter } from '@/hooks/useAuthAdapter';
import { useAuthStore } from '@/features/auth/store/authStore';
import { AUTO_LOGOUT_TIME, STORAGE_KEY } from "@/features/auth/constants";
import { useAutoLogout } from "@/features/auth/hooks/useAutoLogout";

type Role = "YOUTH" | "COUNSELOR" | "CLIENT";

/**
 * ✅ 1. AuthHomeRedirect
 * 로그인을 이미 한 사용자가 루트(/) 접근 시 역할별 홈으로 안내합니다.
 * 비로그인 상태일 때는 ServiceIntroPage(첫 화면)를 보여줍니다.
 */
function AuthHomeRedirect() {
    const auth = useAuthAdapter();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [initialized, setInitialized] = useState(false);

    useEffect(() => {
        const initializeAuth = async () => {
            // 이미 인증정보가 있거나 초기화가 끝났으면 패스
            if (auth.isAuthenticated || initialized) {
                setInitialized(true);
                return;
            }

            setLoading(true);
            try {
                // 쿠키 세션이 있을 수 있으므로 내 정보 호출 시도
                const { getCurrentUser } = await import('@/features/auth/api/authApi');
                const user = await getCurrentUser();
                if (user) {
                    login(localStorage.getItem('accessToken') || 'session', user);
                }
            } catch (error) {
                // 세션 없으면 게스트로 유지
            } finally {
                setLoading(false);
                setInitialized(true);
            }
        };

        initializeAuth();
    }, [auth.isAuthenticated, initialized, login]);

    // 초기화 중이면 로딩 표시 (혹은 빈 화면)
    if (!initialized || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="text-[#03346C] animate-pulse font-bold" style={{ fontFamily: "'Jua', sans-serif" }}>
                    따뜻한 공간을 준비 중입니다...
                </div>
            </div>
        );
    }

    if (auth.isAuthenticated) {
        if (auth.role === "YOUTH") return <Navigate to="/youth" replace />;
        if (auth.role === "COUNSELOR") return <Navigate to="/counselor" replace />;
    }

    return <Outlet />; // 비로그인이면 서비스 소개 페이지 노출
}

/**
 * Guards & Helpers
 */
function isSessionExpired(): boolean {
    const lastTime = localStorage.getItem(STORAGE_KEY);
    if (!lastTime) return false;
    const elapsed = Date.now() - parseInt(lastTime, 10);
    return elapsed > AUTO_LOGOUT_TIME;
}

function RequireAuth() {
    const auth = useAuthAdapter();
    const location = useLocation();
    const { logout } = useAuthStore();
    const expired = isSessionExpired();

    useEffect(() => {
        if (auth.isAuthenticated && expired) {
            logout();
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [auth.isAuthenticated, expired, logout]);

    if (auth.isAuthenticated && expired) {
        return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
    }
    if (!auth.isAuthenticated) {
        return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
    }
    return <Outlet />;
}

function RequireRole({ role }: { role: Role }) {
    const auth = useAuthAdapter();
    const location = useLocation();
    const { logout } = useAuthStore();
    const expired = isSessionExpired();

    useEffect(() => {
        if (auth.isAuthenticated && expired) {
            logout();
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [auth.isAuthenticated, expired, logout]);

    if (auth.isAuthenticated && expired) {
        return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
    }
    if (!auth.isAuthenticated) {
        return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
    }
    if (auth.role !== role) {
        return <Navigate to="/403" replace />;
    }
    return <Outlet />;
}

function RequireGuest() {
    const auth = useAuthAdapter();
    if (auth.isAuthenticated) {
        if (auth.role === "YOUTH") return <Navigate to="/youth" replace />;
        if (auth.role === "COUNSELOR") return <Navigate to="/counseling" replace />;
        return <Navigate to="/auth/role" replace />;
    }
    return <Outlet />;
}

/**
 * Layouts
 */
function GlobalLayout() {
    useAutoLogout();

    return (
        <>
            <Outlet />
        </>
    );
}

function PublicLayout() {
    return <Outlet />;
}

function YouthLayout() {
    return (
        <UserProfileProvider>
            <ScheduledCounselingProvider>
                <Outlet />
                <ChatbotLauncher />
            </ScheduledCounselingProvider>
        </UserProfileProvider>
    );
}

function HtpLayout() {
    return (
        <UserProfileProvider>
            <Outlet />
            <ChatbotLauncher />
        </UserProfileProvider>
    );
}

const Dummy = ({ name }: { name: string }) => <div>{name}</div>;

/**
 * ✅ Router Configuration
 */
const routes = [
    // 🏠 루트 경로 (비로그인: 서비스 소개 / 로그인: 각자 홈)
    {
        path: "/",
        element: <AuthHomeRedirect />,
        children: [
            { index: true, element: <ServiceIntroPage /> },
        ],
    },

    // ℹ️ 소개 페이지 (공용)
    {
        path: "/intro",
        element: <PublicLayout />,
        children: [
            { path: "service", element: <ServiceIntroPage /> },
            { path: "counselors", element: <CounselorIntroPage /> },
        ],
    },

    // 🔑 인증 (비로그인 전용)
    {
        element: <RequireGuest />,
        children: [
            { path: "/auth/login", element: <LoginPage /> },
            { path: "/login-success", element: <LoginSuccessPage /> },
        ],
    },

    // 🎭 역할 선택 및 회원가입
    { path: "/auth/role", element: <RoleSelectPage /> },
    {
        element: <RequireAuth />,
        children: [
            { path: "/auth/signup/youth", element: <YouthSignupPage /> },
            { path: "/auth/signup/counselor", element: <CounselorSignupPage /> },
        ],
    },

    // 🧒 청소년 홈 (/youth)
    {
        path: "/youth",
        element: <RequireRole role="YOUTH" />,
        children: [
            {
                element: <YouthLayout />,
                children: [
                    { index: true, element: <YouthHomePageReal /> },
                    {
                        path: "counseling",
                        children: [
                            { path: "group", element: <YouthGroupListPage /> },
                            { path: "group/apply", element: <YouthGroupApplyPage /> },
                            { path: "private", element: <YouthPrivateApplyPage /> },
                            { path: "result", element: <ApplyResultPage /> },
                        ],
                    },
                    {
                        path: "mypage",
                        children: [
                            { index: true, element: <YouthMyPageReal /> },
                            { path: "session-results", element: <YouthSessionResultsPageReal /> },
                            { path: "other-results", element: <YouthOtherResultsPageReal /> },
                        ],
                    },
                ],
            },
        ],
    },

    // 🎨 그림 심리 검사 (공개 접근 가능)
    {
        path: "/public/htp",
        element: <HtpLayout />,
        children: [
            { index: true, element: <HtpIntroPage /> },
            { path: "form", element: <HtpFormPage /> },
            { path: "loading", element: <HtpLandingPage /> },
            { path: "result", element: <HtpResultPage /> },
        ],
    },

    // 👨‍🏫 상담사 홈 (/counselor)
    {
        path: "/counselor",
        element: <RequireRole role="COUNSELOR" />,
        children: [
            {
                element: <CounselorLayout />,
                children: [
                    { index: true, element: <CounselorHomePage /> },
                    { path: "mypage", element: <CounselorMyPage /> },
                    { path: "schedule", element: <ScheduleDetailPage /> },
                    { path: "group/create", element: <CounselorGroupCreatePage /> },
                    { path: "notebook", element: <CounselorNotebookPage /> },
                ],
            },
        ],
    },

    // 📹 상담 세션
    {
        path: "/session",
        element: <RequireAuth />,
        children: [
            { path: ":sessionId/waiting", element: <Dummy name="CM_W_16 화상상담 대기" /> },
            {
                path: ":sessionId",
                element: <SessionEntryPageWrapper />
            },
        ],
    },

    { path: "/403", element: <Dummy name="403 Forbidden" /> },
    { path: "/500", element: <ServerErrorPage /> },
    { path: "/consultation", element: <VideoRoom /> },
    { path: "*", element: <NotFoundPage /> },
];

function SessionEntryPageWrapper() {
    const auth = useAuthAdapter();
    return auth.role === "COUNSELOR" ? <CounselorSessionPage /> : <Dummy name="YT_W_17 청소년 화상상담" />;
}

export const router = createBrowserRouter([
    {
        element: <GlobalLayout />,
        children: routes
    }
]);