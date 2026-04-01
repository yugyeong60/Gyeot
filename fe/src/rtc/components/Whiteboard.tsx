import React, { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { useDataChannel } from '@livekit/components-react';

interface Point {
    x: number;
    y: number;
}



interface NormalizedStroke {
    start: Point;
    end: Point;
    color: string;
    width: number;
}

export interface WhiteboardProps {
    color: string;
    brushSize: number;
}

export interface WhiteboardHandle {
    clearBoard: () => void;
}

const Whiteboard = forwardRef<WhiteboardHandle, WhiteboardProps>(({ color, brushSize }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [lastPos, setLastPos] = useState<Point | null>(null);

    // Batching Buffer
    const pendingStrokes = useRef<NormalizedStroke[]>([]);

    // Data Channel for Whiteboard
    const { send, message } = useDataChannel('whiteboard');

    // Expose clearBoard method
    useImperativeHandle(ref, () => ({
        clearBoard: () => {
            const ctx = canvasRef.current?.getContext('2d');
            if (ctx && canvasRef.current) {
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                // Broadcast Clear
                if (send) {
                    const payload = JSON.stringify({ type: 'clear' });
                    try {
                        send(new TextEncoder().encode(payload), { reliable: true });
                    } catch (e) {
                        console.error(e);
                    }
                }
            }
        }
    }));

    // --- Canvas Setup & Resizing ---
    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current && canvasRef.current) {
                // Ideally preserve content, but for now simple resize
                const parent = containerRef.current.parentElement;
                if (parent) {
                    canvasRef.current.width = parent.clientWidth;
                    canvasRef.current.height = parent.clientHeight;
                }
            }
        };

        window.addEventListener('resize', handleResize);
        // Delay initial resize slightly to ensure layout is settled
        setTimeout(handleResize, 100);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // --- Drawing Logic ---
    const getPos = (e: React.MouseEvent | React.TouchEvent): Point | null => {
        if (!canvasRef.current) return null;
        const rect = canvasRef.current.getBoundingClientRect();
        let clientX, clientY;

        if ('touches' in e) {
            if (e.touches.length === 0) return null;
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const drawLine = (start: Point, end: Point, strokeColor: string, strokeWidth: number) => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
    };

    // Smooth drawing using quadratic curves
    const drawSmoothPath = (points: Point[], strokeColor: string, strokeWidth: number) => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx || points.length < 2) return;

        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.moveTo(points[0].x, points[0].y);

        // Interpolate using quadratic curves
        for (let i = 1; i < points.length - 1; i++) {
            const xc = (points[i].x + points[i + 1].x) / 2;
            const yc = (points[i].y + points[i + 1].y) / 2;
            ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
        }

        // Link to the last point
        const last = points[points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        const pos = getPos(e);
        if (pos) {
            setIsDrawing(true);
            setLastPos(pos);
        }
    };

    // --- Batch Flush Logic ---
    const flushBuffer = () => {
        if (pendingStrokes.current.length > 0 && send) {
            const batch = [...pendingStrokes.current];
            pendingStrokes.current = []; // Clear buffer

            const payload = JSON.stringify({
                type: 'draw_batch',
                batch: batch
            });

            try {
                send(new TextEncoder().encode(payload), { reliable: false });
            } catch (e) {
                console.error("Failed to send batch", e);
            }
        }
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing || !lastPos) return;
        const currentPos = getPos(e);
        if (!currentPos) return;

        // Draw locally (keep immediate feedback for self)
        drawLine(lastPos, currentPos, color, brushSize);

        // Add to batch buffer instead of sending immediately
        if (canvasRef.current) {
            // Coordinate Compression: Round to 4 decimal places
            const toFixed4 = (num: number) => Math.round(num * 10000) / 10000;

            const normStroke: NormalizedStroke = {
                start: {
                    x: toFixed4(lastPos.x / canvasRef.current.width),
                    y: toFixed4(lastPos.y / canvasRef.current.height)
                },
                end: {
                    x: toFixed4(currentPos.x / canvasRef.current.width),
                    y: toFixed4(currentPos.y / canvasRef.current.height)
                },
                color,
                width: brushSize
            };
            pendingStrokes.current.push(normStroke);
        }

        setLastPos(currentPos);
    };

    useEffect(() => {
        const interval = setInterval(() => {
            flushBuffer();
        }, 20); // Flush every 20ms (50fps update rate -> smoother than 20fps)

        return () => clearInterval(interval);
    }, [send]);

    const stopDrawing = () => {
        setIsDrawing(false);
        setLastPos(null);
        // 3. Last Shot Check: Flush immediately on mouse up
        flushBuffer();
    };


    // Receive Logic
    useEffect(() => {
        if (message && canvasRef.current) {
            try {
                const str = new TextDecoder().decode(message.payload);
                const json = JSON.parse(str);

                if (json.type === 'draw' && json.normData) {
                    // Handle legacy single messages (optional, for backward compatibility)
                    const { start, end, color: remoteColor, width: remoteWidth } = json.normData;
                    const w = canvasRef.current.width;
                    const h = canvasRef.current.height;

                    drawLine(
                        { x: start.x * w, y: start.y * h },
                        { x: end.x * w, y: end.y * h },
                        remoteColor,
                        remoteWidth
                    );
                } else if (json.type === 'draw_batch' && Array.isArray(json.batch)) {
                    // Handle batched messages with Interpolation
                    const w = canvasRef.current.width;
                    const h = canvasRef.current.height;

                    // Group connected strokes into paths for smoothing
                    // A batch might contain disjoint strokes if user clicked multiple times quickly
                    // But typically it's one continuous stroke in 20ms.
                    // We'll iterate and checking continuity.

                    let currentPoints: Point[] = [];
                    let currentColor = '';
                    let currentWidth = 0;

                    json.batch.forEach((stroke: NormalizedStroke, index: number) => {
                        const start = { x: stroke.start.x * w, y: stroke.start.y * h };
                        const end = { x: stroke.end.x * w, y: stroke.end.y * h };

                        // Start a new path if:
                        // 1. It's the first stroke
                        // 2. Color/width changed
                        // 3. Not continuous (start != previous end)

                        const isContinuous = index > 0 &&
                            Math.abs(start.x - (json.batch[index - 1].end.x * w)) < 1 &&
                            Math.abs(start.y - (json.batch[index - 1].end.y * w)) < 1;

                        if (currentPoints.length === 0) {
                            currentPoints = [start, end];
                            currentColor = stroke.color;
                            currentWidth = stroke.width;
                        } else if (stroke.color !== currentColor || stroke.width !== currentWidth || !isContinuous) {
                            // Flush previous path
                            drawSmoothPath(currentPoints, currentColor, currentWidth);
                            // Start new
                            currentPoints = [start, end];
                            currentColor = stroke.color;
                            currentWidth = stroke.width;
                        } else {
                            // Continue path
                            currentPoints.push(end);
                        }
                    });

                    // Flush remaining
                    if (currentPoints.length > 0) {
                        drawSmoothPath(currentPoints, currentColor, currentWidth);
                    }

                } else if (json.type === 'clear') {
                    const ctx = canvasRef.current.getContext('2d');
                    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
            } catch (e) {
                console.error("Failed to parse draw message", e);
            }
        }
    }, [message]);

    return (
        <div ref={containerRef} className="whiteboard-container" style={{ width: '100%', height: '100%', position: 'relative', background: 'white' }}>
            <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                style={{ touchAction: 'none', cursor: 'crosshair', display: 'block', width: '100%', height: '100%' }}
            />
        </div>
    );
});

export default Whiteboard;
