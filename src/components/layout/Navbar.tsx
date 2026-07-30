"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  MessageCircle,
  Bell,
  Search,
  Moon,
  Sun,
  Video,
  ShoppingBag,
  LayoutGrid,
  LogOut,
  Settings,
  Shield,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useLogout } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import Avatar from "@/components/ui/Avatar";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { formatDistanceToNow } from "date-fns";

const NAV_LINKS = [
  { href: "/feed", icon: Home },
  { href: "/watch", icon: Video },
  { href: "/marketplace", icon: ShoppingBag },
  { href: "/groups", icon: LayoutGrid },
  { href: "/friends", icon: Users },
];

export default function Navbar() {
  const currentUser = useAppStore((s) => s.currentUser);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const logout = useLogout();
  const router = useRouter();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [search, setSearch] = useState("");
  const notifRef = useRef<HTMLDivElement>(null);

  const { data } = useNotifications(!!currentUser);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const readAll = async () => {
    await api.post("/api/notifications/read-all");
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) router.push(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b px-4 card-surface" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-center gap-3">
        <Link href="/feed" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 text-lg font-black text-white shadow-md">
            S
          </div>
          <span className="hidden text-xl font-bold sm:block">SocialVerse</span>
        </Link>
        <form onSubmit={submitSearch} className="hidden items-center gap-2 rounded-full px-3 py-2 md:flex" style={{ background: "var(--bg)" }}>
          <Search size={16} className="text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SocialVerse"
            className="w-48 bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </form>
      </div>

      <nav className="hidden items-center gap-1 lg:flex">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="relative flex h-12 w-16 items-center justify-center rounded-xl text-muted transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            <l.icon size={24} />
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10"
          title="Toggle theme"
        >
          {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <Link href="/messenger" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10">
          <MessageCircle size={20} />
        </Link>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs((s) => !s)}
            className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Bell size={20} />
            {!!data?.unreadCount && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {data.unreadCount > 9 ? "9+" : data.unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border shadow-2xl card-surface"
              >
                <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--border)" }}>
                  <span className="font-semibold">Notifications</span>
                  <button onClick={readAll} className="text-xs text-blue-500 hover:underline">
                    Mark all read
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {data?.notifications?.length ? (
                    data.notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 text-sm hover:bg-black/5 dark:hover:bg-white/5 ${!n.isRead ? "bg-blue-500/5" : ""}`}
                      >
                        <Avatar src={n.actor.avatarUrl} name={n.actor.name} size={36} />
                        <div>
                          <p>{n.message}</p>
                          <p className="mt-0.5 text-xs text-muted">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="px-4 py-8 text-center text-sm text-muted">No notifications yet</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button onClick={() => setShowMenu((s) => !s)}>
            <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={38} />
          </button>
          <AnimatePresence>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                onMouseLeave={() => setShowMenu(false)}
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border p-2 shadow-2xl card-surface"
              >
                <Link href={`/profile/${currentUser?.id}`} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
                  <Avatar src={currentUser?.avatarUrl} name={currentUser?.name} size={22} /> Your Profile
                </Link>
                <Link href="/settings" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
                  <Settings size={18} /> Settings
                </Link>
                {currentUser?.role === "admin" && (
                  <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
                    <Shield size={18} /> Admin Panel
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logout.mutateAsync();
                    router.push("/");
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-rose-500 hover:bg-rose-500/10"
                >
                  <LogOut size={18} /> Log Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
