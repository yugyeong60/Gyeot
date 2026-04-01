import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface UserProfile {
    nickname: string;
    profileImage?: string;
}

interface UserProfileContextType {
    profile: UserProfile;
    updateProfile: (updates: Partial<UserProfile>) => void;
}

const STORAGE_KEY = 'userProfile';

const defaultProfile: UserProfile = {
    nickname: '바삭', // TODO: 실제 API 연동 시 교체
    profileImage: undefined,
};

// localStorage에서 프로필 불러오기
const loadProfileFromStorage = (): UserProfile => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return { ...defaultProfile, ...JSON.parse(stored) };
        }
    } catch {
        // JSON 파싱 실패 시 기본값 사용
    }
    return defaultProfile;
};

// localStorage에 프로필 저장하기
const saveProfileToStorage = (profile: UserProfile): void => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
        // 저장 실패 무시
    }
};

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({ children }: { children: ReactNode }) {
    const [profile, setProfile] = useState<UserProfile>(loadProfileFromStorage);

    // 프로필이 변경될 때마다 localStorage에 저장
    useEffect(() => {
        saveProfileToStorage(profile);
    }, [profile]);

    const updateProfile = (updates: Partial<UserProfile>) => {
        setProfile((prev) => ({ ...prev, ...updates }));
    };

    return (
        <UserProfileContext.Provider value={{ profile, updateProfile }}>
            {children}
        </UserProfileContext.Provider>
    );
}

export function useUserProfile() {
    const context = useContext(UserProfileContext);
    if (!context) {
        throw new Error('useUserProfile must be used within a UserProfileProvider');
    }
    return context;
}
