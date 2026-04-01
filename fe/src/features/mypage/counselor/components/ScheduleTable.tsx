// import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Users } from "lucide-react";
import type { ScheduleItem } from "@/types/counselor";
import { getCategoryLabel } from "@/constants/categoryLabels";

interface ScheduleTableProps {
    schedules: ScheduleItem[];
    title?: string;
    subTitle?: string;
}

// const ITEMS_PER_PAGE = 10;

export default function ScheduleTable({ schedules, title = "상세 일정", subTitle = "Detailed Schedule" }: ScheduleTableProps) {
    const navigate = useNavigate();
    // const [currentPage, setCurrentPage] = useState(1);

    // 페이지 계산
    // const totalPages = Math.ceil(schedules.length / ITEMS_PER_PAGE);
    // const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    // const endIndex = startIndex + ITEMS_PER_PAGE;
    // const currentSchedules = schedules.slice(startIndex, endIndex);

    // 페이지 변경 핸들러
    // const goToPage = (page: number) => {
    //     if (page >= 1 && page <= totalPages) {
    //         setCurrentPage(page);
    //     }
    // };

    // 페이지 번호 배열 생성 (최대 5개 표시) - 현재 미사용으로 주석 처리
    // const getPageNumbers = () => {
    //     const pages: number[] = [];
    //     const maxVisible = 5;
    //
    //     if (totalPages <= maxVisible) {
    //         for (let i = 1; i <= totalPages; i++) {
    //             pages.push(i);
    //         }
    //     } else {
    //         if (currentPage <= 3) {
    //             for (let i = 1; i <= maxVisible; i++) {
    //                 pages.push(i);
    //             }
    //         } else if (currentPage >= totalPages - 2) {
    //             for (let i = totalPages - maxVisible + 1; i <= totalPages; i++) {
    //                 pages.push(i);
    //             }
    //         } else {
    //             for (let i = currentPage - 2; i <= currentPage + 2; i++) {
    //                 pages.push(i);
    //             }
    //         }
    //     }
    //
    //     return pages;
    // };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-[#03346C] rounded-full"></div>
                    <div>
                        <h3 className="text-2xl font-black text-[#03346C]">{title}</h3>
                        <p className="text-xs font-bold text-[#5A8AB2] uppercase tracking-[0.2em] mt-0.5">{subTitle}</p>
                    </div>
                </div>
            </div>

            <div className="rounded-[24px] overflow-hidden border border-white/20 bg-white/5 shadow-inner">
                <div className="max-h-[500px] overflow-y-auto custom-scrollbar relative">
                    <Table>
                        <TableHeader className="sticky top-0 bg-[#03346C] z-10">
                            <TableRow className="border-b-0 hover:bg-transparent">
                                <TableHead className="w-[180px] text-center text-white/90 py-5 text-xs font-black uppercase tracking-widest">날짜</TableHead>
                                <TableHead className="w-[140px] text-center text-white/90 py-5 text-xs font-black uppercase tracking-widest">시간</TableHead>
                                <TableHead className="w-[140px] text-center text-white/90 py-5 text-xs font-black uppercase tracking-widest">상담 유형</TableHead>
                                <TableHead className="text-center text-white/90 py-5 text-xs font-black uppercase tracking-widest">상세 정보</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {schedules.length > 0 ? (
                                schedules.map((schedule) => (
                                    <TableRow
                                        key={schedule.id}
                                        onClick={() => navigate(`/counselor/schedule?date=${schedule.date}&id=${schedule.id}`)}
                                        className="group border-b border-white/10 hover:bg-white/60 transition-all duration-300 cursor-pointer"
                                    >
                                        <TableCell className="text-center py-6">
                                            <span className="text-lg font-black text-[#03346C] group-hover:scale-110 transition-transform inline-block">
                                                {schedule.date}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-center py-6">
                                            <span className="px-3 py-1 bg-[#03346C]/5 rounded-lg text-sm font-bold text-[#5A8AB2] border border-[#03346C]/10 group-hover:bg-[#03346C] group-hover:text-white transition-all">
                                                {schedule.time}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-center py-6">
                                            <div className="flex flex-col items-center gap-1.5">
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-tight ${schedule.type === '개인'
                                                    ? 'bg-blue-100/50 text-blue-700 border border-blue-200/50'
                                                    : 'bg-indigo-100/50 text-indigo-700 border border-indigo-200/50'
                                                    }`}>
                                                    {schedule.type} 상담
                                                </span>
                                                {schedule.type === '개인' && (
                                                    <span className="px-2.5 py-0.5 bg-white border border-blue-100 rounded-md text-[10px] font-bold text-[#5A8AB2] shadow-sm">
                                                        {getCategoryLabel(schedule.category)}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {schedule.type === '개인' ? (
                                                <span className="font-bold text-[#5A8AB2] text-sm">
                                                    {/* 개인 상담 상세 정보 (기존 유지) */}
                                                    -
                                                </span>
                                            ) : (
                                                <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAFBFC] border border-[#E7EAEF] text-[#03346C]">
                                                    <Users className="w-3.5 h-3.5 text-[#03346C]/60" />
                                                    <div className="flex items-baseline gap-0.5">
                                                        <span className="font-black text-sm">{schedule.currentParticipants || 0}</span>
                                                        <span className="text-[#5A8AB2]/40 text-xs">/</span>
                                                        <span className="font-bold text-xs text-[#5A8AB2]">{schedule.limit}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-48 text-center text-[#5A8AB2] text-sm font-medium animate-pulse">
                                        등록된 일정이 없습니다.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
