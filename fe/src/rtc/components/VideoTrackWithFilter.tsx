import { useRef, useEffect, useState } from 'react';
import { type Results } from '@mediapipe/face_mesh';
import { TrackPublication } from 'livekit-client';
import { SharedFaceMeshManager } from '../utils/SharedFaceMeshManager';
import { Canvas } from '@react-three/fiber';
import { ThreeFaceMask } from './ThreeFaceMask';

interface VideoTrackWithFilterProps {
    participant: any;
    publication: TrackPublication | null | undefined;
    maskType: string;
    isLocal: boolean;
}

function VideoTrackWithFilter({ participant, publication, maskType, isLocal }: VideoTrackWithFilterProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const landmarksRef = useRef<any>(null); // Store latest landmarks here
    const [isProcessing, setIsProcessing] = useState(false);

    // 1. Handle Video Track Attachment
    useEffect(() => {
        if (!publication || !publication.track) return;
        const track = publication.track;

        if (videoRef.current) {
            track.attach(videoRef.current);
        }

        return () => {
            if (videoRef.current) {
                track.detach(videoRef.current);
            }
        };
    }, [publication, publication?.track]);

    // 2. Register with SharedFaceMeshManager
    useEffect(() => {
        const videoEl = videoRef.current;
        const participantId = participant.identity;

        if (!videoEl || maskType === 'none' || !maskType || !publication || !publication.track) {
            SharedFaceMeshManager.getInstance().unregister(participantId);
            setIsProcessing(false);
            landmarksRef.current = null;
            return;
        }

        setIsProcessing(true);

        // This callback runs whenever FaceMesh has new results
        const handleResults = (results: Results) => {
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                landmarksRef.current = results.multiFaceLandmarks[0];
            } else {
                landmarksRef.current = null;
            }
        };

        // Register to the shared manager
        SharedFaceMeshManager.getInstance().register(participantId, videoEl, handleResults);

        return () => {
            SharedFaceMeshManager.getInstance().unregister(participantId);
        };
    }, [maskType, publication, publication?.track, participant.identity]);

    const hasVideo = publication && publication.track && !publication.isMuted;

    return (
        <div className="video-container" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#000' }}>
            {!hasVideo && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#555' }}>
                    <span style={{ fontSize: '40px' }}>📷</span>
                </div>
            )}

            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={isLocal}
                style={{
                    // Always show video, letting browser handle smooth playback
                    display: hasVideo ? 'block' : 'none',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: isLocal ? 'scaleX(-1)' : 'none'
                }}
            />

            {/* 3D Canvas Layer */}
            {maskType !== 'none' && maskType && hasVideo && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 10,
                    transform: isLocal ? 'scaleX(-1)' : 'none' // Mirror 3D scene if local
                }}>
                    <Canvas
                        camera={{ position: [0, 0, 10], fov: 50 }} // Simple camera setup
                        // Transparent background by default
                        gl={{ alpha: true, antialias: true }}
                    >
                        {/* Lighting */}
                        <ambientLight intensity={0.7} />
                        <pointLight position={[10, 10, 10]} intensity={1} />
                        <pointLight position={[-10, -10, -10]} intensity={0.5} />

                        {/* The Mask Component */}
                        <ThreeFaceMask landmarksRef={landmarksRef} maskType={maskType} />
                    </Canvas>
                </div>
            )}

            {!isProcessing && maskType !== 'none' && maskType && hasVideo && (
                <div style={{ position: 'absolute', top: 0, left: 0, color: 'white', background: 'rgba(0,0,0,0.5)', padding: '5px' }}>Loading Mask (3D)...</div>
            )}
        </div>
    );
}

export default VideoTrackWithFilter;
