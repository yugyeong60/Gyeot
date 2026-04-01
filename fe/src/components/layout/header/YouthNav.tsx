import { useState, useRef, useEffect } from 'react';
import { LogOut, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HoverDropdown } from '@/components/common';
import { getUnreadNotifications, markAsRead, clearReadNotifications } from '@/features/notification/api/notificationApi';
import type { CounselingRequestNotification } from '@/types/notification';
import { handleLogout } from '@/lib/logout';

export default function YouthNav() {
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<CounselingRequestNotification[]>([]);
    const notificationRef = useRef<HTMLDivElement>(null);

    const linkStyle = "flex items-center gap-1.5 px-4 py-2 text-lg font-bold text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 rounded-full transition-all duration-200 cursor-pointer";

    // 알림 목록 조회 (안 읽은 알림만)
    const fetchNotifications = async () => {
        try {
            const data = await getUnreadNotifications();
            // 최신순 정렬
            const sortedData = data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setNotifications(sortedData);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    };

    // 처음 마운트 시 및 폴링 (선택사항) - 여기선 마운트 시 + 드롭다운 열 때 갱신
    useEffect(() => {
        fetchNotifications();
    }, []);

    // 드롭다운 열릴 때 최신화
    useEffect(() => {
        if (showNotifications) {
            fetchNotifications();
        }
    }, [showNotifications]);

    // 드롭다운 외부 클릭 시 닫기
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        };

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    // 알림 읽음 처리 핸들러
    const handleNotificationClick = async (notification: CounselingRequestNotification) => {
        try {
            await markAsRead(notification.notificationId);
            // 목록에서 제거
            setNotifications(prev => prev.filter(n => n.notificationId !== notification.notificationId));
        } catch (error) {
            console.error("Failed to mark as read:", error);
        }
    };

    const handleClearAll = async () => {
        try {
            await clearReadNotifications(); // 실제로는 '모두 읽음 처리'
            setNotifications([]); // 목록 비우기
        } catch (error) {
            console.error("Failed to clear notifications:", error);
        }
    };

    const unreadCount = notifications.length;


    return (
        <div className="flex items-center space-x-6">
            <nav className="hidden md:flex items-center space-x-2">
                <HoverDropdown
                    label="소개"
                    items={[
                        { label: '곁 소개', href: '/intro/service' },
                        { label: '상담사 소개', href: '/intro/counselors' }
                    ]}
                    className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
                />
                <a href="/public/htp" className={linkStyle}>
                    그림심리검사
                </a>
                <HoverDropdown
                    label="상담 신청"
                    items={[
                        { label: '개인상담', href: '/youth/counseling/private' },
                        { label: '집단상담', href: '/youth/counseling/group' }
                    ]}
                    className="text-[#03346C]/80 hover:text-[#03346C] hover:bg-[#03346C]/5 px-4 py-2 rounded-full font-bold transition-all duration-200"
                />
                <a href="/youth/mypage" className={linkStyle}>
                    마이페이지
                </a>
            </nav>

            <div className="flex items-center space-x-2 border-l border-gray-200 pl-4">
                <div className="relative" ref={notificationRef}>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                        onClick={() => setShowNotifications(!showNotifications)}
                    >
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                        )}
                    </Button>

                    {showNotifications && (
                        <div className="absolute right-0 top-full mt-2 w-80 bg-white/95 backdrop-blur-md border border-gray-200 rounded-lg shadow-xl z-[100]">
                            <div className="p-4 border-b border-gray-200">
                                <h3 className="text-gray-900 font-semibold">알림</h3>
                            </div>
                            <div className="max-h-80 overflow-y-auto custom-scrollbar">
                                {notifications.length > 0 ? (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification.notificationId}
                                            onClick={() => handleNotificationClick(notification)}
                                            className="p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
                                        >
                                            <div className="flex justify-between items-start">
                                                <p className="text-sm font-medium text-gray-800">
                                                    {notification.title}
                                                </p>
                                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5"></span>
                                            </div>
                                            <p className="text-gray-600 text-xs mt-1">{notification.content}</p>
                                            <p className="text-gray-400 text-xs mt-1">{new Date(notification.createdAt).toLocaleString()}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-6 text-center">
                                        <p className="text-gray-400 text-sm">알림이 없습니다.</p>
                                    </div>
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div className="p-3 border-t border-gray-200 text-center">
                                    <button onClick={handleClearAll} className="text-sm text-gray-500 hover:text-gray-700">
                                        모두 읽음 처리
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <Button
                    variant="ghost"
                    className="text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors hidden sm:flex font-medium"
                    onClick={handleLogout}
                >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm">로그아웃</span>
                </Button>
            </div>
        </div>
    );
}
