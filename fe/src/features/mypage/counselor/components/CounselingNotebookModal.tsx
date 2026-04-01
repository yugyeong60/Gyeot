import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { NotebookSidebar } from './NotebookSidebar';
import { NotebookDetail } from './NotebookDetail';
import type { NotebookEntry, Schedule } from '@/types/counselor';
import type { ApprovedYouthResponse } from '@/types/api';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface CounselingNotebookModalProps {
    isOpen: boolean;
    onClose: () => void;
    schedule: Schedule | null;
    participants: ApprovedYouthResponse[];

    // Notebook State & Handlers passed from parent
    notebooks: NotebookEntry[];
    selectedNotebookId: string | undefined;
    selectedNotebook: NotebookEntry | null;
    selectedStudentId: string | undefined;

    onSelectNotebook: (id: string) => void;
    onFilterStudent: (studentId: string | undefined) => void;
    onUpdateNotebook: (id: string, content: string) => Promise<void>;
    onDeleteNotebook: (id: string) => Promise<void>;
}

export function CounselingNotebookModal({
    isOpen,
    onClose,
    schedule,
    participants,
    notebooks,
    selectedNotebookId,
    selectedNotebook,
    selectedStudentId,
    onSelectNotebook,
    onFilterStudent,
    onUpdateNotebook,
    onDeleteNotebook
}: CounselingNotebookModalProps) {

    // Override participants for the sidebar filter
    const studentOptions = participants.map(y => ({
        id: y.youthId.toString(),
        name: y.youthNickname,
        avatar: undefined
    }));

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-[95vw] w-[1400px] h-[85vh] p-0 border-none bg-transparent shadow-none [&>button]:hidden">
                <VisuallyHidden>
                    <DialogTitle>상담 수첩</DialogTitle>
                </VisuallyHidden>

                {/* The Book Itself */}
                <div className="relative flex w-full h-full bg-white rounded-[16px] shadow-2xl overflow-hidden z-10 border border-gray-200">
                    {/* 1. Left Page (Sidebar) */}
                    <div className="w-[320px] shrink-0 bg-[#FAFAFA] border-r border-[#E5E5E5] relative flex flex-col">

                        <NotebookSidebar
                            notebooks={notebooks}
                            selectedId={selectedNotebookId}
                            onSelect={onSelectNotebook}
                            onFilterStudent={onFilterStudent}
                            currentFilter={selectedStudentId}
                            overrideStudents={studentOptions}
                        />
                    </div>

                    {/* Binding Spine Detail (Visual) */}
                    <div className="w-px bg-gray-300 shadow-sm relative z-20"></div>

                    {/* 2. Right Page (Detail) */}
                    <div className="flex-1 bg-white relative flex flex-col min-w-0">

                        {/* Header Info */}
                        {schedule && (
                            <div className="absolute top-5 right-8 z-30 text-xs text-[#94A3B8] font-medium bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                                {schedule.date} {schedule.time} 세션
                            </div>
                        )}

                        <NotebookDetail
                            notebook={selectedNotebook}
                            onUpdate={onUpdateNotebook}
                            onDelete={onDeleteNotebook}
                        />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
