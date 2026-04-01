// Avatar color to ID mapping
// 백엔드에 아바타 ID가 어떻게 매핑되는지 확인 필요
// 임시로 색상 인덱스를 ID로 사용
export const AVATAR_COLORS = [
    "bg-red-500",
    "bg-orange-500",
    "bg-amber-500",
    "bg-yellow-500",
    "bg-lime-500",
    "bg-green-500",
    "bg-emerald-500"
] as const;

export const getAvatarId = (_color: string): number => {
    // ⚠️ 백엔드 DB에 아바타 ID 1번만 존재
    // TODO: 백엔드에 아바타 데이터 추가 후 다중 선택 기능 활성화
    return 1;
};

// Category mapping: Frontend → Backend
// 백엔드 스펙: FAMILY / DELINQUENCY / SCHOOL_ADAPTATION / CAREER / SEXUALITY / 
//           PERSONALITY / INTERPERSONAL / MENTAL_HEALTH / LIFESTYLE / 
//           INTERNET_USAGE / LABOR / OTHERS
export const CATEGORY_MAP: Record<string, string> = {
    "academic": "CAREER",              // 학업/진로
    "relationship": "INTERPERSONAL",   // 대인관계
    "family": "FAMILY",                // 가족
    "emotion": "MENTAL_HEALTH",        // 정서/성격
    "personality": "PERSONALITY",      // 성격
    "addiction": "LIFESTYLE",          // 중독/습관
    "internet": "INTERNET_USAGE",      // 인터넷 사용
    "school": "SCHOOL_ADAPTATION",     // 학교 적응
    "delinquency": "DELINQUENCY",      // 비행
    "sexuality": "SEXUALITY",          // 성
    "labor": "LABOR",                  // 노동
    "other": "OTHERS"                  // 기타
};

// Gender mapping: Frontend → Backend
export const GENDER_MAP: Record<string, 'MAN' | 'WOMAN'> = {
    "MALE": "MAN",
    "FEMALE": "WOMAN"
};

// Calculate age from birth date
export const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }

    return age;
};
