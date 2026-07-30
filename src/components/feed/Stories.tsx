"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useAppStore } from "@/lib/store";
import Avatar from "@/components/ui/Avatar";

interface StoryItem {
  id: number;
  mediaUrl: string;
  caption: string;
  backgroundColor: string;
  createdAt: string;
  author: { id: number; name: string; avatarUrl: string };
}

const GRADIENTS = [
  "linear-gradient(135deg,#f093fb,#f5576c)",
  "linear-gradient(135deg,#4facfe,#00f2fe)",
  "linear-gradient(135deg,#43e97b,#38f9d7)",
  "linear-gradient(135deg,#fa709a,#fee140)",
  "linear-gradient(135deg,#667eea,#764ba2)",
];

export default function Stories() {
  const currentUser = useAppStore((s) => s.currentUser);
  const pushToast = useAppStore((s) => s.pushToast);
  const qc = useQueryClient();
  const [active, setActive] = useState<StoryItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [caption, setCaption] = useState("");
  const [gradient, setGradient] = useState(GRADIENTS[0]);

  const { data } = useQuery({
    queryKey: ["stories"],
    queryFn: () => api.get<{ stories: StoryItem[] }>("/api/stories"),
    refetchInterval: 15000,
  });

  const createStory = async () => {
    await api.post("/api/stories", { caption, backgroundColor: gradient });
    pushToast("Story shared!", "success");
    setCreating(false);
    setCaption("");
    qc.invalidateQueries({ queryKey: ["stories"] });
  };

  return (
    <div className="mb-4 flex gap-3 overflow-x-auto no-scrollbar rounded-2xl">
      <button
        onClick={() => setCreating(true)}
        className="relative flex h-48 w-28 shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl border shadow-sm card-surface"
      >
        <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={64} className="mt-4" />
        <div className="w-full bg-blue-500 py-2 text-center text-xs font-semibold text-white">
          <Plus size={16} className="mx-auto mb-0.5" />
          Add Story
        </div>
      </button>

      {data?.stories?.map((s) => (
        <motion.button
          key={s.id}
          whileHover={{ scale: 1.03 }}
          onClick={() => setActive(s)}
          className="relative flex h-48 w-28 shrink-0 flex-col justify-between overflow-hidden rounded-2xl text-left text-white shadow-sm"
          style={{ background: s.backgroundColor || "linear-gradient(135deg,#4f46e5,#0ea5e9)" }}
        >
          <div className="p-1.5">
            <Avatar src={s.author.avatarUrl} name={s.author.name} size={32} className="ring-4 ring-blue-500" />
          </div>
          <p className="px-2 pb-2 text-xs font-semibold leading-tight">{s.author.name}</p>
        </motion.button>
      ))}

      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] grid place-items-center bg-black/60 p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="w-full max-w-sm overflow-hidden rounded-2xl card-surface">
              <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
                <h3 className="font-semibold">Create story</h3>
                <button onClick={() => setCreating(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="p-4">
                <div className="mb-3 flex h-64 items-center justify-center rounded-xl p-4 text-center text-lg font-bold text-white" style={{ background: gradient }}>
                  {caption || "Your story text here..."}
                </div>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="What's on your mind?"
                  className="mb-3 w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--bg)" }}
                />
                <div className="mb-4 flex gap-2">
                  {GRADIENTS.map((g) => (
                    <button
                      key={g}
                      onClick={() => setGradient(g)}
                      className={`h-8 w-8 rounded-full border-2 ${gradient === g ? "border-blue-500" : "border-transparent"}`}
                      style={{ background: g }}
                    />
                  ))}
                </div>
                <button onClick={createStory} className="w-full rounded-xl bg-blue-500 py-2.5 font-semibold text-white hover:bg-blue-600">
                  Share to Story
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {active && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] grid place-items-center bg-black/80 p-4">
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              className="relative flex h-[70vh] w-full max-w-sm flex-col justify-between rounded-2xl p-6 text-white"
              style={{ background: active.backgroundColor }}
            >
              <button onClick={() => setActive(null)} className="absolute right-4 top-4">
                <X size={22} />
              </button>
              <div className="flex items-center gap-2">
                <Avatar src={active.author.avatarUrl} name={active.author.name} size={36} />
                <span className="font-semibold">{active.author.name}</span>
              </div>
              <p className="text-center text-2xl font-bold">{active.caption}</p>
              <div />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
