import { useState, useEffect, useRef } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import {
    getUnreadNotifications, // Change import
    approveCounseling,
    rejectCounseling,
    clearReadNotifications,
    markAsRead,
} from '@/features/notification/api/notificationApi';
import type { CounselingRequestNotification } from '@/types/notification';

export default function CounselorNotificationDropdown() {
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<CounselingRequestNotification[]>([]);
    const [rejectingId, setRejectingId] = useState<number | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const notificationRef = useRef<HTMLDivElement>(null);
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [selectedApproveTarget, setSelectedApproveTarget] = useState<{ counselingId: number, notificationId: number } | null>(null);

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
                setRejectingId(null);
                setRejectReason('');
            }
        };

        if (showNotifications) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    const fetchNotifications = async () => {
        try {
            const unreadData = await getUnreadNotifications();
            // 백엔드에서 이미 필터링되어 오므로 정렬만 수행
            setNotifications(unreadData.sort((a, b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())));
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    };

    const handleApproveClick = (relatedCounselingId: number, notificationId: number) => {
        if (!relatedCounselingId) return;
        setSelectedApproveTarget({ counselingId: relatedCounselingId, notificationId });
        setApproveModalOpen(true);
    };

    const confirmApprove = async () => {
        if (!selectedApproveTarget) return;

        try {
            await approveCounseling(selectedApproveTarget.counselingId);
            // 성공 시 읽음 처리 및 목록에서 제거
            await markAsRead(selectedApproveTarget.notificationId);
            setNotifications(prev => prev.filter(n => n.notificationId !== selectedApproveTarget.notificationId));
        } catch (e) {
            console.error(e);
            alert('승인 처리에 실패했습니다.');
        } finally {
            setApproveModalOpen(false);
            setSelectedApproveTarget(null);
        }
    };

    const handleRejectClick = (notificationId: number) => {
        setRejectingId(notificationId);
        setRejectReason('');
    };

    const handleRejectSubmit = async (relatedCounselingId: number, notificationId: number) => {
        if (!relatedCounselingId) return;
        if (!rejectReason.trim()) {
            alert('거절 사유를 입력해주세요.');
            return;
        }

        try {
            await rejectCounseling(relatedCounselingId);
            await markAsRead(notificationId);
            setNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
            setRejectingId(null);
            setRejectReason('');
            alert('상담이 거절되었습니다.');
        } catch (e) {
            alert('거절 처리에 실패했습니다.');
        }
    };

    const handleClearAll = async () => {
        if (!confirm('읽은 알림을 모두 지우시겠습니까?\n주의: 승인 대기 중인 신청 알림도 읽음 상태라면 사라질 수 있습니다.')) {
            return;
        }
        try {
            await clearReadNotifications();
            // Fetch fresh list primarily
            await fetchNotifications();
        } catch (error) {
            console.error('읽은 알림 삭제 실패:', error);
        }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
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
                <div className="absolute right-0 top-full mt-2 w-96 bg-white/95 backdrop-blur-md border border-gray-200 rounded-lg shadow-xl z-50 max-h-[600px] flex flex-col">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="text-gray-900 font-semibold">상담 신청 알림</h3>
                        {unreadCount > 0 && (
                            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <div
                                    key={notification.notificationId}
                                    className={`p-4 border-b border-gray-100 ${!notification.isRead ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <p className="text-gray-900 text-sm font-medium mb-1">{notification.title}</p>
                                            <p className="text-gray-600 text-xs mb-2">{notification.content}</p>
                                        </div>
                                        {!notification.isRead && (
                                            <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></span>
                                        )}
                                    </div>

                                    {/* 승인/거절 버튼 또는 상태 뱃지 */}
                                    {(notification.type === 'NEW_APPLICATION') && (
                                        notification.applicationStatus === 'APPROVED' ? (
                                            <div className="mt-2 inline-flex items-center px-2 py-1 rounded bg-green-100 text-green-700 text-xs">
                                                <Check className="w-3 h-3 mr-1" /> 승인됨
                                            </div>
                                        ) : notification.applicationStatus === 'REJECTED' ? (
                                            <div className="mt-2 inline-flex items-center px-2 py-1 rounded bg-red-100 text-red-700 text-xs">
                                                <X className="w-3 h-3 mr-1" /> 거절됨
                                            </div>
                                        ) : notification.relatedCounselingId ? (
                                            // WAITING or No Status (assume Waiting if ID exists)
                                            rejectingId === notification.notificationId ? (
                                                <div className="mt-3 space-y-2">
                                                    <Textarea
                                                        value={rejectReason}
                                                        onChange={(e) => setRejectReason(e.target.value)}
                                                        placeholder="거절 사유를 입력해주세요..."
                                                        className="w-full bg-white border-gray-300 text-gray-900 text-xs min-h-[60px] resize-none focus:ring-blue-500"
                                                    />
                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="flex-1 h-8 rounded-xl border border-[#03346C]/10 text-[#5A8AB2] font-black hover:bg-gray-50 text-xs"
                                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                                            onClick={() => {
                                                                setRejectingId(null);
                                                                setRejectReason('');
                                                            }}
                                                        >
                                                            취소
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            className="flex-1 h-8 bg-[#03346C] hover:bg-[#0455A8] text-white rounded-xl font-black text-xs shadow-sm"
                                                            style={{ fontFamily: "'Jua', sans-serif" }}
                                                            onClick={() => handleRejectSubmit(notification.relatedCounselingId!, notification.notificationId)}
                                                        >
                                                            거절 확정
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2 mt-3">
                                                    <Button
                                                        size="sm"
                                                        className="flex-1 bg-[#03346C] hover:bg-[#0455A8] text-white h-8 text-xs rounded-xl font-black shadow-sm"
                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                        onClick={() => handleApproveClick(notification.relatedCounselingId!, notification.notificationId)}
                                                    >
                                                        <Check className="w-3 h-3 mr-1" />
                                                        승인
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 hover:text-red-700 h-8 text-xs border-none shadow-none rounded-xl font-black"
                                                        style={{ fontFamily: "'Jua', sans-serif" }}
                                                        onClick={() => handleRejectClick(notification.notificationId)}
                                                    >
                                                        <X className="w-3 h-3 mr-1" />
                                                        거절
                                                    </Button>
                                                </div>
                                            )
                                        ) : null
                                    )}

                                    <p className="text-gray-400 text-xs mt-2">
                                        {new Date(notification.createdAt).toLocaleString('ko-KR')}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="p-6 text-center">
                                <p className="text-gray-500 text-sm">알림이 없습니다.</p>
                            </div>
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div className="p-3 border-t border-gray-200 text-center">
                            <button
                                onClick={handleClearAll}
                                className="w-full py-2 text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors rounded-md"
                            >
                                읽은 알림 모두 지우기
                            </button>
                        </div>
                    )}
                </div>
            )}

            <ConfirmModal
                isOpen={approveModalOpen}
                onClose={() => setApproveModalOpen(false)}
                onConfirm={confirmApprove}
                title="상담 승인"
                description="이 상담 신청을 승인하시겠습니까?"
                confirmText="승인"
                cancelText="취소"
            />
        </div>
    );
}
