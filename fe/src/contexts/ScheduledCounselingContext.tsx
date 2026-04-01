import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface ScheduledCounseling {
    id: number;
    date: string;
    time: string;
    counselor: string;
    type: '개인' | '집단';
    title?: string;
}

interface ScheduledCounselingContextType {
    scheduledCounselings: ScheduledCounseling[];
    addCounseling: (counseling: Omit<ScheduledCounseling, 'id'>) => void;
    removeCounseling: (id: number) => void;
    clearAll: () => void;
}

const STORAGE_KEY = 'scheduledCounselings';

const ScheduledCounselingContext = createContext<ScheduledCounselingContextType | undefined>(undefined);

// localStorage에서 불러오기
const loadFromStorage = (): ScheduledCounseling[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch {
        // 파싱 실패 시 빈 배열 반환
    }
    return [];
};

// localStorage에 저장
const saveToStorage = (data: ScheduledCounseling[]): void => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // 저장 실패 무시
    }
};

export function ScheduledCounselingProvider({ children }: { children: ReactNode }) {
    const [scheduledCounselings, setScheduledCounselings] = useState<ScheduledCounseling[]>(loadFromStorage);

    // 데이터 변경 시 localStorage에 저장
    useEffect(() => {
        saveToStorage(scheduledCounselings);
    }, [scheduledCounselings]);

    const addCounseling = (counseling: Omit<ScheduledCounseling, 'id'>) => {
        const newCounseling: ScheduledCounseling = {
            ...counseling,
            id: Date.now(), // 유니크 ID 생성
        };
        setScheduledCounselings((prev) => [...prev, newCounseling]);
    };

    const removeCounseling = (id: number) => {
        setScheduledCounselings((prev) => prev.filter((c) => c.id !== id));
    };

    const clearAll = () => {
        setScheduledCounselings([]);
    };

    return (
        <ScheduledCounselingContext.Provider value={{ scheduledCounselings, addCounseling, removeCounseling, clearAll }}>
            {children}
        </ScheduledCounselingContext.Provider>
    );
}

export function useScheduledCounseling() {
    const context = useContext(ScheduledCounselingContext);
    if (!context) {
        throw new Error('useScheduledCounseling must be used within a ScheduledCounselingProvider');
    }
    return context;
}
