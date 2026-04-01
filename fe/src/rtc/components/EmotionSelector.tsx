import React, { useState, useRef, useEffect } from 'react';
import { type CardItem } from '../utils/api';
import { motion } from 'framer-motion';
import './VideoRoom.modern.css';

interface EmotionSelectorProps {
    emotions: CardItem[];
    currentEmotion: string | null;
    onSelect: (emotionId: string | null) => void;
}

const EmotionSelector: React.FC<EmotionSelectorProps> = ({ emotions, currentEmotion, onSelect }) => {
    // --- Carousel Layout ---
    const [currentIndex, setCurrentIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const [visibleCount, setVisibleCount] = useState(3);
    const ITEM_WIDTH = 70; // Width of each item
    const ITEM_GAP = 10;   // Gap between items

    // Calculate how many items fit
    useEffect(() => {
        if (containerRef.current) {
            const width = containerRef.current.offsetWidth;
            // Calculate visible count based on container width
            // We want to scroll by 1 or more items.
            // Let's estimate: (width) / (itemWidth + gap)
            const count = Math.floor(width / (ITEM_WIDTH + ITEM_GAP));
            setVisibleCount(count > 0 ? count : 1);
        }
    }, []);

    const handleNext = () => {
        // Prevent scrolling past the end
        if (currentIndex < emotions.length - visibleCount) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    return (
        <div className="carousel-wrapper" style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '8px' }}>
            {/* Left Button */}
            <button
                className="carousel-btn prev-sm"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: '1px solid var(--glass-border)',
                    background: 'rgba(255,255,255,0.05)',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: currentIndex === 0 ? 'default' : 'pointer',
                    opacity: currentIndex === 0 ? 0.3 : 1
                }}
            >
                ◀
            </button>

            {/* Track Container */}
            <div
                className="carousel-track-container"
                ref={containerRef}
                style={{ flex: 1, overflow: 'hidden', position: 'relative', height: '80px' }}
            >
                <motion.div
                    className="carousel-track"
                    animate={{ x: -currentIndex * (ITEM_WIDTH + ITEM_GAP) }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    style={{
                        display: 'flex',
                        gap: `${ITEM_GAP}px`,
                        position: 'absolute',
                        left: 0,
                        paddingLeft: '4px' // Little padding for shadow
                    }}
                >
                    {emotions.map((emo) => {
                        const isActive = currentEmotion === emo.id;
                        return (
                            <motion.button
                                key={emo.id}
                                onClick={() => onSelect(isActive ? null : emo.id)}
                                className={`selector-card ${isActive ? 'active' : ''}`}
                                layout
                                style={{
                                    width: `${ITEM_WIDTH}px`,
                                    height: '70px',
                                    flexShrink: 0,
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="emoji-icon">{emo.icon}</span>
                                <span className="card-label">
                                    {emo.label}
                                </span>
                            </motion.button>
                        );
                    })}
                </motion.div>
            </div>

            {/* Right Button */}
            <button
                className="carousel-btn next-sm"
                onClick={handleNext}
                disabled={currentIndex >= emotions.length - visibleCount}
                style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: '1px solid var(--glass-border)',
                    background: 'rgba(255,255,255,0.05)',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: currentIndex >= emotions.length - visibleCount ? 'default' : 'pointer',
                    opacity: currentIndex >= emotions.length - visibleCount ? 0.3 : 1
                }}
            >
                ▶
            </button>
        </div>
    );
};

export default EmotionSelector;
