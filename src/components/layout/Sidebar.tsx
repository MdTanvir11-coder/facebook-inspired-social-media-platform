"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  MessageCircle,
  Video,
  ShoppingBag,
  LayoutGrid,
  Flag,
  Bookmark,
  Clock,
  Shield,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import Avatar from "@/components/ui/Avatar";

const LINKS = [
  { href: "/feed", label: "Home", icon: Home },
  { href: "/friends", label: "Friends", icon: Users },
  { href: "/messenger", label: "Messenger", icon: MessageCircle },
  { href: "/watch", label: "Watch", icon: Video },
  { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { href: "/groups", label: "Groups", icon: LayoutGrid },
  { href: "/pages", label: "Pages", icon: Flag },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/watch?kind=live", label: "Watch Later", icon: Clock },
];

export default function Sidebar() {
  const currentUser = useAppStore((s) => s.currentUser);
  const pathname = usePathname();

  return (
    <aside className="no-scrollbar sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto px-3 py-4 lg:block">
      {currentUser && (
        <Link href={`/profile/${currentUser.id}`} className="mb-1 flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-black/5 dark:hover:bg-white/5">
          <Avatar src={currentUser.avatarUrl} name={currentUser.name} size={36} />
          <span className="font-medium">{currentUser.name}</span>
        </Link>
      )}
      {LINKS.map((l) => {
        const active = pathname === l.href.split("?")[0];
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`mb-1 flex items-center gap-3 rounded-xl px-2 py-2 text-[15px] transition ${
              active ? "bg-blue-500/10 font-semibold text-blue-500" : "hover:bg-black/5 dark:hover:bg-white/5"
            }`}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-black/5 dark:bg-white/10">
              <l.icon size={18} />
            </span>
            {l.label}
          </Link>
        );
      })}
      {currentUser?.role === "admin" && (
        <Link href="/admin" className="mb-1 flex items-center gap-3 rounded-xl px-2 py-2 text-[15px] transition hover:bg-black/5 dark:hover:bg-white/5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-black/5 dark:bg-white/10">
            <Shield size={18} />
          </span>
          Admin Panel
        </Link>
      )}
    </aside>
  );
}
