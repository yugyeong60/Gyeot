import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getApprovedYouth, createNotebooks } from '@/features/mypage/counselor/api/mypageApi';
import type { ApprovedYouthResponse } from '@/types/api';
import { Loader2, Save } from 'lucide-react';
import { AlertModal } from '@/components/common/AlertModal';

interface SessionNotebookModalProps {
    isOpen: boolean;
    onClose: () => void;
    counselingId: number;
}

export function SessionNotebookModal({ isOpen, onClose, counselingId }: SessionNotebookModalProps) {
    const [students, setStudents] = useState<ApprovedYouthResponse[]>([]);
    const [notes, setNotes] = useState<{ [key: number]: string }>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [alertState, setAlertState] = useState({
        isOpen: false,
        title: "",
        description: "",
        onConfirm: undefined as (() => void) | undefined
    });
    const DRAFT_KEY = `counseling_notes_draft_${counselingId}`;

    useEffect(() => {
        if (isOpen && counselingId) {
            loadStudents();
        }
    }, [isOpen, counselingId]);

    const loadStudents = async () => {
        setIsLoading(true);
        try {
            const data = await getApprovedYouth(counselingId);
            setStudents(data);

            // 1. Try to load from localStorage
            const savedDraft = localStorage.getItem(DRAFT_KEY);
            if (savedDraft) {
                try {
                    const parsedDraft = JSON.parse(savedDraft);
                    // Ensure only valid notes for current students are kept or initialized
                    const mergedNotes: { [key: number]: string } = {};
                    data.forEach(student => {
                        mergedNotes[student.youthId] = parsedDraft[student.youthId] || "";
                    });
                    setNotes(mergedNotes);
                    return;
                } catch (e) {
                    console.error("Failed to parse draft:", e);
                }
            }

            // 2. Fallback to empty notes
            const initialNotes: { [key: number]: string } = {};
            data.forEach(student => {
                initialNotes[student.youthId] = "";
            });
            setNotes(initialNotes);
        } catch (error) {
            console.error("Failed to load students:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleNoteChange = (youthId: number, text: string) => {
        setNotes(prev => ({
            ...prev,
            [youthId]: text
        }));
    };

    const handleTempSave = () => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(notes));
        setAlertState({
            isOpen: true,
            title: "임시 저장 완료",
            description: "작성 중인 내용이 로컬에 안전하게 저장되었습니다.",
            onConfirm: undefined
        });
    };

    const handleSave = async () => {
        const notesPayload = Object.entries(notes).map(([youthId, description]) => ({
            youthId: Number(youthId),
            description: description
        })).filter(item => item.description.trim() !== "");

        if (notesPayload.length === 0) {
            setAlertState({
                isOpen: true,
                title: "작성 내용 확인",
                description: "제출할 상담 내용이 없습니다.",
                onConfirm: undefined
            });
            return;
        }

        setIsSaving(true);
        try {
            await createNotebooks(counselingId, notesPayload);
            localStorage.removeItem(DRAFT_KEY); // Clear draft on successful submission

            // 1. Close the Notebook Modal immediately to prevent "lag" feeling
            onClose();

            // 2. Alert removed as requested
            // onShowAlert("제출 완료", "상담 수첩이 성공적으로 제출되었습니다.");

        } catch (error) {
            console.error("Failed to save notes:", error);
            // On Error, we keep the modal open so user can retry
            setAlertState({
                isOpen: true,
                title: "저장 실패",
                description: "상담 수첩 저장 중 오류가 발생했습니다.",
                onConfirm: undefined
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="w-[700px] h-[700px] max-w-[90vw] max-h-[90vh] bg-[#F8FAFC] backdrop-blur-xl border-none shadow-[0_20px_60px_rgba(0,0,0,0.15)] rounded-[32px] p-8 z-[9999] flex flex-col data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
                <DialogHeader className="mb-6 flex-shrink-0">
                    <DialogTitle className="text-3xl font-black text-[#03346C] flex items-center gap-3">
                        <span className="bg-[#E3F2FD] p-2 rounded-2xl">📒</span>
                        상담 수첩 작성
                    </DialogTitle>
                    <DialogDescription className="text-base text-[#5A8AB2] font-medium ml-1">
                        현재 상담에 참여 중인 청소년들의 특이사항과 상담 내용을 기록해주세요.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 flex flex-col gap-6 overflow-hidden min-h-0">
                    {isLoading ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="w-10 h-10 animate-spin text-[#03346C]" />
                            <p className="text-[#5A8AB2] font-semibold">참여자 정보를 불러오는 중입니다...</p>
                        </div>
                    ) : students.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-[#94A3B8] gap-4">
                            <span className="text-4xl">📭</span>
                            <p className="font-semibold text-lg">참여 중인 청소년 정보가 없습니다.</p>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 -mr-2">
                            <div className="flex flex-col gap-5 pb-4">
                                {students.map((student) => {
                                    const displayName = student.youthName || student.youthNickname || '알 수 없음';
                                    return (
                                        <div
                                            key={student.youthId}
                                            className="group bg-white p-5 rounded-[20px] shadow-[0_4px_12px_rgba(3,52,108,0.04)] border border-[#E2E8F0] hover:shadow-[0_12px_24px_rgba(3,52,108,0.08)] hover:border-[#B4D4E1] transition-all duration-300 flex flex-col gap-3"
                                        >
                                            {/* 학생 이름 헤더 */}
                                            <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                                                <div className="h-10 px-5 rounded-full bg-gradient-to-br from-[#E3F2FD] to-[#BBDEFB] flex items-center justify-center shadow-sm">
                                                    <span className="font-black text-[#1565C0] text-lg">
                                                        {displayName}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* 텍스트 영역 */}
                                            <Textarea
                                                placeholder={`${displayName} 학생의 상담 내용을 기록하세요...`}
                                                className="flex-1 min-h-[160px] resize-none border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#03346C] focus:ring-4 focus:ring-[#03346C]/10 rounded-xl transition-all p-4 text-[#334155] placeholder:text-[#94A3B8] font-medium leading-relaxed"
                                                value={notes[student.youthId] || ""}
                                                onChange={(e) => handleNoteChange(student.youthId, e.target.value)}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-6 mt-auto border-t border-gray-100 flex-shrink-0">
                    <Button
                        onClick={onClose}
                        variant="ghost"
                        className="hover:bg-gray-100 text-gray-600 h-11 px-6 rounded-xl font-semibold"
                    >
                        취소
                    </Button>
                    <Button
                        onClick={handleTempSave}
                        disabled={isLoading}
                        variant="outline"
                        className="border-[#03346C] text-[#03346C] hover:bg-[#03346C]/5 h-11 px-6 rounded-xl font-semibold"
                    >
                        임시 저장
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || isLoading}
                        className="bg-[#03346C] hover:bg-[#022a57] text-white px-8 h-11 rounded-xl font-semibold shadow-lg shadow-blue-900/10"
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                제출 중...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                최종 제출
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
            {/* Custom Alert Modal */}
            <AlertModal
                isOpen={alertState.isOpen}
                onClose={() => setAlertState(prev => ({ ...prev, isOpen: false }))}
                title={alertState.title}
                description={alertState.description}
                onConfirm={alertState.onConfirm}
            />
        </Dialog >
    );
}