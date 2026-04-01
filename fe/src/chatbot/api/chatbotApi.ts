import { apiClient } from '@/lib/axios';
import { useAuthStore } from '@/features/auth/store/authStore';


export interface ChatbotResponse {
    status: number;
    content: string;
    data: {
        messageId: number;
        sessionId: number;
        reply: string;
        createdAt: string;
        action: string;
    };
}

export interface ChatbotRequest {
    content: string;
}

/**
 * Send a message to the chatbot
 * POST /chat/msg
 */
export const sendMessage = async (data: ChatbotRequest): Promise<ChatbotResponse> => {
    const response = await apiClient.post<ChatbotResponse>('/chat/msg', data);
    return response.data;
};

export interface ChatHistoryItem {
    messageId: number;
    sessionId: number;
    role: 'SYSTEM' | 'USER';
    content: string;
    createdAt: string;
    action?: string;
}

export interface ChatHistoryResponse {
    status: number;
    message: string;
    data: ChatHistoryItem[];
}

/**
 * Get chat history
 * GET /chat/history
 */
export const getChatHistory = async (page = 0, size = 20): Promise<ChatHistoryResponse> => {
    const response = await apiClient.get<ChatHistoryResponse>('/chat/history', {
        params: { page, size }
    });

    return response.data;
};

/**
 * Send a streaming message to the chatbot
 * POST /chat/message/stream
 */
export const sendStreamingMessage = async (
    data: { content: string },
    onChunk: (chunk: string) => void,
    onComplete: (metadata: { action: string; label: string }) => void,
    onError: (error: Error) => void
) => {
    const token = useAuthStore.getState().token;
    const baseURL = apiClient.defaults.baseURL;

    let action = '';
    let label = '';

    try {
        const response = await fetch(`${baseURL}/chat/msg/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            credentials: 'include', // Send cookies (ACCESS_TOKEN)
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        if (!response.body) {
            throw new Error('Response body is null');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            const lines = buffer.split('\n');
            // Keep the last line in buffer if it doesn't end with newline
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.trim() === '') continue;

                if (line.startsWith('event: meta')) {
                    // Start of meta block, next data will be meta
                    // We can just set a flag, or assume next line is data
                } else if (line.startsWith('data:')) {
                    const rawData = line.slice(5); // Remove 'data:'
                    // Manual parsing to preserve spacing:
                    // If spec compliant, we remove ONE leading space.
                    // If backend sends `data: word` (no space), we show "word".
                    // If backend sends `data:  word` (two spaces), we show " word".

                    // We'll strip the FIRST space if it exists, but preserve subsequent spaces.
                    const content = rawData.startsWith(' ') ? rawData.slice(1) : rawData;

                    try {
                        const parsed = JSON.parse(content);
                        if (parsed.action || parsed.label) {
                            action = parsed.action || action;
                            label = parsed.label || label;
                        } else if (parsed.content !== undefined) {
                            // If it's a JSON object with 'content' property
                            onChunk(parsed.content);
                        } else {
                            // If it's just a JSON string or other object, treat as content?
                            // Based on user request "2. content extraction (space preserved!)"
                            // It implies parsed.content might exist or the whole thing is the content.
                            // But usually streaming chunks are just strings. 
                            // If backend sends `data: " "` (JSON string), JSON.parse gives " ".
                            onChunk(typeof parsed === 'string' ? parsed : JSON.stringify(parsed));
                        }
                    } catch (e) {
                        // Not JSON, treat as message content directly
                        onChunk(content);
                    }
                }
            }
        }

        onComplete({ action, label });

    } catch (error) {
        onError(error instanceof Error ? error : new Error(String(error)));
    }
};
