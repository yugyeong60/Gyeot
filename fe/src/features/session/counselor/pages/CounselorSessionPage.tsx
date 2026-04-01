import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    LiveKitRoom,
    RoomAudioRenderer,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Button } from '@/components/ui/button';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PhoneOff, Mic, Video, PenTool, LayoutTemplate } from 'lucide-react';
import { getLiveKitToken } from '@/rtc/utils/api';
import { createNotebooks, getApprovedYouth } from '@/features/mypage/counselor/api/mypageApi';
import { getProfile } from '@/features/mypage/api/mypageApi';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function CounselorSessionPage() {
    const { sessionId } = useParams<{ sessionId: string }>();
    const navigate = useNavigate();

    const [token, setToken] = useState("");
    const [noteContents, setNoteContents] = useState<Record<number, string>>({});
    const [participants, setParticipants] = useState<{ youthId: number; youthNickname: string }[]>([]);
    const [selectedYouthId, setSelectedYouthId] = useState<string>("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const initSession = async () => {
            if (sessionId) {
                try {
                    // 1. Get Counselor Profile for Name
                    // TODO: Optimize by caching or getting from context if available
                    const profile = await getProfile();

                    // 2. Get LiveKit Token
                    const roomToken = await getLiveKitToken(sessionId, profile.name);
                    setToken(roomToken);

                    // 3. Fetch participants
                    const youthList = await getApprovedYouth(Number(sessionId));
                    setParticipants(youthList);

                    // Initialize note contents
                    const initialNotes: Record<number, string> = {};
                    youthList.forEach(p => {
                        initialNotes[p.youthId] = "";
                    });
                    setNoteContents(initialNotes);

                    // Default select first participant
                    if (youthList.length > 0) {
                        setSelectedYouthId(youthList[0].youthId.toString());
                    }
                } catch (error) {
                    console.error("Failed to initialize session:", error);
                    alert("세션 연결에 실패했습니다.");
                    navigate('/counselor/schedule');
                }
            }
        };

        initSession();
    }, [sessionId]);

    const handleDisconnect = () => {
        if (confirm("상담을 종료하시겠습니까?")) {
            navigate('/counselor/schedule');
        }
    };

    const handleNoteChange = (youthId: number, content: string) => {
        setNoteContents(prev => ({
            ...prev,
            [youthId]: content
        }));
    };

    const handleSaveAllNotes = async () => {
        if (!sessionId || participants.length === 0) {
            alert("참여자 정보를 불러오는 중입니다.");
            return;
        }

        const notesPayload = participants.map(p => ({
            youthId: p.youthId,
            description: noteContents[p.youthId] || ""
        }));

        const hasContent = notesPayload.some(n => n.description.trim() !== "");
        if (!hasContent) {
            alert("적어도 하나의 상담 일지를 작성해주세요.");
            return;
        }

        if (confirm("모든 상담 일지를 저장하시겠습니까?")) {
            setIsSaving(true);
            try {
                await createNotebooks(Number(sessionId), notesPayload);
                alert("상담 일지가 일괄 저장되었습니다.");
            } catch (error) {
                console.error("Failed to save notes:", error);
                alert("일지 저장에 실패했습니다.");
            } finally {
                setIsSaving(false);
            }
        }
    };

    return (
        <div className="h-screen w-full bg-zinc-950 text-white flex flex-col overflow-hidden">
            {/* 1. Header (Session Controls) */}
            <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-4 bg-zinc-900">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                        <span className="font-bold text-lg">상담실: {sessionId}</span>
                    </div>
                    <span className="text-zinc-400 text-sm">00:12:45 (진행중)</span>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDisconnect}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        <PhoneOff className="w-4 h-4 mr-2" />
                        상담 종료
                    </Button>
                </div>
            </header>

            {/* 2. Main Content (Grid) */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Column: Whiteboard / Screen Share (Flexible) */}
                <div className="flex-[3] border-r border-zinc-800 bg-zinc-950 flex flex-col relative p-4">
                    <div className="absolute top-4 left-4 z-10 bg-zinc-900/80 p-2 rounded-md flex gap-2 border border-zinc-800">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-300 hover:text-white"><PenTool className="w-4 h-4" /></Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-300 hover:text-white"><LayoutTemplate className="w-4 h-4" /></Button>
                    </div>

                    <div className="flex-1 rounded-lg border-2 border-dashed border-zinc-800 flex items-center justify-center text-zinc-600 bg-zinc-900/30">
                        {/* Placeholder for Whiteboard */}
                        <div className="text-center">
                            <PenTool className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>화이트보드 영역</p>
                            <p className="text-xs mt-2 opacity-50">실시간 판서 및 화면 공유가 이곳에 표시됩니다.</p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Video & Tools (Fixed Width) */}
                <div className="w-[400px] flex flex-col border-l border-zinc-800 bg-zinc-900">

                    {/* Top: Video Grid (Mock or Real) */}
                    <div className="h-[300px] bg-zinc-950 border-b border-zinc-800 relative">
                        {token ? (
                            <LiveKitRoom
                                video={true}
                                audio={true}
                                token={token}
                                serverUrl={import.meta.env.VITE_LIVEKIT_URL || "wss://mock.livekit.cloud"}
                                data-lk-theme="default"
                                style={{ height: '100%' }}
                            // On disconnected, allow UI to show offline state
                            >
                                {/* Custom Video Layout */}
                                <div className="grid grid-rows-2 h-full gap-1 p-1">
                                    <div className="bg-zinc-800 rounded-md relative flex items-center justify-center overflow-hidden">
                                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-xs rounded text-white">상담사 (나)</div>
                                        {/* <VideoTrack ... /> or Placeholder */}
                                        <div className="text-zinc-500 text-sm">내 카메라</div>
                                    </div>
                                    <div className="bg-zinc-800 rounded-md relative flex items-center justify-center overflow-hidden">
                                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-xs rounded text-white">
                                            {participants.length > 0 ? (participants.length > 1 ? `${participants.length}명 대기중` : participants[0].youthNickname) : "내담자"}
                                        </div>
                                        <div className="text-zinc-500 text-sm">상대방 카메라 대기중...</div>
                                    </div>
                                </div>

                                <RoomAudioRenderer />
                            </LiveKitRoom>
                        ) : (
                            <div className="h-full flex items-center justify-center text-zinc-500">
                                연결 준비중...
                            </div>
                        )}

                        {/* Manual Controls Overlay (Mock) */}
                        <div className="absolute bottom-2 w-full flex justify-center gap-2 pointer-events-auto">
                            <Button size="icon" variant="secondary" className="rounded-full bg-zinc-700 hover:bg-zinc-600"><Mic className="w-4 h-4" /></Button>
                            <Button size="icon" variant="secondary" className="rounded-full bg-zinc-700 hover:bg-zinc-600"><Video className="w-4 h-4" /></Button>
                        </div>
                    </div>

                    {/* Bottom: Tabs (Chat/Notes) */}
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <Tabs defaultValue="chat" className="flex-1 flex flex-col">
                            <div className="px-2 pt-2 bg-zinc-900">
                                <TabsList className="w-full bg-zinc-800">
                                    <TabsTrigger value="chat" className="flex-1">채팅</TabsTrigger>
                                    <TabsTrigger value="notes" className="flex-1">상담일지</TabsTrigger>
                                </TabsList>
                            </div>

                            <TabsContent value="chat" className="flex-1 p-0 m-0 overflow-hidden relative">
                                {/* LiveKit Chat or Custom Chat UI */}
                                <div className="h-full flex flex-col">
                                    <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                                        <div className="flex items-start gap-2">
                                            <div className="bg-zinc-800 p-2 rounded-lg rounded-tl-none text-sm max-w-[80%]">
                                                안녕하세요. 목소리 잘 들리시나요?
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2 flex-row-reverse">
                                            <div className="bg-blue-600 p-2 rounded-lg rounded-tr-none text-sm max-w-[80%]">
                                                네, 잘 들립니다!
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 border-t border-zinc-800">
                                        <div className="relative">
                                            <input
                                                type="text"
                                                className="w-full bg-zinc-800 border-none rounded-full px-4 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                                placeholder="메시지를 입력하세요..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="notes" className="flex-1 p-4 m-0 overflow-hidden flex flex-col gap-2">
                                <div className="flex justify-between items-center mb-1 pb-2 border-b border-zinc-800">
                                    <div className="flex item-center gap-2 min-w-[120px]">
                                        <Select value={selectedYouthId} onValueChange={setSelectedYouthId}>
                                            <SelectTrigger className="w-[140px] h-8 text-xs bg-zinc-800 border-zinc-700">
                                                <SelectValue placeholder="대상 선택" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-zinc-900 border-zinc-700">
                                                {participants.map(p => (
                                                    <SelectItem key={p.youthId} value={p.youthId.toString()} className="text-zinc-200">
                                                        {p.youthNickname}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button
                                        size="sm"
                                        onClick={handleSaveAllNotes}
                                        disabled={isSaving}
                                        className="h-8 bg-blue-600 hover:bg-blue-500 text-xs"
                                    >
                                        {isSaving ? '저장 중...' : '일괄 저장'}
                                    </Button>
                                </div>
                                <div className="flex-1 p-1">
                                    {selectedYouthId ? (
                                        <textarea
                                            className="w-full h-full bg-zinc-950 border border-zinc-800 rounded-md p-4 text-sm text-zinc-300 resize-none focus:outline-none focus:border-blue-500"
                                            placeholder={`${participants.find(p => p.youthId.toString() === selectedYouthId)?.youthNickname}님에 대한 상담 내용을 기록하세요...`}
                                            value={noteContents[Number(selectedYouthId)] || ""}
                                            onChange={(e) => handleNoteChange(Number(selectedYouthId), e.target.value)}
                                        ></textarea>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
                                            상담 대상을 선택해주세요.
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}
