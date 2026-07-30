"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useAuth";
import { useAppStore } from "@/lib/store";

export default function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { data, isLoading } = useCurrentUser();
  const router = useRouter();
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  useEffect(() => {
    if (data?.user?.theme && data.user.theme !== theme) {
      setTheme(data.user.theme as "light" | "dark");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.user?.theme]);

  useEffect(() => {
    if (!isLoading && data && !data.user) {
      router.replace("/");
    }
  }, [data, isLoading, router]);

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center" style={{ background: "var(--bg)" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-muted text-sm">Loading SocialVerse…</p>
        </div>
      </div>
    );
  }

  if (!data?.user) return null;

  return <>{children}</>;
}
