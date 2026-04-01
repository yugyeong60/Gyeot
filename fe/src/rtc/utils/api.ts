import { apiClient } from '@/lib/axios';

// --- Types ---
export interface CardItem {
    id: string;
    label: string;
    icon: string; // URL or Emoji
}

// Backend Response DTO
export interface CaseCardResponse {
    cardId: number;
    url: string;
}

interface CommonResponse<T> {
    status: number;
    message: string;
    data: T;
}

// --- Token API ---
export const getLiveKitToken = async (roomName: string, userName: string) => {
    try {
        // 2. 컨트롤러 경로 (/token)에 맞춰 요청
        // apiClient uses the base URL configured in @/lib/axios
        const response = await apiClient.post('/token', {
            roomName,
            userName
        });

        // 3. ApiResponseBody 규격 (onSuccess)에서 토큰 추출
        return response.data.data.token;
    } catch (error) {
        console.error("Token fetch failed:", error);
        throw error;
    }
};

// --- Card Data APIs ---

export const fetchEmotionCards = async (): Promise<CardItem[]> => {
    // TODO: Replace with real API call later when 'emotions' API is ready
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                { id: 'happy', label: '기쁨', icon: '😀' },
                { id: 'sad', label: '슬픔', icon: '😢' },
                { id: 'angry', label: '화남', icon: '😡' },
                { id: 'anxious', label: '불안', icon: '😨' },
                { id: 'neutral', label: '평온', icon: '😐' },
                { id: 'tired', label: '피곤', icon: '😴' },
            ]);
        }, 100); // Simulate network delay
    });
};

export const fetchSituationCards = async (): Promise<CardItem[]> => {
    try {
        const response = await apiClient.get<CommonResponse<CaseCardResponse[]>>('/case-cards');

        // Transform the response to match CardItem interface
        if (response.data && response.data.data) {
            return response.data.data.map((card) => ({
                id: card.cardId.toString(),
                label: `상황 ${card.cardId}`, // Since API doesn't provide label yet
                icon: card.url // This will be the S3 URL
            }));
        }
        return [];
    } catch (error) {
        console.error("Failed to fetch situation cards:", error);
        // Fallback to empty or mock if needed during dev error
        return [];
    }
};
