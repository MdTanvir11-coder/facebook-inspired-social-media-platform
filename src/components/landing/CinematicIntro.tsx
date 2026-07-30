"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function CinematicIntro({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 200),
      setTimeout(() => setStep(2), 1100),
      setTimeout(() => setStep(3), 2100),
      setTimeout(() => onDone(), 2900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <AnimatePresence>
      {step < 3 && (
        <motion.div
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          className="fixed inset-0 z-[999] flex items-center justify-center overflow-hidden bg-[#050814]"
        >
          <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-indigo-950 via-slate-950 to-sky-950 opacity-90" />
          <div className="absolute inset-0">
            {Array.from({ length: 30 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-sky-300/70"
                style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
                transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-5">
            <motion.div
              initial={{ scale: 0.2, opacity: 0, rotate: -25 }}
              animate={step >= 1 ? { scale: 1, opacity: 1, rotate: 0 } : {}}
              transition={{ type: "spring", stiffness: 120, damping: 12 }}
              className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-blue-500 via-indigo-500 to-sky-400 text-5xl font-black text-white shadow-[0_0_60px_rgba(79,130,255,0.55)]"
            >
              S
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={step >= 2 ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-r from-white via-sky-200 to-indigo-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl"
            >
              SocialVerse
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={step >= 2 ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-sm uppercase tracking-[0.35em] text-sky-300/80"
            >
              Connect · Share · Belong
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
