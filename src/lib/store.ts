"use client";

import { create } from "zustand";
import type { PublicUser } from "@/lib/serialize";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface AppState {
  currentUser: PublicUser | null;
  setCurrentUser: (u: PublicUser | null) => void;
  theme: "light" | "dark";
  setTheme: (t: "light" | "dark") => void;
  toasts: Toast[];
  pushToast: (message: string, type?: Toast["type"]) => void;
  removeToast: (id: number) => void;
  composerOpen: boolean;
  setComposerOpen: (v: boolean) => void;
  callState: { open: boolean; kind: "audio" | "video"; withName: string } | null;
  startCall: (kind: "audio" | "video", withName: string) => void;
  endCall: () => void;
}

let toastId = 0;

export const useAppStore = create<AppState>((set) => ({
  currentUser: null,
  setCurrentUser: (u) => set({ currentUser: u }),
  theme: "light",
  setTheme: (t) => set({ theme: t }),
  toasts: [],
  pushToast: (message, type = "info") =>
    set((state) => ({ toasts: [...state.toasts, { id: ++toastId, message, type }] })),
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  composerOpen: false,
  setComposerOpen: (v) => set({ composerOpen: v }),
  callState: null,
  startCall: (kind, withName) => set({ callState: { open: true, kind, withName } }),
  endCall: () => set({ callState: null }),
}));
