import React from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for merging classes
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// 1. Fade In Wrapper
export const FadeIn = ({ children, delay = 0, className }: { children: React.ReactNode, delay?: number, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.4, delay, ease: "easeOut" }}
        className={className}
    >
        {children}
    </motion.div>
);

// 2. Scale In Wrapper (Pop effect)
export const ScaleIn = ({ children, delay = 0, className }: { children: React.ReactNode, delay?: number, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3, delay, type: "spring", stiffness: 200, damping: 20 }}
        className={className}
    >
        {children}
    </motion.div>
);

// 3. Hover Card Effect (3D Tilt-like lift)
export const HoverCard = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
    <motion.div
        whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5)" }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className={cn("cursor-pointer", className)}
        onClick={onClick}
    >
        {children}
    </motion.div>
);

// 4. Stagger Container for Lists
export const StaggerContainer = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        initial="hidden"
        animate="show"
        variants={{
            hidden: { opacity: 0 },
            show: {
                opacity: 1,
                transition: {
                    staggerChildren: 0.1
                }
            }
        }}
        className={className}
    >
        {children}
    </motion.div>
);

export const StaggerItem = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        variants={{
            hidden: { opacity: 0, y: 20 },
            show: { opacity: 1, y: 0 }
        }}
        className={className}
    >
        {children}
    </motion.div>
);

// 5. Glow Button
export const GlowButton = ({ children, onClick, active, variant = 'primary', className }: { children: React.ReactNode, onClick?: () => void, active?: boolean, variant?: 'primary' | 'danger' | 'success', className?: string }) => {
    const variants = {
        primary: "from-blue-500 to-purple-600 shadow-blue-500/20",
        danger: "from-red-500 to-pink-600 shadow-red-500/20",
        success: "from-emerald-400 to-cyan-500 shadow-emerald-500/20"
    };

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
                "relative overflow-hidden rounded-xl px-4 py-2 font-semibold text-white transition-all shadow-lg",
                active ? `bg-gradient-to-r ${variants[variant]}` : "bg-white/5 border border-white/10 hover:bg-white/10",
                className
            )}
            onClick={onClick}
        >
            {active && (
                <motion.div
                    layoutId={`glow-${variant}`}
                    className="absolute inset-0 bg-white/20 blur-md"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                />
            )}
            <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        </motion.button>
    );
};

// 6. Animated Background Particles
export const BackgroundParticles = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {[...Array(6)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute rounded-full mix-blend-multiply filter blur-3xl opacity-20"
                    style={{
                        background: i % 2 === 0 ? '#B4D4E1' : '#ffffff',
                        width: Math.random() * 500 + 300,
                        height: Math.random() * 500 + 300,
                    }}
                    animate={{
                        x: [Math.random() * 100, Math.random() * -100, Math.random() * 100],
                        y: [Math.random() * 100, Math.random() * -100, Math.random() * 100],
                        scale: [1, 1.3, 1],
                    }}
                    transition={{
                        duration: 15 + Math.random() * 15,
                        repeat: Infinity,
                        repeatType: "reverse",
                    }}
                    initial={{
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                    }}
                />
            ))}
        </div>
    );
};
