"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { ThumbsUp } from "lucide-react";

export const REACTIONS: { type: string; emoji: string; label: string; color: string }[] = [
  { type: "like", emoji: "👍", label: "Like", color: "#1877f2" },
  { type: "love", emoji: "❤️", label: "Love", color: "#f33e58" },
  { type: "care", emoji: "🥰", label: "Care", color: "#f7b125" },
  { type: "haha", emoji: "😆", label: "Haha", color: "#f7b125" },
  { type: "wow", emoji: "😮", label: "Wow", color: "#f7b125" },
  { type: "sad", emoji: "😢", label: "Sad", color: "#f7b125" },
  { type: "angry", emoji: "😡", label: "Angry", color: "#e9710f" },
];

export function reactionMeta(type: string | null) {
  return REACTIONS.find((r) => r.type === type) || null;
}

export default function ReactionPicker({
  myReaction,
  onPick,
}: {
  myReaction: string | null;
  onPick: (type: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = reactionMeta(myReaction);

  const openMenu = () => {
    if (timeout.current) clearTimeout(timeout.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    timeout.current = setTimeout(() => setOpen(false), 350);
  };

  return (
    <div className="relative" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.85 }}
            className="absolute bottom-full left-0 mb-2 flex items-center gap-1 rounded-full border bg-white px-2 py-1.5 shadow-xl dark:bg-slate-800"
            style={{ borderColor: "var(--border)" }}
          >
            {REACTIONS.map((r) => (
              <button
                key={r.type}
                onClick={() => {
                  onPick(r.type);
                  setOpen(false);
                }}
                title={r.label}
                className="reaction-pop text-2xl"
              >
                {r.emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => onPick(myReaction ? myReaction : "like")}
        className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-black/5 dark:hover:bg-white/5"
        style={{ color: active ? active.color : "var(--text-muted)" }}
      >
        {active ? <span className="text-base leading-none">{active.emoji}</span> : <ThumbsUp size={18} />}
        {active ? active.label : "Like"}
      </button>
    </div>
  );
}
