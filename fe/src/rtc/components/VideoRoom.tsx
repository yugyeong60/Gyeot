import { useState, useEffect, useRef } from 'react';
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import {
    LiveKitRoom,
    useDataChannel,
    useRoomContext,
    RoomAudioRenderer,
    ControlBar,
    useLocalParticipant,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { getLiveKitToken } from '../utils/api';
import CustomVideoConference from './CustomVideoConference';
import './VideoRoom.modern.css';
import { fetchEmotionCards, fetchSituationCards, type CardItem } from '../utils/api';
import EmotionSelector from './EmotionSelector';
import SituationSelector from './SituationSelector';
import ChatBox, { type ChatMessage } from './ChatBox';
import Whiteboard, { type WhiteboardHandle } from './Whiteboard';
import { SharedFaceMeshManager } from '../utils/SharedFaceMeshManager';
import { FadeIn, ScaleIn, BackgroundParticles } from './AdvancedAnimations';
import mainBg from '@/assets/main-bg.jpg';
import { SessionNotebookModal } from '@/features/mypage/counselor/components/SessionNotebookModal';
import { NotebookPen } from 'lucide-react'; // Make sure lucide-react is installed, usually is.
import { motion } from 'framer-motion';

interface VideoRoomContentProps {
    initialMask: string;
    nickname: string;
    counselingId: number;
}

import { useAuthStore } from '@/features/auth/store/authStore';
import { getCounselorProfile } from '@/features/mypage/counselor/api/mypageApi';
import { getYouthInfo } from '@/features/youth/api/youthApi';

const VideoRoom = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { user } = useAuthStore();

    const state = location.state as {
        userName?: string;
        roomId?: string;
        sessionId?: string;
        role?: string;
        type?: string;
        counselingTitle?: string;
    } | null;

    // Prioritize URL param 'roomId', fallback to state.roomId or state.sessionId, fallback to default
    const initialRoomName = searchParams.get('roomId') || state?.roomId || state?.sessionId || 'Room1';

    // Prioritize state.userName, fallback to state.role logic, fallback to default
    const initialNickname = state?.userName || (user?.role === 'COUNSELOR' ? '상담사' : '청소년' + Math.floor(Math.random() * 1000));

    const [roomName, setRoomName] = useState(initialRoomName);
    const [nickname, setNickname] = useState(initialNickname);
    const [token, setToken] = useState('');
    const [joined, setJoined] = useState(false);
    const [preJoinMask, setPreJoinMask] = useState('none');

    // Pre-load FaceMesh model to reduce delay
    useEffect(() => {
        SharedFaceMeshManager.getInstance().initialize();
        return () => {
            SharedFaceMeshManager.getInstance().destroy();
        };
    }, []);

    // Fetch User Name via API
    useEffect(() => {
        const fetchUserName = async () => {
            if (!user) return;

            try {
                if (user.role === 'COUNSELOR') {
                    const info = await getCounselorProfile();
                    if (info.name) setNickname(info.name);
                } else if (user.role === 'YOUTH') {
                    const info = await getYouthInfo();
                    if (info.nickname) setNickname(info.nickname);
                }
            } catch (error) {
                console.error("Failed to fetch user info for VideoRoom:", error);
            }
        };

        // If userName was not passed via state, or we want to ensure fresh data, fetch it.
        // Giving priority to API data as requested ("bring it via API").
        fetchUserName();
    }, [user]);

    const navigate = useNavigate();

    const handleGoHome = () => {
        if (user?.role === 'COUNSELOR') {
            navigate('/counselor');
        } else if (user?.role === 'YOUTH') {
            navigate('/youth');
        } else {
            navigate('/');
        }
    };

    const handleJoin = async () => {
        if (!nickname || !roomName) return;
        try {
            const token = await getLiveKitToken(roomName, nickname);
            setToken(token);
            setJoined(true);
        } catch (error: any) {
            console.error(error);
            alert('Failed to get token: ' + (error.message || error));
        }
    };

    const handleLeave = () => {
        setJoined(false);
        setToken('');
        handleGoHome();
    };

    if (!joined) {
        return (
            <div className="min-h-screen flex flex-col relative overflow-hidden">
                {/* Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                    style={{ backgroundImage: `url(${mainBg})` }}
                />

                {/* Background Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-[#B4D4E1]/40 to-[#9CC5D4]/50 backdrop-blur-md" />

                {/* Content */}
                <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
                    <div className="w-full max-w-md bg-white/60 backdrop-blur-3xl shadow-[0_20px_50px_rgba(180,212,225,0.5)] rounded-[40px] border border-white/80 p-10">
                        <h1 className="text-4xl font-black text-center mb-2 text-[#03346C]">
                            마음 챙김 상담실 🌿
                        </h1>
                        <p className="text-center text-[#5A8AB2] font-black mb-8 opacity-90">
                            편안한 마음으로 대화를 나눠보세요.
                        </p>

                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-[#03346C] uppercase tracking-widest ml-1">상담사/청소년 성함</label>
                                <input
                                    type="text"
                                    placeholder="닉네임을 입력해주세요"
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                    className="w-full px-5 py-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl text-[#011E4F] placeholder-[#5A8AB2]/60 focus:outline-none focus:ring-4 focus:ring-[#B4D4E1]/50 focus:border-transparent transition-all shadow-inner"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-[#03346C] uppercase tracking-widest ml-1">상담실 코드</label>
                                <input
                                    type="text"
                                    placeholder="코드를 입력해주세요"
                                    value={roomName}
                                    onChange={(e) => setRoomName(e.target.value)}
                                    className="w-full px-5 py-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl text-[#011E4F] placeholder-[#5A8AB2]/60 focus:outline-none focus:ring-4 focus:ring-[#B4D4E1]/50 focus:border-transparent transition-all shadow-inner"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-[#03346C] uppercase tracking-widest ml-1">
                                    마스크 선택 (익명 보장)
                                </label>
                                <select
                                    value={preJoinMask}
                                    onChange={(e) => setPreJoinMask(e.target.value)}
                                    className="w-full px-5 py-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-2xl text-[#011E4F] focus:outline-none focus:ring-4 focus:ring-[#B4D4E1]/50 focus:border-transparent transition-all cursor-pointer shadow-inner appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cpath%20d%3D%22M5%208L10%2013L15%208%22%20stroke%3D%22%2303346C%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E')] bg-[length:20px_20px] bg-[right_1.25rem_center] bg-no-repeat"
                                >
                                    <option value="none">🚫 마스크 없음</option>
                                    <option value="fox">🦊 여우</option>
                                    <option value="cat">🐱 고양이</option>
                                    <option value="robot">🤖 로봇</option>
                                </select>
                            </div>

                            <button
                                onClick={handleJoin}
                                className="w-full py-4 mt-4 bg-[#03346C] hover:bg-[#011E4F] text-white font-black text-lg rounded-2xl transition-all duration-300 shadow-[0_10px_20px_rgba(3,52,108,0.3)] hover:shadow-[0_15px_30px_rgba(3,52,108,0.4)] hover:-translate-y-1 active:translate-y-0"
                            >
                                상담실 입장하기
                            </button>
                            <button
                                onClick={handleGoHome}
                                className="w-full py-4 mt-4 bg-white hover:bg-white/90 text-[#03346C] font-black text-lg rounded-2xl transition-all duration-300 shadow-[0_10px_20px_rgba(255,255,255,0.3)] hover:shadow-[0_15px_30px_rgba(255,255,255,0.4)] hover:-translate-y-1 active:translate-y-0"
                            >
                                홈으로 가기
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="video-room-container">
            {/* Unified Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
                style={{ backgroundImage: `url(${mainBg})`, zIndex: -2 }}
            />
            {/* Unified Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-[#B4D4E1]/40 to-[#9CC5D4]/50 backdrop-blur-md" style={{ zIndex: -1 }} />

            <BackgroundParticles />
            <LiveKitRoom
                video={true}
                audio={true}
                token={token}
                serverUrl={
                    import.meta.env.MODE === 'production'
                        ? import.meta.env.VITE_APP_LIVEKIT_URL_PROD || 'wss://i14a308.p.ssafy.io/livekit'
                        : import.meta.env.VITE_APP_LIVEKIT_URL_DEV || 'ws://localhost:7880'
                }
                options={{ adaptiveStream: true, dynacast: true }}
                connectOptions={{ rtcConfig: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }], iceTransportPolicy: 'all' } }}
                data-lk-theme="light"
                style={{ height: '100%', width: '100%', display: 'flex' }}
                onDisconnected={handleLeave}
                onError={(error) => {
                    console.error("LiveKit Critical Error:", error);
                    if (error.message.includes('STATE_MISMATCH') || error.message.includes('Signal connection disconnected')) handleLeave();
                }}
            >
                <VideoRoomContent initialMask={preJoinMask} nickname={nickname} counselingId={Number(roomName)} />
                <RoomAudioRenderer />
            </LiveKitRoom>
        </div>
    );
};

function VideoRoomContent({ initialMask, nickname, counselingId }: VideoRoomContentProps) {
    const room = useRoomContext();
    const { localParticipant } = useLocalParticipant();

    // Auth & UI State (Moved here)
    const { user } = useAuthStore();
    const [isNotebookOpen, setIsNotebookOpen] = useState(false);

    // --- State ---
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [emotionList, setEmotionList] = useState<CardItem[]>([]);
    const [situationList, setSituationList] = useState<CardItem[]>([]);

    // Personal State
    const [myMaskType, setMyMaskType] = useState(initialMask || 'none');
    const [myEmotion, setMyEmotion] = useState<string | null>(null);

    // Shared State (Global)
    const [roomSituation, setRoomSituation] = useState<string | null>(null);

    // --- Data Channels ---
    const { send: sendMask } = useDataChannel('mask-settings');
    const { send: sendEmotion } = useDataChannel('emotion-updates');
    const { send: sendChat, message: chatMessage } = useDataChannel('chat');
    const { send: sendSituation, message: incomingSituationMessage } = useDataChannel('situation-updates');
    // Broadcasting nickname manually since backend might default to ID
    const { send: sendName } = useDataChannel('name-updates');

    // --- Broadcasting ---
    const broadcastMask = (maskVal: string) => {
        try { if (sendMask) sendMask(new TextEncoder().encode(JSON.stringify({ type: 'mask-update', maskType: maskVal })), { reliable: true }); } catch (e) { console.error(e); }
    };
    const broadcastEmotion = (emotion: string | null) => {
        try { if (sendEmotion) sendEmotion(new TextEncoder().encode(JSON.stringify({ type: 'emotion-update', emotion: emotion })), { reliable: true }); } catch (e) { console.error(e); }
    };
    const broadcastSituation = (situation: string | null) => {
        try { if (sendSituation) sendSituation(new TextEncoder().encode(JSON.stringify({ type: 'situation-update', situation: situation })), { reliable: true }); } catch (e) { console.error(e); }
    };
    const broadcastName = (nameVal: string) => {
        try { if (sendName) sendName(new TextEncoder().encode(JSON.stringify({ type: 'name-update', name: nameVal })), { reliable: true }); } catch (e) { console.error(e); }
    };

    // --- Handlers ---
    const handleMaskChange = (newMask: string) => { setMyMaskType(newMask); broadcastMask(newMask); };
    const handleEmotionChange = (newEmotion: string | null) => { setMyEmotion(newEmotion); broadcastEmotion(newEmotion); };
    const handleSituationChange = (newSituation: string | null) => {
        setRoomSituation(newSituation);
        broadcastSituation(newSituation);
    };

    const handleSendMessage = (text: string) => {
        const myName = nickname || localParticipant?.name || localParticipant?.identity || 'Me';
        const newMsg: ChatMessage = {
            id: Date.now().toString(),
            senderIdentity: localParticipant?.identity || 'Me',
            senderName: myName,
            text: text,
            timestamp: Date.now(),
            isLocal: true
        };
        setMessages(prev => [...prev, newMsg]);
        try {
            if (sendChat) {
                sendChat(new TextEncoder().encode(JSON.stringify({
                    type: 'chat',
                    text: text,
                    name: myName
                })), { reliable: true });
            }
        } catch (e) { console.error(e); }
    };

    // --- Effects ---
    useEffect(() => {
        if (incomingSituationMessage) {
            try {
                const data = JSON.parse(new TextDecoder().decode(incomingSituationMessage.payload));
                if (data.type === 'situation-update') {
                    setRoomSituation(data.situation);
                }
            } catch (e) { console.error("Failed to parse situation update", e); }
        }
    }, [incomingSituationMessage]);

    useEffect(() => {
        if (chatMessage) {
            try {
                const data = JSON.parse(new TextDecoder().decode(chatMessage.payload));
                if (data.type === 'chat' && chatMessage.from) {
                    setMessages(prev => [...prev, {
                        id: Date.now().toString() + Math.random(),
                        senderIdentity: chatMessage.from!.identity,
                        senderName: data.name || chatMessage.from!.name,
                        text: data.text,
                        timestamp: Date.now(),
                        isLocal: false
                    }]);
                }
            } catch (e) { console.error(e); }
        }
    }, [chatMessage]);

    useEffect(() => {
        const loadCards = async () => {
            const eList = await fetchEmotionCards();
            const sList = await fetchSituationCards();
            setEmotionList(eList);
            setSituationList(sList);
        };
        loadCards();
    }, []);

    const [hasBroadcastInitial, setHasBroadcastInitial] = useState(false);
    useEffect(() => {
        if (!hasBroadcastInitial && room.state === 'connected') {
            broadcastMask(myMaskType);
            broadcastName(nickname); // Send nickname on connect
            setHasBroadcastInitial(true);
        }
    }, [sendMask, sendName, room.state, hasBroadcastInitial, myMaskType, nickname]);

    useEffect(() => {
        if (room.state === 'connected') {
            const interval = setInterval(() => {
                if (myMaskType !== 'none') broadcastMask(myMaskType);
                broadcastEmotion(myEmotion);
                broadcastName(nickname); // Periodic sync
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [myMaskType, myEmotion, nickname, room.state]);

    useEffect(() => {
        if (!room) return;
        const onParticipantConnected = () => {
            if (myMaskType !== 'none') setTimeout(() => broadcastMask(myMaskType), 1000);
            setTimeout(() => broadcastEmotion(myEmotion), 1000);
            if (roomSituation) setTimeout(() => broadcastSituation(roomSituation), 1000);
            setTimeout(() => broadcastName(nickname), 1000);
        };
        room.on('participantConnected', onParticipantConnected);
        return () => { room.off('participantConnected', onParticipantConnected); };
    }, [room, myMaskType, myEmotion, roomSituation, nickname]);

    // Face Mesh
    useEffect(() => {
        let animationFrameId: number;
        const processLoop = async () => {
            await SharedFaceMeshManager.getInstance().processNext();
            animationFrameId = requestAnimationFrame(processLoop);
        };
        processLoop();
        return () => {
            cancelAnimationFrame(animationFrameId);
            SharedFaceMeshManager.getInstance().destroy();
        };
    }, []);

    const whiteboardRef = useRef<WhiteboardHandle>(null);
    const [brushColor, setBrushColor] = useState('#03346C');
    const [brushSize, setBrushSize] = useState(3);
    const currentSituationObj = situationList.find(s => s.id === roomSituation);

    return (
        <>
            <FadeIn className="left-sidebar" delay={0.1}>
                {/* 1. Emotion Section */}
                <div className="emotion-section">
                    <h3>내 감정</h3>
                    <EmotionSelector
                        emotions={emotionList}
                        currentEmotion={myEmotion}
                        onSelect={handleEmotionChange}
                    />
                </div>

                {/* 2. Situation Display Section (Moved from Right Sidebar) */}
                <div className="situation-display-section">
                    <h3>선택된 상황</h3>
                    <div className="selected-card-view">
                        {currentSituationObj ? (
                            <>
                                <img src={currentSituationObj.icon} alt={currentSituationObj.label} />
                                <div className="selected-card-label">{currentSituationObj.label}</div>
                            </>
                        ) : (
                            <div className="selected-card-placeholder">
                                <span style={{ fontSize: '2rem' }}>🖼️</span>
                                <p>상단에서 상황 카드를<br />선택해주세요</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Chat Section */}
                <div className="chat-section">
                    <ChatBox messages={messages} onSendMessage={handleSendMessage} />
                </div>
            </FadeIn>

            <ScaleIn className="main-area" delay={0.2}>
                <div className="main-top-bar">
                    <SituationSelector
                        situations={situationList}
                        currentSituation={roomSituation}
                        onSelect={handleSituationChange}
                        layout="row"
                    />
                </div>

                <div className="whiteboard-wrapper">
                    <Whiteboard ref={whiteboardRef} color={brushColor} brushSize={brushSize} />
                </div>

                <div className="room-header-controls">
                    <div className="flex items-center gap-1 bg-white/40 backdrop-blur-md px-2 py-1 rounded-xl border border-white/60 shadow-inner">
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setBrushColor('#03346C')}
                                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 ${brushColor === '#03346C' ? 'border-white ring-2 ring-[#03346C]' : 'border-transparent'}`}
                                style={{ backgroundColor: '#03346C' }}
                            />
                            <button
                                onClick={() => setBrushColor('#5A8AB2')}
                                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 ${brushColor === '#5A8AB2' ? 'border-white ring-2 ring-[#5A8AB2]' : 'border-transparent'}`}
                                style={{ backgroundColor: '#5A8AB2' }}
                            />
                            <button
                                onClick={() => setBrushColor('#EF4444')}
                                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 ${brushColor === '#EF4444' ? 'border-white ring-2 ring-[#EF4444]' : 'border-transparent'}`}
                                style={{ backgroundColor: '#EF4444' }}
                            />
                        </div>
                        <div className="h-4 w-[1px] bg-[#03346C]/20 mx-1"></div>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            value={brushSize}
                            onChange={(e) => setBrushSize(Number(e.target.value))}
                            className="w-12 accent-[#03346C] cursor-pointer"
                        />
                        <button
                            onClick={() => whiteboardRef.current?.clearBoard()}
                            className="ml-1 px-2 py-1 bg-white/80 hover:bg-white text-[#03346C] text-[10px] font-black rounded-lg transition-all border border-[#03346C]/10 shadow-sm"
                        >
                            CLEAR
                        </button>
                    </div>

                    <div className="flex items-center gap-1">
                        <select
                            value={myMaskType}
                            onChange={(e) => handleMaskChange(e.target.value)}
                            className="mask-selector-dropdown h-9 w-32 px-2 font-bold text-xs"
                        >
                            <option value="none">🚫 마스크 없음</option>
                            <option value="fox">🦊 여우</option>
                            <option value="cat">🐱 고양이</option>
                            <option value="robot">🤖 로봇</option>
                        </select>
                        <div className="h-9 bg-[#03346C]/5 rounded-lg flex items-center shadow-inner scale-90 origin-right">
                            <ControlBar variation="minimal" controls={{ microphone: true, camera: true, leave: true, chat: false, screenShare: false }} />
                        </div>
                    </div>
                </div>
            </ScaleIn>

            <FadeIn className="right-sidebar" delay={0.3}>
                <div className="video-list-section">
                    <CustomVideoConference
                        myMaskType={myMaskType}
                        myEmotion={myEmotion}
                        mySituation={roomSituation}
                        myNickname={nickname}
                        emotionList={emotionList}
                        situationList={situationList}
                    />
                </div>
            </FadeIn>

            {/* Counselor Notebook Button (Floating Bottom Right) */}
            {user?.role === 'COUNSELOR' && (
                <>
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsNotebookOpen(true)}
                        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-[#03346C] text-white rounded-full shadow-2xl flex items-center justify-center border-4 border-white/20 hover:bg-[#022a57] transition-colors"
                        title="상담 내용 작성"
                    >
                        <NotebookPen className="w-7 h-7" />
                    </motion.button>

                    <SessionNotebookModal
                        isOpen={isNotebookOpen}
                        onClose={() => setIsNotebookOpen(false)}
                        counselingId={counselingId}
                    />
                </>
            )}
        </>
    );
};

export default VideoRoom;
