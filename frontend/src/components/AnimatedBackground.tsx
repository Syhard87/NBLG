import { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function AnimatedBackground() {
    const particles = useMemo(() => Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        duration: Math.random() * 20 + 20,
        delay: Math.random() * -40,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.3 + 0.1
    })), []);

    return (
        <div className="fixed inset-0 z-[-1] bg-[#050505] overflow-hidden pointer-events-none">
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] mix-blend-screen">
                <img src="/nblg-logo.png" alt="Watermark" className="w-[120vw] max-w-none rotate-12 scale-150" />
            </div>
            {particles.map(p => (
                <motion.div
                    key={p.id}
                    className="absolute bottom-[-10%] rounded-full bg-red-600/30 blur-[1px]"
                    style={{ left: p.left, width: p.size, height: p.size, opacity: p.opacity }}
                    animate={{ y: ['0vh', '-120vh'] }}
                    transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
                />
            ))}
        </div>
    );
}