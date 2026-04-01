import type { Schedule, ConsultationNote, YouthProfileDetail, NotebookEntry, CounselingSession } from '@/types/counselor';
import type { CounselorInfoResponse, CounselingResponse, ApprovedYouthResponse, ApiResponseBody } from '@/types/api';
// DTO types for Notebook
interface CounselingNoteListResponse {
    noteId: number;
    counselingId: number;
    youthId: number;
    date: string; // "YYYY-MM-DD"
    youthNickname: string;
    counselingTitle: string;
}

interface CounselingNoteDetailResponse {
    counselingTitle: string;
    counselingDate: string;
    category: string;
    type: 'INDIVIDUAL' | 'GROUP';
    youthNickname: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}

interface CounselingNoteCreateRequest {
    counselingId: number;
    notes: {
        youthId: number;
        description?: string;
    }[];
}

interface CounselingNoteUpdateRequest { description: string; }
import { format } from 'date-fns';
import { apiClient } from '@/lib/axios';

// ============================================
// API Functions
// ============================================

// 1. 상담사 프로필 조회
export const getCounselorProfile = async (): Promise<CounselorInfoResponse> => {
    const response = await apiClient.get<ApiResponseBody<CounselorInfoResponse>>('/counselor/info');
    return response.data.data;
};

// 2. 진행중인 상담 목록 조회
export const getOngoingCounselings = async (): Promise<CounselingResponse[]> => {
    const response = await apiClient.get<ApiResponseBody<CounselingResponse[]>>('/counseling/counselor/ongoing');
    return response.data.data;
};

// 3. 완료된 상담 목록 조회
export const getCompletedCounselings = async (): Promise<CounselingResponse[]> => {
    const response = await apiClient.get<ApiResponseBody<CounselingResponse[]>>('/counseling/counselor/completed');
    return response.data.data;
};

// 4. 승인된 청소년 목록 조회
export const getApprovedYouth = async (counselingId: number): Promise<ApprovedYouthResponse[]> => {
    const response = await apiClient.get<ApiResponseBody<ApprovedYouthResponse[]>>(`/counseling/counselor/${counselingId}/approved-youth`);
    return response.data.data;
};


// 1. 확정된 스케줄 목록 조회 (날짜 필터링 옵션)
export const getConfirmedSchedules = async (date?: Date): Promise<Schedule[]> => {
    try {
        // 진행중 + 완료된 상담 목록 조회 (이미 내 상담만 필터링되어 옴)
        const [ongoing, completed] = await Promise.all([
            getOngoingCounselings().catch(e => { console.error('Failed to fetch ongoing:', e); return []; }),
            getCompletedCounselings().catch(e => { console.error('Failed to fetch completed:', e); return []; })
        ]);


        // Helper to enrich individual counseling with participant info
        const enrichWithParticipant = async (c: CounselingResponse): Promise<Schedule | null> => {

            // For INDIVIDUAL (limit === 1), fetch participants to get the name
            try {
                if (c.limit > 1) {
                    // Group Counseling Logic
                    const startTimeRaw = c.startTime || ((c as any).time ? (c as any).time.split('-')[0] : '00:00');
                    const endTimeRaw = c.endTime || ((c as any).time ? (c as any).time.split('-')[1] : '00:00');
                    const startTime = startTimeRaw.substring(0, 5);
                    const endTime = endTimeRaw.substring(0, 5);

                    return {
                        id: String(c.counselingId),
                        date: c.date,
                        startTime: startTime,
                        endTime: endTime,
                        time: (c as any).time || `${startTime}-${endTime}`,
                        title: c.title || '집단 상담',
                        type: 'GROUP',
                        status: c.status || 'CONFIRMED',
                        youthName: '청소년들', // Group counseling doesn't have a single youth name
                        youthId: '',
                        category: c.category || '기타',
                        limit: c.limit,
                        currentParticipants: c.currentParticipants || 0
                    } as Schedule;
                }

                // Individual Counseling Logic
                // If it's individual, we try to fetch approved youth to find the name
                const participants = await getApprovedYouth(c.counselingId).catch(() => []);

                // [MODIFIED] Show schedule even if no participant is approved yet (e.g. WAITING)
                if (!participants || participants.length === 0) {
                    return null;
                }

                let youthName = '예약 대기';
                let youthId = '';

                if (participants && participants.length > 0) {
                    youthName = participants[0].youthNickname || participants[0].youthName || '청소년';
                    youthId = participants[0].youthId.toString();
                }

                const startTimeRaw = c.startTime || ((c as any).time ? (c as any).time.split('-')[0] : '00:00');
                const endTimeRaw = c.endTime || ((c as any).time ? (c as any).time.split('-')[1] : '00:00');
                const startTime = startTimeRaw.substring(0, 5);
                const endTime = endTimeRaw.substring(0, 5);

                return {
                    id: String(c.counselingId),
                    date: c.date,
                    startTime: startTime,
                    endTime: endTime,
                    time: (c as any).time || `${startTime}-${endTime}`,
                    title: c.title || `${youthName}님 개인 상담`,
                    type: 'INDIVIDUAL',
                    status: c.status || 'CONFIRMED',
                    youthName: youthName,
                    youthId: youthId,
                    category: c.category || '기타',
                    limit: c.limit || 1,
                    currentParticipants: participants.length
                } as Schedule;

            } catch (e) {
                console.error(`[enrich] Failed to fetch participants for counseling ${c.counselingId}`, e);
                // On error (e.g. network fail), we might choose to hide it or show as error.
                // Assuming safety, if we can't confirm participant, we shouldn't show it as a valid schedule?
                // Or fallback to safely showing it. User asked to hide "unapproved" ones.
                // If error occurs, we assume we can't fetch approval status -> hide it to be safe or show fallback?
                // Let's stick to hiding if we can't verify participant.
                return null;
            }
        };

        const ongoingSchedules = (await Promise.all(ongoing.map(enrichWithParticipant))).filter((s): s is Schedule => s !== null);
        const completedSchedules = (await Promise.all(completed.map(enrichWithParticipant))).filter((s): s is Schedule => s !== null);

        let schedules = [
            ...ongoingSchedules,
            ...completedSchedules
        ];



        if (date) {
            const dateStr = format(date, 'yyyy-MM-dd');
            schedules = schedules.filter(s => s.date === dateStr);
        }

        // Sort by Date & Time
        schedules.sort((a, b) => {
            const dtA = new Date(`${a.date}T${a.time}`).getTime();
            const dtB = new Date(`${b.date}T${b.time}`).getTime();
            return dtA - dtB;
        });

        return schedules;
    } catch (error) {
        console.error('[API Error] Failed to fetch schedules:', error);
        return [];
    }
};


