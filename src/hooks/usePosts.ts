"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface FeedPost {
  id: number;
  content: string;
  images: string[];
  videoUrl: string;
  backgroundColor: string;
  feeling: string;
  location: string;
  privacy: string;
  pollOptions: { text: string; votes: number[] }[];
  groupId: number | null;
  pageId: number | null;
  isSponsored: boolean;
  createdAt: string;
  author: { id: number; name: string; avatarUrl: string };
  reactionCounts: Record<string, number>;
  totalReactions: number;
  myReaction: string | null;
  commentCount: number;
  shareCount: number;
  isSaved: boolean;
}

export function useFeed(params: { authorId?: number; groupId?: number; pageId?: number } = {}) {
  const query = new URLSearchParams();
  if (params.authorId) query.set("authorId", String(params.authorId));
  if (params.groupId) query.set("groupId", String(params.groupId));
  if (params.pageId) query.set("pageId", String(params.pageId));

  return useQuery({
    queryKey: ["feed", params],
    queryFn: () => api.get<{ posts: FeedPost[]; hasMore: boolean }>(`/api/posts?${query.toString()}`),
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => api.post<{ post: FeedPost }>("/api/posts", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export function useReactToPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, type }: { postId: number; type: string }) =>
      api.post<{ myReaction: string | null }>(`/api/posts/${postId}/reactions`, { type }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export function useSavePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: number) => api.post<{ saved: boolean }>(`/api/posts/${postId}/save`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export function useSharePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: number) => api.post<{ post: FeedPost }>(`/api/posts/${postId}/share`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: number) => api.delete(`/api/posts/${postId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["feed"] }),
  });
}

export interface CommentItem {
  id: number;
  postId: number;
  parentId: number | null;
  content: string;
  isEdited: boolean;
  createdAt: string;
  author: { id: number; name: string; avatarUrl: string };
}

export function useComments(postId: number, enabled: boolean) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => api.get<{ comments: CommentItem[] }>(`/api/posts/${postId}/comments`),
    enabled,
  });
}

export function useAddComment(postId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { content: string; parentId?: number | null }) =>
      api.post<{ comment: CommentItem }>(`/api/posts/${postId}/comments`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      qc.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

export function useEditComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) => api.patch(`/api/comments/${id}`, { content }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments"] }),
  });
}

export function useDeleteComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/comments/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments"] });
      qc.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}
