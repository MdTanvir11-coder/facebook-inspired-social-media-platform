"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface NotificationItem {
  id: number;
  type: string;
  message: string;
  entityId: number | null;
  isRead: boolean;
  createdAt: string;
  actor: { id: number; name: string; avatarUrl: string };
}

export function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get<{ notifications: NotificationItem[]; unreadCount: number }>("/api/notifications"),
    refetchInterval: 8000,
    enabled,
  });
}
