import { useState, useMemo } from 'react';
import type { NotebookEntry } from '@/types/counselor';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface StudentInfo {
    id: string;
    name: string;
    avatar?: string;
    lastConsulted?: string;
}

interface NotebookSidebarProps {
    notebooks: NotebookEntry[];
    selectedId?: string;
    onSelect: (id: string) => void;
    onFilterStudent: (studentId: string | undefined) => void;
    currentFilter?: string; // studentId
    overrideStudents?: StudentInfo[]; // Optional: Force list of students
}

export function NotebookSidebar({ notebooks, selectedId, onSelect, onFilterStudent, currentFilter, overrideStudents }: NotebookSidebarProps) {
    const [open, setOpen] = useState(false);

    // 1. Extract Unique Students (or use override)
    const students = useMemo(() => {
        if (overrideStudents) return overrideStudents;

        const map = new Map();
        notebooks.forEach(nb => {
            if (!map.has(nb.studentId)) {
                map.set(nb.studentId, {
                    id: nb.studentId,
                    name: nb.studentName,
                    avatar: nb.studentAvatar,
                    lastConsulted: nb.lastConsulted
                });
            }
        });
        return Array.from(map.values());
    }, [notebooks, overrideStudents]);

    const selectedStudent = students.find(s => s.id === currentFilter);

    return (
        <div className="w-full h-full flex flex-col bg-white border-r border-[#e5e5e5]">
            {/* Header / Filter */}
            <div className="p-4 space-y-4">
                <h2 className="font-bold text-lg text-[#03346C]">상담수첩 관리</h2>

                {/* Student Filter Combobox */}
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={open}
                            className="w-full justify-between bg-white text-[#011E4F] hover:bg-gray-50 rounded-lg border-gray-200 shadow-sm h-11 px-3"
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                <Search className="h-4 w-4 shrink-0 text-gray-400" />
                                <span className={cn("truncate", !selectedStudent && "text-gray-400 font-normal")}>
                                    {selectedStudent ? selectedStudent.name : "학생 이름으로 검색..."}
                                </span>
                            </div>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0 bg-white/90 backdrop-blur-xl border-white/50 text-[#011E4F] rounded-xl shadow-lg">
                        <Command className="bg-transparent">
                            <CommandInput placeholder="학생 닉네임 검색..." className="h-10 text-[#011E4F] bg-transparent border-b border-gray-100" />
                            <CommandList className="p-1">
                                <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
                                <CommandGroup>
                                    <CommandItem
                                        value="all"
                                        onSelect={() => {
                                            onFilterStudent(undefined);
                                            setOpen(false);
                                        }}
                                        className="text-[#011E4F] aria-selected:bg-[#03346C]/10 cursor-pointer"
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                !currentFilter ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        전체 학생
                                    </CommandItem>

                                    {students.map((student) => (
                                        <CommandItem
                                            key={student.id}
                                            value={student.name}
                                            onSelect={() => {
                                                onFilterStudent(student.id);
                                                setOpen(false);
                                            }}
                                            className="text-[#011E4F] aria-selected:bg-[#03346C]/10 cursor-pointer"
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    currentFilter === student.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarFallback className="bg-[#03346C]/20 text-[#03346C] text-xs">{student.name[0]}</AvatarFallback>
                                                </Avatar>
                                                <span>{student.name}</span>
                                            </div>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>

            {/* Notebook List */}
            <ScrollArea className="flex-1">
                <div className="p-3 pr-3 space-y-2">
                    {notebooks.length === 0 ? (
                        <div className="text-center py-8 text-[#5A8AB2] text-sm">
                            작성된 수첩이 없습니다.
                        </div>
                    ) : (
                        notebooks.map(nb => (
                            <button
                                key={nb.id}
                                onClick={() => onSelect(nb.id)}
                                className={cn(
                                    "w-full text-left p-3 rounded-xl border transition-all space-y-2 group",
                                    selectedId === nb.id
                                        ? "bg-white/50 border-[#03346C]/30 shadow-md"
                                        : "bg-white/20 border-white/20 hover:bg-white/40 hover:border-white/40"
                                )}
                            >
                                <div className="flex justify-between items-start">
                                    <h3 className={cn("font-bold text-sm truncate pr-2 transition-colors", selectedId === nb.id ? "text-[#03346C]" : "text-[#011E4F] group-hover:text-[#03346C]")}>
                                        {nb.title}
                                    </h3>
                                </div>

                                <div className="flex items-center gap-2 text-xs text-[#5A8AB2]">
                                    <div className="flex items-center gap-1.5">
                                        <Avatar className="h-4 w-4 rounded-full">
                                            <AvatarFallback className="text-[8px] text-[#03346C] bg-[#03346C]/20">{nb.studentName[0]}</AvatarFallback>
                                        </Avatar>
                                        <span>{nb.studentName}</span>
                                    </div>
                                    <span>|</span>
                                    <span>{nb.date}</span>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
