import { useState, useEffect } from 'react';
import type { NotebookEntry } from '@/types/counselor';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Calendar, Tag, Pencil, Trash2, Save, X } from 'lucide-react';

interface NotebookDetailProps {
    notebook: NotebookEntry | null;
    onUpdate: (id: string, content: string) => Promise<void>;
    onDelete: (id: string) => void;
}

export function NotebookDetail({ notebook, onUpdate, onDelete }: NotebookDetailProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState("");

    // Reset editing state when notebook selection changes
    useEffect(() => {
        setIsEditing(false);
        if (notebook) {
            setEditContent(notebook.content);
        } else {
            setEditContent("");
        }
    }, [notebook]);

    const handleSave = async () => {
        if (notebook) {
            await onUpdate(notebook.id, editContent);
            setIsEditing(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        if (notebook) {
            setEditContent(notebook.content);
        }
    };

    if (!notebook) {
        return (
            <div className="flex-1 h-full flex items-center justify-center text-[#5A8AB2] flex-col gap-4">
                <FileText className="w-16 h-16 opacity-20" />
                <p>좌측 목록에서 상담 수첩을 선택해주세요.</p>
            </div>
        );
    }

    return (
        <div className="flex-1 h-full flex flex-col overflow-hidden bg-white">
            {/* Header */}
            <div className="p-8 pb-4 flex justify-between items-start border-b border-[#e5e5e5]">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-[#03346C] leading-tight mb-1">{notebook.title}</h1>
                    <div className="flex items-center gap-3 text-sm text-[#5A8AB2] mt-2">
                        <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#03346C]/5 text-[#03346C] border border-[#03346C]/20">
                            {notebook.type === 'INDIVIDUAL' ? '개인상담' : '집단상담'}
                        </span>
                        <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {notebook.date}
                        </span>
                        <span className="flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5" />
                            {notebook.category}
                        </span>
                    </div>
                </div>
                <div className="flex gap-2">
                    {isEditing ? (
                        <>
                            <Button variant="default" size="sm" onClick={handleSave} className="bg-[#03346C] hover:bg-[#011E4F] text-white rounded-full px-4 shadow-sm">
                                <Save className="w-4 h-4 mr-2" />
                                저장
                            </Button>
                            <Button variant="ghost" size="sm" onClick={handleCancel} className="text-[#5A8AB2] hover:text-[#03346C] hover:bg-gray-50 rounded-full px-4">
                                <X className="w-4 h-4 mr-2" />
                                취소
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)} className="text-[#5A8AB2] hover:text-[#03346C] hover:bg-gray-50 rounded-full px-3">
                                <Pencil className="w-4 h-4 mr-2" />
                                수정
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => onDelete(notebook.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full px-3">
                                <Trash2 className="w-4 h-4 mr-2" />
                                삭제
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 pt-6 relative">
                {/* Horizontal lines background for writing area */}
                <div className="absolute inset-0 pointer-events-none" style={{
                    backgroundImage: 'linear-gradient(transparent 23px, #e5e5e5 24px)',
                    backgroundSize: '100% 24px',
                    marginTop: '2rem'
                }}></div>

                {/* Content Container */}
                <div className="relative z-10">
                    {/* Student Banner */}
                    <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-gray-50/80 border border-gray-200 max-w-2xl shadow-sm">
                        <Avatar className="w-10 h-10 border border-gray-200">
                            <AvatarFallback className="bg-white text-[#03346C]">{notebook.studentName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="text-[#5A8AB2] text-[10px] mb-0.5 uppercase tracking-wider font-bold">Client</div>
                            <div className="text-[#03346C] font-bold text-base">{notebook.studentName}</div>
                        </div>
                        <div className="h-6 w-px bg-gray-200 mx-2"></div>
                        <div>
                            <div className="text-[#5A8AB2] text-[10px] mb-0.5 uppercase tracking-wider font-bold">Last Consult</div>
                            <div className="text-[#03346C] font-medium text-sm">{notebook.lastConsulted}</div>
                        </div>
                    </div>

                    {/* Text Content */}
                    {isEditing ? (
                        <div className="max-w-4xl min-h-[500px]">
                            <Textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full h-full min-h-[500px] bg-white border-gray-200 text-[#011E4F] resize-none p-4 text-base focus:ring-1 focus:ring-[#03346C]/20 focus:border-[#03346C]/30 leading-relaxed shadow-inner"
                                placeholder="상담 내용을 입력하세요..."
                                style={{
                                    lineHeight: '24px',
                                    backgroundAttachment: 'local',
                                    backgroundImage: 'linear-gradient(transparent 23px, #f0f0f0 24px)',
                                    backgroundSize: '100% 24px'
                                }}
                            />
                        </div>
                    ) : (
                        <div className="text-[#011E4F] leading-[24px] whitespace-pre-wrap text-base max-w-4xl py-1">
                            {notebook.content}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
