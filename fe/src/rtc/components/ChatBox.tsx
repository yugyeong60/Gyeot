import React, { useState, useEffect, useRef } from 'react';
import './VideoRoom.modern.css';

export interface ChatMessage {
    id: string;
    senderIdentity: string;
    senderName?: string; // Nickname
    text: string;
    timestamp: number;
    isLocal: boolean;
}

interface ChatBoxProps {
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onSendMessage }) => {
    const [draft, setDraft] = useState('');
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!draft.trim()) return;
        onSendMessage(draft);
        setDraft('');
    };

    return (
        <div className="chat-box-container">
            <div className="chat-header">
                채팅
            </div>

            <div className="chat-messages custom-scrollbar" ref={listRef}>
                {messages.map((msg) => {
                    const date = new Date(msg.timestamp);
                    const timeStr = date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
                    const displayName = msg.senderName || msg.senderIdentity;

                    return (
                        <div key={msg.id} className={`chat-message-row ${msg.isLocal ? 'local' : 'remote'}`}>
                            {/* Profile Image removed as requested */}

                            <div className="chat-content-wrapper">
                                {/* Sender Name (Remote Only) */}
                                {!msg.isLocal && <div className="chat-name">{displayName}</div>}

                                <div className="chat-bubble-row">
                                    {/* Time (Local - Left of bubble) */}
                                    {msg.isLocal && <span className="chat-time">{timeStr}</span>}

                                    <div className="message-bubble">
                                        {msg.text}
                                    </div>

                                    {/* Time (Remote - Right of bubble) */}
                                    {!msg.isLocal && <span className="chat-time">{timeStr}</span>}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <form className="chat-input-form" onSubmit={handleSend}>
                <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="메시지 입력..."
                />
                <button type="submit" disabled={!draft.trim()}>
                    ➤
                </button>
            </form>
        </div>
    );
};

export default ChatBox;
