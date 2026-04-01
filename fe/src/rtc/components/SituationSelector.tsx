import React, { useState, useRef, useEffect } from 'react';
import { type CardItem } from '../utils/api';
import { motion } from 'framer-motion';
import './VideoRoom.modern.css';

interface SituationSelectorProps {
    situations: CardItem[];
    currentSituation: string | null;
    onSelect: (situationId: string | null) => void;
    layout?: 'grid' | 'row';
}

const SituationSelector: React.FC<SituationSelectorProps> = ({
    situations,
    currentSituation,
    onSelect,
    layout = 'grid'
}) => {

    // --- Grid Layout (Sidebar) ---
    if (layout === 'grid') {
        const gridStyle: React.CSSProperties = {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
            gap: '12px',
            width: '100%',
        };

        return (
            <div style={gridStyle}>
                {situations.map((sit) => {
                    const isUrl = sit.icon.startsWith('http');
                    const isActive = currentSituation === sit.id;
                    return (
                        <button
                            key={sit.id}
                            className={`selector-item ${isActive ? 'active' : ''}`}
                            onClick={() => onSelect(isActive ? null : sit.id)}
                            title={sit.label}
                            style={{
                                aspectRatio: '1',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isActive ? 'var(--accent-gradient)' : 'rgba(255, 255, 255, 0.4)',
                                border: isActive ? '2px solid var(--accent-blue)' : '1px solid var(--glass-border)',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                padding: '4px',
                                transition: 'all 0.2s',
                                overflow: 'hidden',
                            }}
                        >
                            {isUrl ? (
                                <img src={sit.icon} alt={sit.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                            ) : (
                                <span style={{ fontSize: '2rem' }}>{sit.icon}</span>
                            )}
                        </button>
                    );
                })}
            </div>
        );
    }

    // --- Carousel Layout (Top Bar) ---
    // State for carousel pagination
    const [currentIndex, setCurrentIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const [visibleCount, setVisibleCount] = useState(6);

    // Calculate how many items fit
    useEffect(() => {
        if (containerRef.current) {
            const width = containerRef.current.offsetWidth;
            const itemWidth = 132; // 120px width + 12px gap
            setVisibleCount(Math.floor(width / itemWidth));
        }
    }, []);

    const handleNext = () => {
        if (currentIndex + visibleCount < situations.length) {
            setCurrentIndex(prev => Math.min(prev + 1, situations.length - visibleCount));
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => Math.max(prev - 1, 0));
        }
    };

    // Calculate Visible Items
    // We render a window of items based on currentIndex
    // But for smooth animation, we might want to just translate the whole list.
    // Let's use translation for smoother effect.

    return (
        <div className="carousel-wrapper" style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '10px' }}>
            {/* Left Button */}
            <button
                className="carousel-btn prev"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                style={{ opacity: currentIndex === 0 ? 0.3 : 1 }}
            >
                ◀
            </button>

            {/* Track Container */}
            <div
                className="carousel-track-container"
                ref={containerRef}
                style={{ flex: 1, overflow: 'hidden', position: 'relative', height: '160px' }}
            >
                <motion.div
                    className="carousel-track"
                    animate={{ x: -currentIndex * 132 }} // 120px width + 12px gap
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    style={{ display: 'flex', gap: '12px', position: 'absolute', left: 0 }}
                >
                    {situations.map((sit) => {
                        const isUrl = sit.icon.startsWith('http');
                        const isActive = currentSituation === sit.id;
                        return (
                            <motion.button
                                key={sit.id}
                                layout
                                onClick={() => onSelect(isActive ? null : sit.id)}
                                className={`selector-card ${isActive ? 'active' : ''}`}
                                style={{
                                    width: '120px',
                                    height: '150px',
                                    flexShrink: 0,
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isUrl ? (
                                    <img src={sit.icon} alt={sit.label} />
                                ) : (
                                    <span style={{ fontSize: '2.5rem' }}>{sit.icon}</span>
                                )}
                                {isActive && (
                                    <motion.div
                                        layoutId="active-indicator"
                                        className="absolute inset-0 bg-blue-500/10 pointer-events-none"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    />
                                )}
                            </motion.button>
                        );
                    })}
                </motion.div>
            </div>

            {/* Right Button */}
            <button
                className="carousel-btn next"
                onClick={handleNext}
                disabled={currentIndex + visibleCount >= situations.length}
                style={{ opacity: currentIndex >= situations.length - visibleCount ? 0.3 : 1 }}
            >
                ▶
            </button>
        </div>
    );
};

export default SituationSelector;
