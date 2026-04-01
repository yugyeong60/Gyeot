import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';

interface ThreeFaceMaskProps {
    landmarksRef: React.MutableRefObject<any>;
    maskType: string;
}

export function ThreeFaceMask({ landmarksRef, maskType }: ThreeFaceMaskProps) {
    const groupRef = useRef<Group>(null);
    const { viewport } = useThree();

    useFrame(() => {
        if (!groupRef.current) return;
        const landmarks = landmarksRef.current;

        if (!landmarks || landmarks.length === 0) {
            groupRef.current.visible = false;
            return;
        }

        groupRef.current.visible = true;

        // Key Landmarks
        const nose = landmarks[1];      // Nose tip
        const leftEye = landmarks[33];  // Left eye inner
        const rightEye = landmarks[263]; // Right eye inner

        // 1. Position Mapping
        // MediaPipe (0,0 is top-left) -> Three.js (0,0 is center)
        const x = (nose.x - 0.5) * viewport.width;
        const y = -(nose.y - 0.5) * viewport.height;
        // Depth is tricky because MediaPipe Z is relative to head scale, not world space.
        // We generally keep Z fixed or use it for scaling.
        const z = 0;

        groupRef.current.position.set(x, y, z);

        // 2. Scale Calculation
        // Distance between eyes in normalized coords
        const dx = (rightEye.x - leftEye.x) * viewport.width;
        const dy = (rightEye.y - leftEye.y) * viewport.height;
        const eyeDist = Math.sqrt(dx * dx + dy * dy);

        // Base scale factor - heuristic
        const scale = eyeDist * 5 * (2 / 3);
        groupRef.current.scale.set(scale, scale, scale);

        // 3. Rotation Calculation
        // Roll: Tilt head left/right (Z-axis)
        const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

        // Yaw: Turn head left/right (Y-axis)
        // Compare nose X to midpoint of eyes X
        const eyeMidX = (leftEye.x + rightEye.x) / 2;
        // Exaggerate the difference for visual effect
        const yaw = (nose.x - eyeMidX) * 3.0 * (Math.PI / 2);

        // Pitch: Look up/down (X-axis)
        // Compare nose Y to midpoint of eyes Y (or chin interaction)
        const eyeMidY = (leftEye.y + rightEye.y) / 2;
        const pitch = (nose.y - eyeMidY) * 3.0 * (Math.PI / 2); // Heuristic

        groupRef.current.rotation.set(
            Number.isNaN(pitch) ? 0 : pitch + 0.2, // Tiny offset for better look
            Number.isNaN(yaw) ? 0 : -yaw,         // Flip yaw for mirror effect often needed
            Number.isNaN(roll) ? 0 : -roll
        );
    });

    // --- 3D Models (Programmatic) ---

    // Fox Mask
    if (maskType === 'fox') {
        return (
            <group ref={groupRef}>
                {/* Main Head Shape (Orange) */}
                <mesh position={[0, 0.1, -0.2]}>
                    <dodecahedronGeometry args={[0.6, 0]} />
                    <meshStandardMaterial color="#FF8800" />
                </mesh>

                {/* Snout/Nose Area (White) */}
                <mesh position={[0, -0.2, 0.3]} rotation={[0.4, 0, 0]}>
                    <coneGeometry args={[0.25, 0.5, 4]} />
                    <meshStandardMaterial color="#FFFFFF" />
                </mesh>

                {/* Nose Tip (Black) */}
                <mesh position={[0, -0.2, 0.6]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>

                {/* Ears */}
                {/* Left Ear */}
                <mesh position={[-0.4, 0.5, 0]} rotation={[0, 0, 0.5]}>
                    <coneGeometry args={[0.2, 0.6, 4]} />
                    <meshStandardMaterial color="#FF8800" />
                </mesh>
                {/* Right Ear */}
                <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -0.5]}>
                    <coneGeometry args={[0.2, 0.6, 4]} />
                    <meshStandardMaterial color="#FF8800" />
                </mesh>

                {/* Eyes (Black patches) */}
                <mesh position={[-0.2, 0.1, 0.35]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>
                <mesh position={[0.2, 0.1, 0.35]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>
            </group>
        );
    }

    // Cat Mask - More detail, rounder, whiskers
    if (maskType === 'cat') {
        return (
            <group ref={groupRef}>
                {/* Main Head Shape (Dark Gray) */}
                <mesh position={[0, 0.1, -0.2]}>
                    {/* More rounded head for cat */}
                    <sphereGeometry args={[0.55, 32, 32]} />
                    <meshStandardMaterial color="#4A4A4A" roughness={0.8} />
                </mesh>

                {/* Snout (Smaller/Flatter) */}
                <mesh position={[0, -0.15, 0.35]} rotation={[0.2, 0, 0]}>
                    <coneGeometry args={[0.15, 0.2, 32]} />
                    <meshStandardMaterial color="#FFFFFF" />
                </mesh>

                {/* Nose Tip (Pink) */}
                <mesh position={[0, -0.15, 0.46]}>
                    <sphereGeometry args={[0.05]} />
                    <meshStandardMaterial color="#FF99CC" />
                </mesh>

                {/* Ears (Pointy but wider base) */}
                {/* Left Ear */}
                <mesh position={[-0.35, 0.5, 0]} rotation={[0, 0, 0.4]}>
                    <coneGeometry args={[0.2, 0.4, 4]} />
                    <meshStandardMaterial color="#4A4A4A" />
                </mesh>
                {/* Inner Left Ear (Pink) */}
                <mesh position={[-0.35, 0.5, 0.05]} rotation={[0, 0, 0.4]}>
                    <coneGeometry args={[0.12, 0.3, 4]} />
                    <meshStandardMaterial color="#FF99CC" />
                </mesh>

                {/* Right Ear */}
                <mesh position={[0.35, 0.5, 0]} rotation={[0, 0, -0.4]}>
                    <coneGeometry args={[0.2, 0.4, 4]} />
                    <meshStandardMaterial color="#4A4A4A" />
                </mesh>
                {/* Inner Right Ear (Pink) */}
                <mesh position={[0.35, 0.5, 0.05]} rotation={[0, 0, -0.4]}>
                    <coneGeometry args={[0.12, 0.3, 4]} />
                    <meshStandardMaterial color="#FF99CC" />
                </mesh>

                {/* Whiskers (Cylinders) */}
                <mesh position={[-0.4, -0.1, 0.3]} rotation={[0, 0, 0.2]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.4]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
                <mesh position={[-0.4, -0.2, 0.3]} rotation={[0, 0, -0.1]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.4]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
                <mesh position={[0.4, -0.1, 0.3]} rotation={[0, 0, -0.2]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.4]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
                <mesh position={[0.4, -0.2, 0.3]} rotation={[0, 0, 0.1]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.4]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>

                {/* Eyes (Green/Yellow cat eyes) */}
                <mesh position={[-0.2, 0.1, 0.35]} scale={[1, 1.2, 0.5]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#DDFF00" />
                </mesh>
                <mesh position={[-0.2, 0.1, 0.39]} scale={[0.2, 1, 0.1]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>

                <mesh position={[0.2, 0.1, 0.35]} scale={[1, 1.2, 0.5]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#DDFF00" />
                </mesh>
                <mesh position={[0.2, 0.1, 0.39]} scale={[0.2, 1, 0.1]}>
                    <sphereGeometry args={[0.08]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>
            </group>
        );
    }

    // Default Robot/Box Mask for others
    return (
        <group ref={groupRef}>
            {/* Main Head - Sleek Rounded Box Look */}
            <mesh>
                <boxGeometry args={[0.7, 0.85, 0.75]} />
                <meshStandardMaterial color="#E0E7FF" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Visor - Glowing Neon Strip */}
            <mesh position={[0, 0.1, 0.38]}>
                <boxGeometry args={[0.55, 0.15, 0.1]} />
                <meshStandardMaterial color="#00F0FF" emissive="#00F0FF" emissiveIntensity={2} />
            </mesh>

            {/* Ear Pieces (Headphones style) */}
            <mesh position={[-0.4, 0, 0]} rotation={[0, 0, 1.57]}>
                <cylinderGeometry args={[0.15, 0.15, 0.1, 32]} />
                <meshStandardMaterial color="#374151" metalness={0.5} />
            </mesh>
            <mesh position={[0.4, 0, 0]} rotation={[0, 0, 1.57]}>
                <cylinderGeometry args={[0.15, 0.15, 0.1, 32]} />
                <meshStandardMaterial color="#374151" metalness={0.5} />
            </mesh>

            {/* Mouth Area - Speaker Grille */}
            <mesh position={[0, -0.25, 0.38]}>
                <boxGeometry args={[0.3, 0.1, 0.05]} />
                <meshStandardMaterial color="#374151" />
            </mesh>

            {/* Antenna - Sleek */}
            <mesh position={[0.25, 0.45, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.3]} />
                <meshStandardMaterial color="#9CA3AF" />
            </mesh>
            <mesh position={[0.25, 0.6, 0]}>
                <sphereGeometry args={[0.04]} />
                <meshStandardMaterial color="#F87171" emissive="#F87171" emissiveIntensity={2} />
            </mesh>
        </group>
    );
}
