"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Users, Video, ShoppingBag, PlaySquare, Bell } from "lucide-react";
import CinematicIntro from "./CinematicIntro";
import ParticleField from "./ParticleField";
import AuthPanel from "./AuthPanel";

const FEATURES = [
  { icon: Users, label: "Friends & Groups" },
  { icon: MessageCircle, label: "Real-time Messenger" },
  { icon: Video, label: "Watch & Live" },
  { icon: ShoppingBag, label: "Marketplace" },
  { icon: PlaySquare, label: "Reels & Shorts" },
  { icon: Bell, label: "Live Notifications" },
];

export default function LandingHero() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050814] text-white">
      <CinematicIntro onDone={() => setIntroDone(true)} />
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,130,255,0.18),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(14,165,233,0.18),transparent_45%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-12 px-6 py-16 lg:flex-row lg:items-center lg:justify-between">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={introDone ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="max-w-xl"
        >
          <span className="inline-block rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-sky-300">
            Now in public beta
          </span>
          <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl">
            Where the world
            <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent"> connects</span>
          </h1>
          <p className="mt-6 text-lg text-white/70">
            SocialVerse brings friends, groups, marketplace, live video and messaging together in one
            beautifully crafted platform. Share moments, grow communities, and stay close to who matters.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 16 }}
                animate={introDone ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.15 + i * 0.07 }}
                className="animate-float flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white/80"
                style={{ animationDelay: `${i * 0.4}s` }}
              >
                <f.icon size={18} className="text-sky-300" />
                {f.label}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={introDone ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <AuthPanel />
        </motion.div>
      </div>
    </div>
  );
}
