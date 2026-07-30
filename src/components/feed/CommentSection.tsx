"use client";

import { useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal, Send } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useAppStore } from "@/lib/store";
import { useAddComment, useComments, useDeleteComment, useEditComment, type CommentItem } from "@/hooks/usePosts";

function CommentRow({ comment, postId, depth = 0 }: { comment: CommentItem; postId: number; depth?: number }) {
  const currentUser = useAppStore((s) => s.currentUser);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.content);
  const [replyText, setReplyText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const addComment = useAddComment(postId);
  const editComment = useEditComment();
  const deleteComment = useDeleteComment();

  return (
    <div className={`flex gap-2 ${depth > 0 ? "ml-9 mt-2" : "mt-3"}`}>
      <Avatar src={comment.author.avatarUrl} name={comment.author.name} size={32} />
      <div className="flex-1">
        <div className="group relative inline-block max-w-full rounded-2xl px-3 py-2" style={{ background: "var(--bg)" }}>
          <p className="text-sm font-semibold">{comment.author.name}</p>
          {editing ? (
            <div className="mt-1 flex items-center gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="flex-1 rounded-lg border px-2 py-1 text-sm outline-none"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              />
              <button
                onClick={async () => {
                  await editComment.mutateAsync({ id: comment.id, content: text });
                  setEditing(false);
                }}
                className="text-xs font-semibold text-blue-500"
              >
                Save
              </button>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>
          )}
          {comment.author.id === currentUser?.id && (
            <button
              onClick={() => setMenuOpen((s) => !s)}
              className="absolute -right-7 top-2 hidden text-muted group-hover:block"
            >
              <MoreHorizontal size={16} />
            </button>
          )}
          {menuOpen && (
            <div className="absolute -right-24 top-2 z-10 w-24 overflow-hidden rounded-lg border shadow-lg card-surface">
              <button
                onClick={() => {
                  setEditing(true);
                  setMenuOpen(false);
                }}
                className="block w-full px-3 py-2 text-left text-xs hover:bg-black/5 dark:hover:bg-white/5"
              >
                Edit
              </button>
              <button
                onClick={() => deleteComment.mutate(comment.id)}
                className="block w-full px-3 py-2 text-left text-xs text-rose-500 hover:bg-rose-500/10"
              >
                Delete
              </button>
            </div>
          )}
        </div>
        <div className="mt-1 flex items-center gap-3 pl-3 text-xs text-muted">
          <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
          {comment.isEdited && <span>Edited</span>}
          <button onClick={() => setReplying((s) => !s)} className="font-semibold hover:underline">
            Reply
          </button>
        </div>
        {replying && (
          <div className="mt-2 flex items-center gap-2 pl-3">
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 rounded-full border px-3 py-1.5 text-sm outline-none"
              style={{ borderColor: "var(--border)", background: "var(--bg)" }}
              onKeyDown={async (e) => {
                if (e.key === "Enter" && replyText.trim()) {
                  await addComment.mutateAsync({ content: replyText, parentId: comment.id });
                  setReplyText("");
                  setReplying(false);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentSection({ postId }: { postId: number }) {
  const { data, isLoading } = useComments(postId, true);
  const [text, setText] = useState("");
  const currentUser = useAppStore((s) => s.currentUser);
  const addComment = useAddComment(postId);

  const tree = useMemo(() => {
    const all = data?.comments || [];
    const roots = all.filter((c) => !c.parentId);
    const children = new Map<number, CommentItem[]>();
    for (const c of all) {
      if (c.parentId) {
        children.set(c.parentId, [...(children.get(c.parentId) || []), c]);
      }
    }
    return { roots, children };
  }, [data]);

  const submit = async () => {
    if (!text.trim()) return;
    await addComment.mutateAsync({ content: text });
    setText("");
  };

  return (
    <div className="border-t px-4 pb-3 pt-2" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-center gap-2 pt-2">
        <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={32} />
        <div className="flex flex-1 items-center gap-2 rounded-full px-3 py-1.5" style={{ background: "var(--bg)" }}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 bg-transparent text-sm outline-none"
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <button onClick={submit}>
            <Send size={16} className="text-blue-500" />
          </button>
        </div>
      </div>

      {isLoading && <p className="mt-3 text-sm text-muted">Loading comments…</p>}

      {tree.roots.map((c) => (
        <div key={c.id}>
          <CommentRow comment={c} postId={postId} />
          {(tree.children.get(c.id) || []).map((child) => (
            <CommentRow key={child.id} comment={child} postId={postId} depth={1} />
          ))}
        </div>
      ))}
    </div>
  );
}
