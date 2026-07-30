"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Stories from "@/components/feed/Stories";
import CreatePostBox from "@/components/feed/CreatePostBox";
import PostCard from "@/components/feed/PostCard";
import RightSidebar from "@/components/feed/RightSidebar";
import { api } from "@/lib/api-client";
import type { FeedPost } from "@/hooks/usePosts";

export default function FeedPage() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ["feed", {}],
    queryFn: ({ pageParam }) => api.get<{ posts: FeedPost[]; hasMore: boolean }>(`/api/posts?page=${pageParam}`),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => (lastPage.hasMore ? pages.length : undefined),
  });

  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const posts = data?.pages.flatMap((p) => p.posts) || [];

  return (
    <div className="flex gap-4">
      <div className="mx-auto w-full max-w-2xl">
        <Stories />
        <CreatePostBox />
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton mb-4 h-64 rounded-2xl" />)}
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        <div ref={loaderRef} className="h-10" />
        {isFetchingNextPage && <div className="skeleton mb-4 h-40 rounded-2xl" />}
        {!hasNextPage && posts.length > 0 && <p className="pb-8 text-center text-sm text-muted">You&apos;re all caught up ✨</p>}
      </div>
      <RightSidebar />
    </div>
  );
}
