import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getNotebooks, deleteNotebook, updateNotebook, getNotebookDetail } from '../api/mypageApi';
import type { NotebookEntry } from '@/types/counselor';
import { NotebookSidebar } from '../components/NotebookSidebar';
import { NotebookDetail } from '../components/NotebookDetail';
import mainBg from '@/assets/main-bg.jpg';

export default function CounselorNotebookPage() {
    const [searchParams] = useSearchParams();

    // URL 파라미터에서 studentId와 notebookId 읽기
    const urlStudentId = searchParams.get('studentId') || undefined;
    const urlNotebookId = searchParams.get('notebookId') || undefined;

    const [notebooks, setNotebooks] = useState<NotebookEntry[]>([]);
    const [selectedId, setSelectedId] = useState<string | undefined>(urlNotebookId);
    const [selectedNotebook, setSelectedNotebook] = useState<NotebookEntry | null>(null);
    const [filterStudentId, setFilterStudentId] = useState<string | undefined>(urlStudentId);

    useEffect(() => {
        // API 호출
        getNotebooks(filterStudentId)
            .then(data => {
                setNotebooks(data);

                // If there's an initial selected ID, fetch its detail
                if (urlNotebookId) {
                    // Check if the requested notebook exists in the fetched list
                    const targetExists = data.some(n => n.id === urlNotebookId);
                    if (targetExists) {
                        fetchDetail(urlNotebookId, data);
                    } else if (data.length > 0) {
                        // If invalid ID but we have data, select the first one (optional, or just clear)
                        // handleSelect(data[0].id); // Optional: Auto-select first
                    }
                }
            })
            .catch((error) => {
                console.error("Failed to fetch notebooks", error);
                setNotebooks([]); // 실패 시 빈 목록
            });
    }, [filterStudentId, urlNotebookId]);

    const fetchDetail = async (id: string, currentList: NotebookEntry[]) => {
        try {
            const detail = await getNotebookDetail(id);
            const listItem = currentList.find(n => n.id === id);

            setSelectedNotebook({
                ...detail,
                studentId: listItem?.studentId || detail.studentId || '',
                studentAvatar: listItem?.studentAvatar
            });
        } catch (error) {
            console.error("Failed to fetch note detail", error);
            setSelectedNotebook(null);
            // Optional: User notification
        }
    };

    const handleSelect = (id: string) => {
        setSelectedId(id);
        fetchDetail(id, notebooks);
    };

    const handleFilter = (studentId: string | undefined) => {
        setFilterStudentId(studentId);
        setSelectedId(undefined);
        setSelectedNotebook(null);
    };

    const handleUpdate = async (id: string, content: string) => {
        const note = notebooks.find(n => n.id === id);
        if (!note) return;

        try {
            await updateNotebook(id, note.title, content);

            // Update local state for immediate feedback
            if (selectedNotebook && selectedNotebook.id === id) {
                setSelectedNotebook({ ...selectedNotebook, content });
            }
            alert("수정되었습니다.");
        } catch (error) {
            console.error("Failed to update notebook", error);
            alert("수정에 실패했습니다.");
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("정말 이 상담 수첩을 삭제하시겠습니까?")) {
            try {
                await deleteNotebook(id);
                // Refresh list
                const updated = await getNotebooks(filterStudentId);
                setNotebooks(updated);
                setSelectedId(undefined);
                setSelectedNotebook(null);
                alert("삭제되었습니다.");
            } catch (error) {
                console.error("Failed to delete notebook", error);
                alert("삭제에 실패했습니다.");
            }
        }
    };

    return (
        <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden relative items-center justify-center py-16 px-8">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 -z-10"
                style={{ backgroundImage: `url(${mainBg})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-blue-50/50 to-indigo-50/60 backdrop-blur-md -z-10" />
            {/* Notebook Container - The Book itself */}
            <div className="flex w-full max-w-[1600px] h-[95%] bg-white rounded-[20px] shadow-[0_30px_60px_-12px_rgba(50,50,93,0.4),0_18px_36px_-18px_rgba(0,0,0,0.4)] relative overflow-hidden z-10">

                {/* Book Cover/Binding Effect Behind */}
                <div className="absolute inset-y-0 left-0 right-0 bg-[#03346C] -z-10 transform scale-[1.02] rounded-[24px]"></div>

                {/* Left Page (Sidebar) */}
                <div className="w-[380px] h-full bg-[#fafafa] relative z-10 flex flex-col border-r border-[#e0e0e0]">
                    <div className="absolute top-0 bottom-0 right-0 w-[40px] bg-gradient-to-l from-black/5 to-transparent pointer-events-none z-20"></div>
                    <NotebookSidebar
                        notebooks={notebooks}
                        selectedId={selectedId}
                        onSelect={handleSelect}
                        onFilterStudent={handleFilter}
                        currentFilter={filterStudentId}
                    />
                </div>

                {/* Binding Spine */}
                <div className="w-[20px] h-full bg-[#f0f0f0] relative z-20 flex flex-col items-center justify-center border-x border-[#d1d1d1] shadow-inner">
                    <div className="w-full h-full bg-gradient-to-r from-black/5 via-white to-black/5"></div>
                    {/* Spiral visual if needed, or just a spine crease */}
                    <div className="absolute inset-y-0 left-[50%] w-[1px] bg-[#d1d1d1]"></div>
                </div>

                {/* Right Page (Detail) */}
                <div className="flex-1 h-full bg-white relative z-10">
                    <div className="absolute top-0 bottom-0 left-0 w-[40px] bg-gradient-to-r from-black/5 to-transparent pointer-events-none z-20"></div>
                    <NotebookDetail
                        notebook={selectedNotebook}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                </div>
            </div>
        </div>
    );
}
