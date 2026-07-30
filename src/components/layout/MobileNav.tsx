"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, MessageCircle, Video, ShoppingBag } from "lucide-react";

const LINKS = [
  { href: "/feed", icon: Home },
  { href: "/friends", icon: Users },
  { href: "/watch", icon: Video },
  { href: "/marketplace", icon: ShoppingBag },
  { href: "/messenger", icon: MessageCircle },
];

export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t card-surface lg:hidden" style={{ borderColor: "var(--border)" }}>
      {LINKS.map((l) => {
        const active = pathname === l.href;
        return (
          <Link key={l.href} href={l.href} className={`grid h-10 w-10 place-items-center rounded-full ${active ? "text-blue-500" : "text-muted"}`}>
            <l.icon size={22} />
          </Link>
        );
      })}
    </nav>
  );
}
