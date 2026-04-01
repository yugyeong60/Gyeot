export const WORRY_CATEGORIES = [
    { id: "academic", label: "학업/진로" },
    { id: "relationship", label: "대인관계" },
    { id: "family", label: "가족" },
    { id: "emotion", label: "정서" },
    { id: "personality", label: "성격" },
    { id: "school", label: "학교 적응" },
    { id: "addiction", label: "중독/습관" },
    { id: "internet", label: "인터넷 사용" },
    { id: "sexuality", label: "성 관련" },
    { id: "delinquency", label: "비행" },
    { id: "labor", label: "노동" },
    { id: "other", label: "기타" },
] as const;

export const CATEGORY_LABEL_MAP: Record<string, string> = WORRY_CATEGORIES.reduce((acc, cur) => {
    acc[cur.id] = cur.label;
    return acc;
}, {} as Record<string, string>);