// 2. 상담 상세 정보 조회 (청소년 프로필 + 노트 목록)
export const getCounselingDetail = async (youthId: string): Promise<{ profile: YouthProfileDetail; notes: ConsultationNote[] }> => {
    // TODO: 백엔드 API 구현 필요
    console.warn('[TODO] 청소년 상세 정보 API 미구현');
    return {
        profile: {
            id: youthId,
            nickname: '알 수 없음',
            age: 0,
            gender: 'MALE',
            worryCategories: [],
            bio: '',
            visitCount: 0
        },
        notes: []
    };
};

// 3. 상담 수첩 목록 조회
export const getNotebooks = async (studentId?: string): Promise<NotebookEntry[]> => {
    const params: { youthId?: string } = {};
    if (studentId) params.youthId = studentId;

    const response = await apiClient.get('/counseling-notes', { params });
    const data: CounselingNoteListResponse[] = response.data.data;

    return data.map(item => ({
        id: item.noteId.toString(),
        studentId: item.youthId.toString(),
        studentName: item.youthNickname,
        studentAvatar: undefined, // Backend doesn't provide avatar yet
        lastConsulted: item.date,
        title: item.counselingTitle,
        content: '', // Detail API에서 가져와야 함 (목록에는 없음)
        date: item.date,
        category: '일반', // Detail API or deduced
        type: 'INDIVIDUAL' // Detail API or deduced
    }));
};

// 3-1. 상담 수첩 상세 조회 (내용 가져오기)
export const getNotebookDetail = async (noteId: string): Promise<NotebookEntry> => {
    const response = await apiClient.get<ApiResponseBody<CounselingNoteDetailResponse>>(`/counseling-notes/${noteId}`);
    const data = response.data.data;

    // List에서 필요한 ID 정보가 Detail에 없을 수 있으므로, List에서 매핑된 객체와 병합해서 쓰는 것이 좋지만
    // 여기서는 Detail 정보 위주로 리턴하고 호출부에서 병합하도록 설계
    return {
        id: noteId,
        studentId: '', // Detail response doesn't strictly have ID, but we have nickname due to DTO
        studentName: data.youthNickname,
        lastConsulted: data.counselingDate,
        title: data.counselingTitle,
        content: data.description,
        date: data.counselingDate,
        category: data.category,
        type: data.type
    } as NotebookEntry;
};

// 4. 상담 수첩 작성
export const createNotebooks = async (counselingId: number, notes: { youthId: number, description: string }[]): Promise<void> => {
    const request: CounselingNoteCreateRequest = {
        counselingId,
        notes
    };
    await apiClient.post('/counseling-notes', request);
};

// 5. 상담 수첩 수정
export const updateNotebook = async (id: string, _title: string, content: string): Promise<void> => {
    const request: CounselingNoteUpdateRequest = { description: content };
    await apiClient.put(`/counseling-notes/${id}`, request);
};

// 6. 상담 수첩 삭제
export const deleteNotebook = async (id: string): Promise<void> => {
    await apiClient.delete(`/counseling-notes/${id}`);
};



// 집단 상담 생성 (TODO: 백엔드 API 구현 필요)
export const createCounselingSession = async (_data: Omit<CounselingSession, 'counselingId' | 'counselorId' | 'status' | 'createdAt'>): Promise<void> => {
    console.warn('[TODO] 집단 상담 생성 API 미구현');
};
