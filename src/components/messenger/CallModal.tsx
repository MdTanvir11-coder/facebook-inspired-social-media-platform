"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export default function CallModal() {
  const callState = useAppStore((s) => s.callState);
  const endCall = useAppStore((s) => s.endCall);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!callState?.open) {
      setSeconds(0);
      return;
    }
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [callState?.open]);

  const formatted = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <AnimatePresence>
      {callState?.open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            className="relative flex h-[560px] w-[380px] flex-col items-center justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 p-8 text-white shadow-2xl"
          >
            <div className="absolute inset-0 -z-10 animate-pulse-slow bg-[radial-gradient(circle_at_50%_20%,rgba(99,102,241,0.35),transparent_60%)]" />
            <div className="flex flex-col items-center gap-3 pt-6">
              <span className="text-sm text-white/60">{callState.kind === "video" ? "Video calling…" : "Calling…"}</span>
              <div className="grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-sky-400 text-4xl font-bold shadow-lg ring-4 ring-white/10">
                {callState.withName.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-xl font-semibold">{callState.withName}</h3>
              <p className="text-sm text-white/50">{formatted}</p>
            </div>

            {callState.kind === "video" && !videoOff ? (
              <div className="flex h-40 w-full items-center justify-center rounded-2xl bg-white/5 text-sm text-white/40">
                Your camera preview
              </div>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-4 pb-4">
              <button
                onClick={() => setMuted((m) => !m)}
                className={`grid h-14 w-14 place-items-center rounded-full transition ${muted ? "bg-white text-slate-900" : "bg-white/10 text-white hover:bg-white/20"}`}
              >
                {muted ? <MicOff size={20} /> : <Mic size={20} />}
              </button>
              {callState.kind === "video" && (
                <button
                  onClick={() => setVideoOff((v) => !v)}
                  className={`grid h-14 w-14 place-items-center rounded-full transition ${videoOff ? "bg-white text-slate-900" : "bg-white/10 text-white hover:bg-white/20"}`}
                >
                  {videoOff ? <VideoOff size={20} /> : <Video size={20} />}
                </button>
              )}
              <button
                onClick={endCall}
                className="grid h-14 w-14 place-items-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-600"
              >
                <PhoneOff size={20} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
