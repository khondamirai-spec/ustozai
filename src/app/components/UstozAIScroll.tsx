"use client";

import { useEffect, useRef, useState, useMemo } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import ChatInterface from './ChatInterface';

// Total frames in the sequence
const FRAME_COUNT = 273;

export default function UstozAIScroll() {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);

    // Scroll progress for the whole container
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Map scroll to frame index
    // We want to finish the sequence slightly before the absolute bottom so the chat can come in
    const frameIndex = useTransform(scrollYProgress, [0, 0.85], [0, FRAME_COUNT - 1]);

    // Opacity for the chat section
    const chatOpacity = useTransform(scrollYProgress, [0.85, 0.95], [0, 1]);
    const chatPointerEvents = useTransform(scrollYProgress, (v) => v > 0.9 ? 'auto' : 'none');

    // Canvas opacity (fade out at end)
    const canvasOpacity = useTransform(scrollYProgress, [0.85, 0.95], [1, 0]);

    // Preload images
    useEffect(() => {
        let loadedCount = 0;
        const loadedImages: HTMLImageElement[] = [];

        // We'll create placeholders until real loading logic is proven or if we assume local files exist
        // The prompt says files are in /sequence/ezgif-frame-XXX.jpg

        const loadSequence = async () => {
            const imagePromises = [];

            for (let i = 1; i <= FRAME_COUNT; i++) {
                const img = new Image();
                // Pad with zeros: 001, 002, ... 273
                const paddedIndex = i.toString().padStart(3, '0');
                img.src = `/sequence/ezgif-frame-${paddedIndex}.jpg`;

                const promise = new Promise<void>((resolve) => {
                    img.onload = () => {
                        loadedCount++;
                        setLoadingProgress(Math.round((loadedCount / FRAME_COUNT) * 100));
                        resolve();
                    };
                    img.onerror = () => {
                        console.error(`Failed to load frame ${i}`);
                        // Resolve anyway to continue
                        resolve();
                    };
                });

                loadedImages[i - 1] = img;
                imagePromises.push(promise);
            }

            await Promise.all(imagePromises);
            setImages(loadedImages);
            setIsLoading(false);
        };

        loadSequence();
    }, []);

    // Render loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // High DPI scaling
        const updateCanvasSize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.scale(dpr, dpr);
            canvas.style.width = window.innerWidth + 'px';
            canvas.style.height = window.innerHeight + 'px';
        };

        updateCanvasSize();
        window.addEventListener('resize', updateCanvasSize);

        const render = () => {
            // Get current frame index from scroll
            const currentFrame = Math.floor(frameIndex.get());
            const safeFrame = Math.min(Math.max(currentFrame, 0), FRAME_COUNT - 1);

            const img = images[safeFrame];

            if (img && img.complete && img.naturalHeight !== 0) {
                // Clear canvas
                ctx.clearRect(0, 0, canvas.width, canvas.height); // Note: using raw width/height for clear

                // Calculate "cover" or "contain" logic
                // We want CONTAIN as per instructions
                const canvasWidth = window.innerWidth;
                const canvasHeight = window.innerHeight;
                const imgRatio = img.width / img.height;
                const canvasRatio = canvasWidth / canvasHeight;

                let drawWidth, drawHeight, offsetX, offsetY;

                // cover
                if (canvasRatio > imgRatio) {
                    drawWidth = canvasWidth;
                    drawHeight = img.height * (canvasWidth / img.width);
                    offsetX = 0;
                    offsetY = (canvasHeight - drawHeight) / 2;
                } else {
                    drawHeight = canvasHeight;
                    drawWidth = img.width * (canvasHeight / img.height);
                    offsetX = (canvasWidth - drawWidth) / 2;
                    offsetY = 0;
                }

                ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
            }

            requestAnimationFrame(render);
        };

        const animId = requestAnimationFrame(render);
        return () => {
            window.removeEventListener('resize', updateCanvasSize);
            cancelAnimationFrame(animId);
        };
    }, [images, frameIndex]);


    if (isLoading) {
        return (
            <div className="fixed inset-0 bg-[#0f172a] z-50 flex flex-col items-center justify-center text-white">
                <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden mb-4">
                    <motion.div
                        className="h-full bg-blue-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${loadingProgress}%` }}
                    />
                </div>
                <p className="font-mono text-blue-300">INITIALIZING USTOZ AI... {loadingProgress}%</p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="relative h-[600vh] bg-[#0f172a]">
            {/* Sticky Canvas Container */}
            <div className="sticky top-0 h-screen w-full overflow-hidden">
                <motion.canvas
                    ref={canvasRef}
                    className="w-full h-full object-cover"
                    style={{ opacity: canvasOpacity }}
                />

                {/* Stage 4: Chat Interface (Final) */}
                <motion.div
                    style={{ opacity: chatOpacity, pointerEvents: chatPointerEvents }}
                    className="absolute inset-0 flex items-center justify-center z-20 p-4"
                >
                    <ChatInterface />
                </motion.div>
            </div>

            <div className="absolute top-0 w-full h-full pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#0f172a_120%)] mix-blend-multiply opacity-50"></div>
        </div>
    );
}
