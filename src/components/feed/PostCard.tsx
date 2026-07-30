"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Bookmark, Copy, Globe2, MessageCircle, MoreHorizontal, Share2, Trash2, Users2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import ReactionPicker, { REACTIONS, reactionMeta } from "./ReactionPicker";
import CommentSection from "./CommentSection";
import { useAppStore } from "@/lib/store";
import { useDeletePost, useReactToPost, useSavePost, useSharePost, type FeedPost } from "@/hooks/usePosts";
import { api } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";

export default function PostCard({ post }: { post: FeedPost }) {
  const [showComments, setShowComments] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const currentUser = useAppStore((s) => s.currentUser);
  const pushToast = useAppStore((s) => s.pushToast);
  const react = useReactToPost();
  const save = useSavePost();
  const share = useSharePost();
  const del = useDeletePost();
  const qc = useQueryClient();

  const topReactions = Object.entries(post.reactionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const votePoll = async (index: number) => {
    await api.post(`/api/posts/${post.id}/poll`, { optionIndex: index });
    qc.invalidateQueries({ queryKey: ["feed"] });
  };

  const totalVotes = post.pollOptions.reduce((sum, o) => sum + o.votes.length, 0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4 overflow-hidden rounded-2xl border shadow-sm card-surface"
    >
      <div className="flex items-start justify-between px-4 pt-4">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${post.author.id}`}>
            <Avatar src={post.author.avatarUrl} name={post.author.name} size={44} />
          </Link>
          <div>
            <Link href={`/profile/${post.author.id}`} className="font-semibold hover:underline">
              {post.author.name}
            </Link>
            {post.isSponsored && <span className="ml-2 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">Sponsored</span>}
            <div className="flex items-center gap-1 text-xs text-muted">
              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
              <span>·</span>
              {post.privacy === "public" ? <Globe2 size={12} /> : <Users2 size={12} />}
              {post.location && <span>· 📍 {post.location}</span>}
              {post.feeling && <span>· feeling {post.feeling}</span>}
            </div>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setMenuOpen((s) => !s)} className="rounded-full p-2 text-muted hover:bg-black/5 dark:hover:bg-white/5">
            <MoreHorizontal size={18} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-xl border shadow-xl card-surface">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/feed#post-${post.id}`);
                  pushToast("Link copied to clipboard", "success");
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5"
              >
                <Copy size={15} /> Copy link
              </button>
              <button
                onClick={() => {
                  save.mutate(post.id);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5"
              >
                <Bookmark size={15} /> {post.isSaved ? "Unsave post" : "Save post"}
              </button>
              {post.author.id === currentUser?.id && (
                <button
                  onClick={() => {
                    del.mutate(post.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 size={15} /> Delete post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {post.content && (
        <div
          className={`px-4 pb-1 pt-3 ${post.backgroundColor ? "flex min-h-[220px] items-center justify-center rounded-xl text-center text-2xl font-bold text-white" : "text-[15px]"}`}
          style={post.backgroundColor ? { background: post.backgroundColor } : undefined}
        >
          <p className="whitespace-pre-wrap break-words">{post.content}</p>
        </div>
      )}

      {post.images.length > 0 && (
        <div className={`mt-2 grid gap-0.5 ${post.images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {post.images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="post" className="h-full max-h-[420px] w-full object-cover" />
          ))}
        </div>
      )}

      {post.pollOptions.length > 0 && (
        <div className="mt-2 flex flex-col gap-2 px-4">
          {post.pollOptions.map((opt, i) => {
            const pct = totalVotes ? Math.round((opt.votes.length / totalVotes) * 100) : 0;
            const voted = currentUser && opt.votes.includes(currentUser.id);
            return (
              <button
                key={i}
                onClick={() => votePoll(i)}
                className={`relative overflow-hidden rounded-xl border px-4 py-2.5 text-left text-sm ${voted ? "border-blue-500" : ""}`}
                style={{ borderColor: voted ? undefined : "var(--border)" }}
              >
                <div className="absolute inset-y-0 left-0 bg-blue-500/15" style={{ width: `${pct}%` }} />
                <div className="relative flex items-center justify-between">
                  <span>{opt.text}</span>
                  <span className="text-muted">{pct}%</span>
                </div>
              </button>
            );
          })}
          <p className="text-xs text-muted">{totalVotes} votes</p>
        </div>
      )}

      <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted">
        <div className="flex items-center gap-1">
          {topReactions.length > 0 && (
            <>
              <span className="flex -space-x-1">
                {topReactions.map(([type]) => (
                  <span key={type} className="text-base">
                    {reactionMeta(type)?.emoji}
                  </span>
                ))}
              </span>
              <span>{post.totalReactions}</span>
            </>
          )}
        </div>
        <div className="flex gap-3">
          {post.commentCount > 0 && <span>{post.commentCount} comments</span>}
          {post.shareCount > 0 && <span>{post.shareCount} shares</span>}
        </div>
      </div>

      <div className="mx-4 mt-2 flex items-center border-t py-1" style={{ borderColor: "var(--border)" }}>
        <ReactionPicker myReaction={post.myReaction} onPick={(type) => react.mutate({ postId: post.id, type })} />
        <button
          onClick={() => setShowComments((s) => !s)}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-black/5 dark:hover:bg-white/5"
        >
          <MessageCircle size={18} /> Comment
        </button>
        <button
          onClick={() => share.mutate(post.id)}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Share2 size={18} /> Share
        </button>
      </div>

      {showComments && <CommentSection postId={post.id} />}
    </motion.div>
  );
}
