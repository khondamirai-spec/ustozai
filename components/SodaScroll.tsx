'use client';

import { useEffect, useRef, useState } from 'react';
import { useScroll, useTransform, motion, useMotionValueEvent } from 'framer-motion';
import LoadingScreen from './LoadingScreen';

const FRAME_COUNT = 273;
const IMAGES_PATH = '/sequence/ezgif-frame-';

export default function SodaScroll() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [percentLoaded, setPercentLoaded] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    // Scroll progress for the entire container
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    // Map scroll progress to frame index
    const frameIndex = useTransform(scrollYProgress, [0, 1], [1, FRAME_COUNT]);

    useEffect(() => {
        let loadedCount = 0;
        const loadedImages: HTMLImageElement[] = [];

        const loadImages = async () => {
            // Create array of promises for image loading
            const promises = Array.from({ length: FRAME_COUNT }, (_, i) => {
                return new Promise<void>((resolve, reject) => {
                    const img = new Image();
                    // Pad number with zeros: 1 -> 001, 10 -> 010, 100 -> 100
                    const frameNum = (i + 1).toString().padStart(3, '0');
                    img.src = `${IMAGES_PATH}${frameNum}.jpg`;

                    img.onload = () => {
                        loadedImages[i] = img;
                        loadedCount++;
                        setPercentLoaded((loadedCount / FRAME_COUNT) * 100);
                        resolve();
                    };

                    img.onerror = (e) => {
                        console.error(`Failed to load frame ${frameNum}`, e);
                        // Resolve anyway to continue loading other images
                        // You might want to use a placeholder or previous frame in production
                        resolve();
                    };
                });
            });

            await Promise.all(promises);
            setImages(loadedImages);
            setIsLoading(false);
        };

        loadImages();
    }, []);

    // Update canvas on scroll
    useMotionValueEvent(frameIndex, "change", (latest) => {
        const canvas = canvasRef.current;
        if (!canvas || images.length === 0) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Ensure index is within bounds and an integer
        const index = Math.min(Math.max(Math.floor(latest) - 1, 0), images.length - 1);
        const img = images[index];

        if (img) {
            // Calculate scaling to cover the canvas while maintaining aspect ratio
            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            // Center vertically if needed, or stick to top/bottom depending on design.
            // Usually centered is good.
            const y = (canvas.height / 2) - (img.height / 2) * scale;

            // Clear and draw
            // ctx.clearRect(0, 0, canvas.width, canvas.height); // Not strictly necessary if drawing full cover
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        }
    });

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
                // Redraw current frame immediately after resize to avoid flicker/blank
                // This requires storing current frame index, or just letting the scroll event handle it naturally,
                // but a force update might be smoother. For now, rely on next scroll/render tick.
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <>
            {isLoading && <LoadingScreen progress={percentLoaded} />}

            {/* Scroll Container - height determines scroll length */}
            <div ref={containerRef} className="relative h-[600vh] bg-black">

                {/* Sticky Canvas */}
                <div className="sticky top-0 h-screen w-full overflow-hidden">
                    <canvas
                        ref={canvasRef}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Overlay Text Sections */}
                {/* These are absolutely positioned or just placed within the flow relative to the scroll height */}
                <div className="absolute top-0 w-full h-full pointer-events-none">

                    {/* Intro Section - visible at start */}
                    <motion.div
                        className="h-screen flex items-center justify-center text-white"
                        style={{ opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]) }}
                    >

                    </motion.div>

                    {/* Flavor 1 */}
                    <motion.div
                        className="absolute top-[100vh] w-full h-screen flex items-center justify-center"
                        style={{ opacity: useTransform(scrollYProgress, [0.15, 0.2, 0.3], [0, 1, 0]) }}
                    >
                        {/* Content will go here */}
                    </motion.div>

                    {/* Flavor 2 */}
                    <motion.div
                        className="absolute top-[200vh] w-full h-screen flex items-center justify-center"
                        style={{ opacity: useTransform(scrollYProgress, [0.35, 0.4, 0.5], [0, 1, 0]) }}
                    >
                        {/* Content will go here */}
                    </motion.div>

                    {/* Flavor 3 */}
                    <motion.div
                        className="absolute top-[300vh] w-full h-screen flex items-center justify-center"
                        style={{ opacity: useTransform(scrollYProgress, [0.55, 0.6, 0.7], [0, 1, 0]) }}
                    >
                        {/* Content will go here */}
                    </motion.div>

                    {/* Flavor 4 */}
                    <motion.div
                        className="absolute top-[400vh] w-full h-screen flex items-center justify-center"
                        style={{ opacity: useTransform(scrollYProgress, [0.75, 0.8, 0.9], [0, 1, 0]) }}
                    >
                        {/* Content will go here */}
                    </motion.div>

                    {/* Outro */}
                    <motion.div
                        className="absolute top-[500vh] w-full h-screen flex items-center justify-center"
                        style={{ opacity: useTransform(scrollYProgress, [0.9, 1], [0, 1]) }}
                    >
                        <h1 className="text-8xl font-black text-white tracking-tighter drop-shadow-2xl">
                            TASTE THE<br />FUTURE
                        </h1>
                    </motion.div>

                </div>
            </div>
        </>
    );
}
