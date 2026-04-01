import axios from 'axios';
import { apiClient } from '../../lib/axios';
import type { HtpApiResponse } from '../types';

// AI Server URL Configuration
// AI Server URL Configuration
// Docker/Jenkins passes VITE_APP_AI_SERVER_URL. We check that first.
const AI_BASE_URL =
    import.meta.env.VITE_APP_AI_SERVER_URL ||
    (import.meta.env.MODE === 'production'
        ? import.meta.env.VITE_APP_AI_SERVER_URL_PROD
        : import.meta.env.VITE_APP_AI_SERVER_URL_DEV || '');

// Create a dedicated axios instance for AI service
export const aiClient = axios.create({
    baseURL: AI_BASE_URL,
    timeout: 60000,
});

// Add auth token if available
aiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/**
 * Uploads HTP images for analysis.
 * Endpoint: /api/v2/yolo/analyze-htp
 */
export async function analyzeHtpImages(
    houseFile: File,
    treeFile: File,
    personFile: File,
    gender: 'MAN' | 'WOMAN'
): Promise<HtpApiResponse> {
    const formData = new FormData();
    formData.append('house_image', houseFile);
    formData.append('tree_image', treeFile);
    formData.append('person_image', personFile);
    formData.append('gender', gender);

    const response = await aiClient.post<HtpApiResponse>('/api/v2/yolo/analyze-htp', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Saves the HTP analysis result and images to the backend.
 * Endpoint: /drawing/save
 */
export const saveHtpResult = async (
    houseFile: File,
    treeFile: File,
    personFile: File,
    reportText: string,
    totalEvaluation: string,
    gender: 'MAN' | 'WOMAN',
    contents: string[] // [houseContent, treeContent, personContent]
): Promise<any> => {
    const formData = new FormData();

    // 1. @RequestPart("request") 부분
    const requestDto = {
        result: reportText,
        totalEvaluation: totalEvaluation,
        imageInfos: [
            { type: 'HOUSE', content: contents[0] || '' },
            { type: 'TREE', content: contents[1] || '' },
            { type: gender === 'MAN' ? 'MAN' : 'WOMAN', content: contents[2] || '' }
        ]
    };



    formData.append(
        'request',
        new Blob([JSON.stringify(requestDto)], { type: 'application/json' })
    );

    // 2. @RequestPart("images") 부분
    // List<MultipartFile>이므로 같은 이름으로 여러 번 append 합니다.
    formData.append('images', houseFile);
    formData.append('images', treeFile);
    formData.append('images', personFile);



    // 3. API 호출
    try {

        const response = await apiClient.post('/drawing/save', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });



        return response.data;
    } catch (error) {
        console.error('[API] saveHtpResult Failed:', error);
        if (axios.isAxiosError(error)) {
            console.error('[API] Error Response:', error.response?.data);
            console.error('[API] Error Status:', error.response?.status);
        }
        throw error;
    }
};

/**
 * HTP 검사 결과 리스트 조회
 * Endpoint: /drawing
 */
export const getHtpTestResults = async (): Promise<any[]> => {
    try {
        const response = await apiClient.get('/drawing');
        return response.data.data;
    } catch (error) {
        console.error('[API] Failed to fetch HTP results:', error);
        throw error;
    }
};

/**
 * HTP 검사 결과 상세 조회
 * Endpoint: /drawing/{drawingId}
 */
export const getHtpTestResultDetail = async (drawingId: number): Promise<any> => {
    try {
        // Try RESTful pattern first: /drawing/{id}
        // If this 404s, it might be a different path, but 500 on /detail/{id} suggests server error (maybe path param not expected there)
        const response = await apiClient.get(`/drawing/${drawingId}`);

        return response.data.data;
    } catch (error) {
        console.error(`[API] Failed to fetch HTP result detail for ID: ${drawingId}`, error);
        throw error;
    }
};
