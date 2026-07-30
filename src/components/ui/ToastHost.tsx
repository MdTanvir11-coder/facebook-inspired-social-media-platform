"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function ToastHost() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[200] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onAnimationComplete={() => {
              setTimeout(() => removeToast(t.id), 2600);
            }}
            className={`pointer-events-auto flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
              t.type === "success"
                ? "border-emerald-400/30 bg-emerald-500/90 text-white"
                : t.type === "error"
                  ? "border-rose-400/30 bg-rose-500/90 text-white"
                  : "border-slate-700/20 bg-slate-900/90 text-white"
            }`}
          >
            {t.type === "success" ? <CheckCircle2 size={18} /> : t.type === "error" ? <XCircle size={18} /> : <Info size={18} />}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
