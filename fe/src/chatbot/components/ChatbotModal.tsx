import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import chatbotLogo from '@/assets/gomgom.mp4';
import { getChatHistory, sendStreamingMessage } from '../api/chatbotApi';

interface Message {
    id: number;
    type: 'user' | 'bot';
    content: string;
    time: string;
    action?: string;
}

interface ChatbotModalProps {
    onClose: () => void;
}

export default function ChatbotModal({ onClose }: ChatbotModalProps) {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Refs for smooth typing effect
    const streamBufferRef = useRef(''); // Stores the full content received from server
    const displayBufferRef = useRef(''); // Stores what is currently displayed
    const animationFrameRef = useRef<number | null>(null);
    const isStreamingRef = useRef(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const fetchHistory = async () => {
            // Don't set loading state here to allow "quiet" loading or handle strictly within this block
            // Alternatively, add a specific loading state for history if needed.
            // For now, valid to just fill when ready.
            try {
                const response = await getChatHistory(0, 50); // Fetch a reasonable amount

                if (response.data && response.data.length > 0) {
                    // createdAt 기준으로 오름차순 정렬 (과거 -> 최신)
                    const sortedData = [...response.data].sort((a, b) =>
                        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                    );

                    const historyMessages: Message[] = sortedData.map(item => ({
                        id: item.messageId,
                        type: item.role === 'SYSTEM' ? 'bot' : 'user',
                        content: item.content,
                        time: new Date(item.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                        action: item.action
                    }));
                    setMessages(historyMessages);
                } else {
                    // Default greeting if no history
                    setMessages([{
                        id: 0,
                        type: 'bot',
                        content: '안녕하세요! 저는 곁의 AI 상담사입니다. 무엇을 도와드릴까요?',
                        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                    }]);
                }
            } catch (error) {
                console.error("[ChatbotModal] Failed to fetch chat history:", error);
                setMessages([{
                    id: 0,
                    type: 'bot',
                    content: '안녕하세요! 저는 곁의 AI 상담사입니다. 무엇을 도와드릴까요?',
                    time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                }]);
            }
        };

        fetchHistory();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = {
            id: messages.length + 1,
            type: 'user',
            content: inputValue,
            time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        // Create a placeholder bot message
        const botMessageId = messages.length + 2;
        const initialBotMessage: Message = {
            id: botMessageId,
            type: 'bot',
            content: '',
            time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, initialBotMessage]);



        // Reset buffers
        streamBufferRef.current = '';
        displayBufferRef.current = '';
        isStreamingRef.current = true;

        const smoothTypingLoop = () => {
            const remainingChars = streamBufferRef.current.length - displayBufferRef.current.length;

            if (remainingChars > 0) {
                // Adaptive typing speed based on buffer size
                let step = 1;
                if (remainingChars > 50) step = 5;
                else if (remainingChars > 20) step = 3;
                else if (remainingChars > 5) step = 2;

                const nextChunk = streamBufferRef.current.slice(
                    displayBufferRef.current.length,
                    displayBufferRef.current.length + step
                );

                displayBufferRef.current += nextChunk;

                setMessages(prev => prev.map(msg =>
                    msg.id === botMessageId
                        ? { ...msg, content: displayBufferRef.current }
                        : msg
                ));
                scrollToBottom();
            }

            if (isStreamingRef.current || remainingChars > 0) {
                animationFrameRef.current = requestAnimationFrame(smoothTypingLoop);
            } else {
                // Determine if we need to clean up loading state if it wasn't already
                setIsLoading(false);
            }
        };

        // Start the loop
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = requestAnimationFrame(smoothTypingLoop);

        await sendStreamingMessage(
            { content: userMessage.content },
            (chunk) => {
                // Just append to buffer, don't update state directly
                streamBufferRef.current += chunk;
            },
            (metadata) => {
                // Stream finished
                isStreamingRef.current = false;

                // We don't clear the loop here, we let it finish the remaining chars
                // But we update metadata once typing is done (requires another check or checking in loop)
                // For simplicity, we can update action immediately in state, or wait.
                // The prompt logic had updateBotMessage handling action too.

                if (metadata.action) {
                    setMessages(prev => prev.map(msg =>
                        msg.id === botMessageId
                            ? { ...msg, action: metadata.action }
                            : msg
                    ));
                }

                console.log("✅ 네트워크 완료 시간:", new Date().toLocaleTimeString());
            },
            (error) => {
                console.error('Chatbot Error:', error);

                isStreamingRef.current = false;
                if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current);
                    animationFrameRef.current = null;
                }

                // Remove the partial message and show error
                setMessages(prev => prev.filter(msg => msg.id !== botMessageId));

                const errorMessage: Message = {
                    id: botMessageId, // Reuse ID or new one
                    type: 'bot',
                    content: '죄송합니다. 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
                    time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                };
                setMessages(prev => [...prev, errorMessage]);
                setIsLoading(false);
            }
        );
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-96 h-[600px] bg-white/80 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(3,52,108,0.2)] z-[60] flex flex-col overflow-hidden border border-white/50 font-jua"
        >
            {/* 🌟 헤더 - 더 부드럽고 세련된 그라데이션 */}
            <div className="bg-gradient-to-r from-[#03346C] to-[#5A8AB2] text-white px-6 py-5 flex items-center justify-between shadow-md">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <video
                            src={chatbotLogo}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-12 h-12 rounded-full object-cover border-2 border-white/40 shadow-inner"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#03346C] rounded-full" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg leading-tight">곰곰이</h3>
                        <p className="text-xs text-white/80 font-medium">따뜻한 마음의 친구</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-all text-white/80 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* 💬 메시지 영역 - 유리창 느낌의 배경 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-transparent custom-scrollbar">
                {messages.map((message) => (
                    <motion.div
                        key={message.id}
                        initial={{ opacity: 0, x: message.type === 'user' ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] px-5 py-3.5 rounded-2xl shadow-sm ${message.type === 'user'
                                ? 'bg-[#03346C] text-white rounded-tr-sm'
                                : 'bg-white/90 text-[#03346C] rounded-tl-sm border border-white/50'
                                }`}
                        >
                            {message.content ? (
                                <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-all">{message.content}</p>
                            ) : (
                                <div className="flex gap-1.5 py-1.5 h-[24px] items-center">
                                    <span className="w-1.5 h-1.5 bg-[#5A8AB2] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="w-1.5 h-1.5 bg-[#5A8AB2] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="w-1.5 h-1.5 bg-[#5A8AB2] rounded-full animate-bounce"></span>
                                </div>
                            )}
                            {message.action === 'true' && (
                                <Button
                                    onClick={() => {
                                        onClose();
                                        navigate('/youth/counseling/private');
                                    }}
                                    className="mt-4 w-full bg-[#5A8AB2] hover:bg-[#03346C] text-white text-sm font-bold py-2 rounded-xl transition-all shadow-md active:scale-95"
                                >
                                    전문 상담 시작하기 →
                                </Button>
                            )}
                            <div className={`text-[10px] mt-2 flex ${message.type === 'user' ? 'justify-end text-white/60' : 'text-[#5A8AB2]/70 font-medium'}`}>
                                {message.time}
                            </div>
                        </div>
                    </motion.div>
                ))}


                <div ref={messagesEndRef} />
            </div>

            {/* ⌨️ 입력 영역 - 깔끔한 알약 형태의 디자인 */}
            <div className="p-6 bg-white/60 backdrop-blur-md border-t border-white/40">
                <div className="flex items-end gap-3 bg-white px-4 py-2.5 rounded-3xl shadow-inner border border-[#03346C]/10 target-focus-within:ring-2 ring-[#03346C]/20 transition-all">
                    <textarea
                        value={inputValue}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            e.target.style.height = 'auto';
                            e.target.style.height = `${Math.min(e.target.scrollHeight, 100)}px`;
                        }}
                        onKeyDown={handleKeyDown}
                        disabled={isLoading}
                        placeholder="마음을 들려주세요..."
                        rows={1}
                        className="flex-1 bg-transparent border-none focus:outline-none text-[15px] text-[#03346C] placeholder-[#5A8AB2] disabled:opacity-50 font-medium resize-none overflow-y-auto max-h-[100px] py-1"
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !inputValue.trim()}
                        className="p-2.5 rounded-full bg-[#03346C] hover:bg-[#0455A8] text-white disabled:bg-[#03346C]/20 transition-all active:scale-90 shadow-lg mb-0.5"
                    >
                        <Send className="h-4 w-4" />
                    </button>
                </div>
                <p className="text-center text-[10px] text-[#5A8AB2] mt-3 opacity-60">
                    AI 상담사와 나누는 모든 대화는 익명이 보장됩니다.
                </p>
            </div>
        </motion.div>
    );
}
