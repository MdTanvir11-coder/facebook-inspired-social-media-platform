"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image as ImageIcon, ListChecks, MapPin, Palette, Smile, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useAppStore } from "@/lib/store";
import { useCreatePost } from "@/hooks/usePosts";
import { api } from "@/lib/api-client";

const BACKGROUNDS = [
  "",
  "linear-gradient(135deg,#667eea,#764ba2)",
  "linear-gradient(135deg,#f093fb,#f5576c)",
  "linear-gradient(135deg,#43e97b,#38f9d7)",
  "linear-gradient(135deg,#fa709a,#fee140)",
  "linear-gradient(135deg,#30cfd0,#330867)",
];

const FEELINGS = ["😊 happy", "😢 sad", "😍 loved", "😴 tired", "🎉 excited", "😤 frustrated", "🙏 grateful"];

export default function CreatePostModal({ onClose }: { onClose: () => void }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const pushToast = useAppStore((s) => s.pushToast);
  const createPost = useCreatePost();
  const fileRef = useRef<HTMLInputElement>(null);

  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [background, setBackground] = useState("");
  const [feeling, setFeeling] = useState("");
  const [location, setLocation] = useState("");
  const [showFeelings, setShowFeelings] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [uploading, setUploading] = useState(false);
  const [privacy, setPrivacy] = useState<"public" | "friends" | "only_me">("public");

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.upload<{ url: string }>("/api/upload", formData);
      setImages((prev) => [...prev, res.url]);
    } catch {
      pushToast("Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!content.trim() && images.length === 0 && !showPoll) {
      pushToast("Write something to post", "error");
      return;
    }
    try {
      await createPost.mutateAsync({
        content,
        images,
        backgroundColor: images.length === 0 ? background : "",
        feeling,
        location,
        privacy,
        pollOptions: showPoll ? pollOptions.filter((p) => p.trim()).map((text) => ({ text, votes: [] })) : [],
      });
      pushToast("Post shared!", "success");
      onClose();
    } catch {
      pushToast("Failed to create post", "error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] grid place-items-center bg-black/60 p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl card-surface"
      >
        <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
          <h3 className="flex-1 text-center text-lg font-bold">Create Post</h3>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-3 flex items-center gap-2">
            <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={40} />
            <div>
              <p className="font-semibold">{currentUser?.name}</p>
              <select
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value as typeof privacy)}
                className="rounded-md border px-2 py-0.5 text-xs"
                style={{ borderColor: "var(--border)", background: "var(--bg)" }}
              >
                <option value="public">🌍 Public</option>
                <option value="friends">👥 Friends</option>
                <option value="only_me">🔒 Only me</option>
              </select>
            </div>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${currentUser?.name?.split(" ")[0]}?`}
            rows={4}
            className="w-full resize-none bg-transparent text-lg outline-none"
            style={background ? { color: "white" } : undefined}
          />

          {background && (
            <div className="mb-3 flex min-h-[160px] items-center justify-center rounded-xl p-6 text-center text-xl font-bold text-white" style={{ background }}>
              {content || "Preview"}
            </div>
          )}

          {feeling && <p className="mb-2 text-sm text-muted">Feeling {feeling}</p>}
          {location && <p className="mb-2 text-sm text-muted">📍 {location}</p>}

          {images.length > 0 && (
            <div className="mb-3 grid grid-cols-2 gap-1">
              {images.map((src, i) => (
                <div key={i} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-32 w-full rounded-lg object-cover" />
                  <button
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {showPoll && (
            <div className="mb-3 flex flex-col gap-2 rounded-xl border p-3" style={{ borderColor: "var(--border)" }}>
              <p className="text-sm font-semibold">Poll options</p>
              {pollOptions.map((opt, i) => (
                <input
                  key={i}
                  value={opt}
                  onChange={(e) => setPollOptions((prev) => prev.map((p, idx) => (idx === i ? e.target.value : p)))}
                  placeholder={`Option ${i + 1}`}
                  className="rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--bg)" }}
                />
              ))}
              {pollOptions.length < 4 && (
                <button onClick={() => setPollOptions((prev) => [...prev, ""])} className="self-start text-xs font-semibold text-blue-500">
                  + Add option
                </button>
              )}
            </div>
          )}

          {showFeelings && (
            <div className="mb-3 flex flex-wrap gap-2">
              {FEELINGS.map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setFeeling(f);
                    setShowFeelings(false);
                  }}
                  className="rounded-full border px-3 py-1 text-sm"
                  style={{ borderColor: "var(--border)" }}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {showLocation && (
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add your location"
              className="mb-3 w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: "var(--border)", background: "var(--bg)" }}
            />
          )}

          {!images.length && (
            <div className="mb-3 flex gap-2">
              {BACKGROUNDS.map((bg, i) => (
                <button
                  key={i}
                  onClick={() => setBackground(bg)}
                  className={`h-8 w-8 rounded-full border-2 ${background === bg ? "border-blue-500" : "border-transparent"}`}
                  style={{ background: bg || "repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 50%/12px 12px" }}
                />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border p-3" style={{ borderColor: "var(--border)" }}>
            <span className="text-sm font-semibold">Add to your post</span>
            <div className="flex items-center gap-1">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              <button onClick={() => fileRef.current?.click()} className="rounded-full p-2 text-emerald-500 hover:bg-emerald-500/10" title="Photo">
                <ImageIcon size={20} />
              </button>
              <button onClick={() => setShowFeelings((s) => !s)} className="rounded-full p-2 text-amber-500 hover:bg-amber-500/10" title="Feeling">
                <Smile size={20} />
              </button>
              <button onClick={() => setShowLocation((s) => !s)} className="rounded-full p-2 text-rose-500 hover:bg-rose-500/10" title="Location">
                <MapPin size={20} />
              </button>
              <button onClick={() => setShowPoll((s) => !s)} className="rounded-full p-2 text-indigo-500 hover:bg-indigo-500/10" title="Poll">
                <ListChecks size={20} />
              </button>
              <button onClick={() => setBackground(BACKGROUNDS[1])} className="rounded-full p-2 text-sky-500 hover:bg-sky-500/10" title="Background">
                <Palette size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t p-4" style={{ borderColor: "var(--border)" }}>
          <button
            disabled={createPost.isPending || uploading}
            onClick={submit}
            className="w-full rounded-xl bg-blue-500 py-2.5 font-semibold text-white transition hover:bg-blue-600 disabled:opacity-60"
          >
            {uploading ? "Uploading…" : createPost.isPending ? "Posting…" : "Post"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
