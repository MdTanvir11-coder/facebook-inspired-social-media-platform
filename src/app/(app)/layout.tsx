import type { ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import MobileNav from "@/components/layout/MobileNav";
import AuthBootstrap from "@/components/layout/AuthBootstrap";

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <AuthBootstrap>
      <div className="min-h-screen" style={{ background: "var(--bg)" }}>
        <Navbar />
        <div className="mx-auto flex max-w-[1500px] gap-4 px-2 pb-16 lg:pb-0">
          <Sidebar />
          <main className="min-w-0 flex-1 py-4">{children}</main>
        </div>
        <MobileNav />
      </div>
    </AuthBootstrap>
  );
}
