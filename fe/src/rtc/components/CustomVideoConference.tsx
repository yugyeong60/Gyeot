import { useEffect, useState } from 'react';
import { useRoomContext, useTracks } from '@livekit/components-react';
import { Track, RemoteParticipant } from 'livekit-client';
import VideoTrackWithFilter from './VideoTrackWithFilter';
import { type CardItem } from '../utils/api';
import './VideoRoom.modern.css';

interface CustomVideoConferenceProps {
    myMaskType: string;
    myEmotion: string | null;
    mySituation: string | null;
    // New prop for local nickname
    myNickname: string;
    emotionList: CardItem[];
    situationList: CardItem[];
}

const CustomVideoConference = ({
    myMaskType,
    myEmotion,
    mySituation,
    myNickname,
    emotionList,
    situationList,
}: CustomVideoConferenceProps) => {
    const room = useRoomContext();

    // useTracks hook handles subscribes/unsubscribes and local track publication automatically
    const tracks = useTracks([Track.Source.Camera], { onlySubscribed: false });

    // Remote users' custom states
    const [participantMasks, setParticipantMasks] = useState<{ [id: string]: string }>({});
    const [participantEmotions, setParticipantEmotions] = useState<{ [id: string]: string | null }>({});
    const [participantSituations, setParticipantSituations] = useState<{ [id: string]: string | null }>({});
    // New: Store remote nicknames
    const [participantNames, setParticipantNames] = useState<{ [id: string]: string }>({});

    useEffect(() => {
        // Data Channel Listener (Masks, Emotions, Situations, Names)
        const handleDataReceived = (payload: Uint8Array, participant?: RemoteParticipant) => {
            if (!participant) return;
            try {
                const strData = new TextDecoder().decode(payload);
                const data = JSON.parse(strData);

                if (data.type === 'mask-update') {
                    setParticipantMasks((prev) => ({
                        ...prev,
                        [participant.identity]: data.maskType,
                    }));
                } else if (data.type === 'emotion-update') {
                    setParticipantEmotions((prev) => ({
                        ...prev,
                        [participant.identity]: data.emotion,
                    }));
                } else if (data.type === 'situation-update') {
                    setParticipantSituations((prev) => ({
                        ...prev,
                        [participant.identity]: data.situation,
                    }));
                } else if (data.type === 'name-update') {
                    // Update remote participant's nickname
                    setParticipantNames((prev) => ({
                        ...prev,
                        [participant.identity]: data.name,
                    }));
                }
            } catch (error) {
                console.error('Failed to parse data message:', error);
            }
        };

        room.on('dataReceived', handleDataReceived);

        return () => {
            room.off('dataReceived', handleDataReceived);
        };
    }, [room]);

    // Helpers to get icons
    const getEmotionIcon = (emotionId: string | null) => {
        if (!emotionId) return null;
        const item = emotionList.find((e) => e.id === emotionId);
        return item ? item.icon : emotionId;
    };

    const getSituationIcon = (situationId: string | null) => {
        if (!situationId) return null;
        const item = situationList.find((s) => s.id === situationId);
        if (item?.icon?.startsWith('http')) return '🖼️';
        return item ? item.icon : situationId;
    };

    // Sort tracks: Local participant first
    const sortedTracks = [...tracks].sort((a, b) => {
        if (a.participant.isLocal) return -1;
        if (b.participant.isLocal) return 1;
        return 0;
    });

    return (
        <div className="custom-video-conference">
            {sortedTracks.map((trackRef) => {
                const participant = trackRef.participant;
                const isLocal = participant.isLocal;
                const identity = participant.identity;

                // Determine Display Name
                // 1. If Local: use prop `myNickname`
                // 2. If Remote: use `participantNames` (from data channel) -> `participant.name` -> `identity`
                let displayName = identity;
                if (isLocal) {
                    displayName = myNickname;
                } else {
                    displayName = participantNames[identity] || participant.name || identity;
                }

                // Determine effective metadata
                const maskType = isLocal ? myMaskType : (participantMasks[identity] || 'none');
                const emotion = isLocal ? myEmotion : (participantEmotions[identity] || null);
                const situation = isLocal ? mySituation : (participantSituations[identity] || null);

                return (
                    <div key={participant.sid} className={`video-wrapper ${isLocal ? 'local' : ''}`}>
                        <VideoTrackWithFilter
                            participant={participant}
                            publication={trackRef.publication}
                            maskType={maskType}
                            isLocal={isLocal}
                        />
                        <div className="name-tag">
                            {displayName} {isLocal && '(나)'}
                        </div>
                        {emotion && (
                            <div className="video-emotion-overlay" title={`감정: ${emotion}`}>
                                {getEmotionIcon(emotion)}
                            </div>
                        )}
                        {situation && (
                            <div className="video-situation-overlay" title={`상황: ${situation}`}>
                                {getSituationIcon(situation)}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default CustomVideoConference;
