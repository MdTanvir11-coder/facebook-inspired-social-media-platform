"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Image as ImageIcon, ListChecks, Smile } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useAppStore } from "@/lib/store";
import CreatePostModal from "./CreatePostModal";

export default function CreatePostBox() {
  const currentUser = useAppStore((s) => s.currentUser);
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-4 rounded-2xl border p-4 shadow-sm card-surface">
      <div className="flex items-center gap-3">
        <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={40} />
        <button
          onClick={() => setOpen(true)}
          className="flex-1 rounded-full px-4 py-2.5 text-left text-muted transition hover:brightness-95"
          style={{ background: "var(--bg)" }}
        >
          What&apos;s on your mind, {currentUser?.name?.split(" ")[0]}?
        </button>
      </div>
      <div className="mt-3 flex items-center justify-around border-t pt-2 text-sm" style={{ borderColor: "var(--border)" }}>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-muted hover:bg-black/5 dark:hover:bg-white/5">
          <ImageIcon size={20} className="text-emerald-500" /> Photo/Video
        </button>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-muted hover:bg-black/5 dark:hover:bg-white/5">
          <Smile size={20} className="text-amber-500" /> Feeling
        </button>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-muted hover:bg-black/5 dark:hover:bg-white/5">
          <ListChecks size={20} className="text-indigo-500" /> Poll
        </button>
      </div>
      <AnimatePresence>{open && <CreatePostModal onClose={() => setOpen(false)} />}</AnimatePresence>
    </div>
  );
}
