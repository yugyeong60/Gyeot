export const CATEGORY_LABELS: Record<string, string> = {
    "ACADEMIC": "학업",
    "CAREER": "진로",
    "RELATIONSHIP": "대인관계",
    "INTERPERSONAL": "대인관계",
    "FAMILY": "가족",
    "EMOTION": "정서",
    "MENTAL_HEALTH": "정서/성격",
    "PERSONALITY": "성격",
    "SCHOOL_ADAPTATION": "학교 적응",
    "ADDICTION": "중독/습관",
    "LIFESTYLE": "생활습관",
    "INTERNET_USAGE": "인터넷 사용",
    "SEXUALITY": "성 관련",
    "DELINQUENCY": "비행",
    "LABOR": "노동",
    "OTHERS": "기타",
    // Lowercase variants for compatibility
    "academic": "학업",
    "career": "진로",
    "relationship": "대인관계",
    "interpersonal": "대인관계",
    "family": "가족",
    "emotion": "정서",
    "mental_health": "정서/성격",
    "personality": "성격",
    "school_adaptation": "학교 적응",
    "school": "학교 적응",
    "addiction": "중독/습관",
    "lifestyle": "생활습관",
    "internet_usage": "인터넷 사용",
    "internet": "인터넷 사용",
    "sexuality": "성 관련",
    "delinquency": "비행",
    "labor": "노동",
    "others": "기타",
    "other": "기타"
};

export const getCategoryLabel = (category: string | null | undefined): string => {
    if (!category) return "일반 고민";
    return CATEGORY_LABELS[category] || category;
};
