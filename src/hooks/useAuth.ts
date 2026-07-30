"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "@/lib/api-client";
import { useAppStore } from "@/lib/store";
import type { PublicUser } from "@/lib/serialize";

export function useCurrentUser() {
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const query = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<{ user: PublicUser | null }>("/api/auth/me"),
  });

  useEffect(() => {
    if (query.data) setCurrentUser(query.data.user);
  }, [query.data, setCurrentUser]);

  return query;
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) => api.post<{ user: PublicUser }>("/api/auth/login", payload),
    onSuccess: (data) => {
      qc.setQueryData(["me"], { user: data.user });
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; email: string; password: string }) =>
      api.post<{ user: PublicUser }>("/api/auth/register", payload),
    onSuccess: (data) => {
      qc.setQueryData(["me"], { user: data.user });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/api/auth/logout"),
    onSuccess: () => {
      qc.setQueryData(["me"], { user: null });
      qc.clear();
    },
  });
}
