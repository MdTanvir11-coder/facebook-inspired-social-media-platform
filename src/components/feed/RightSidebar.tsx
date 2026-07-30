"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus, X } from "lucide-react";
import { api } from "@/lib/api-client";
import { useAppStore } from "@/lib/store";
import Avatar from "@/components/ui/Avatar";
import { useState } from "react";

interface Suggestion {
  id: number;
  name: string;
  avatarUrl: string;
  work?: string;
}
interface FriendItem {
  id: number;
  name: string;
  avatarUrl: string;
}

export default function RightSidebar() {
  const pushToast = useAppStore((s) => s.pushToast);
  const qc = useQueryClient();
  const [dismissed, setDismissed] = useState<number[]>([]);

  const { data } = useQuery({
    queryKey: ["suggestions"],
    queryFn: () => api.get<{ suggestions: Suggestion[] }>("/api/friends/suggestions"),
  });
  const { data: friendsData } = useQuery({
    queryKey: ["friends-contacts"],
    queryFn: () => api.get<{ friends: FriendItem[] }>("/api/friends"),
  });

  const sendRequest = async (id: number) => {
    await api.post(`/api/users/${id}/friend-request`);
    pushToast("Friend request sent", "success");
    setDismissed((d) => [...d, id]);
    qc.invalidateQueries({ queryKey: ["suggestions"] });
  };

  const suggestions = (data?.suggestions || []).filter((s) => !dismissed.includes(s.id));

  return (
    <aside className="no-scrollbar sticky top-16 hidden h-[calc(100vh-4rem)] w-80 shrink-0 overflow-y-auto py-4 pr-2 xl:block">
      <div className="mb-4 rounded-2xl border p-4 shadow-sm card-surface">
        <h3 className="mb-3 font-semibold text-muted">Sponsored</h3>
        <div className="mb-3 flex gap-3">
          <div className="h-16 w-16 shrink-0 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500" />
          <div>
            <p className="text-sm font-semibold">Level up your workspace</p>
            <p className="text-xs text-muted">ergonomic-goods.example</p>
          </div>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border p-4 shadow-sm card-surface">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold text-muted">Friend Suggestions</h3>
          <Link href="/friends" className="text-xs font-semibold text-blue-500">
            See all
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          {suggestions.slice(0, 5).map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-2">
              <Link href={`/profile/${s.id}`} className="flex items-center gap-2">
                <Avatar src={s.avatarUrl} name={s.name} size={40} />
                <div>
                  <p className="text-sm font-semibold">{s.name}</p>
                  {s.work && <p className="text-xs text-muted">{s.work}</p>}
                </div>
              </Link>
              <div className="flex items-center gap-1">
                <button onClick={() => sendRequest(s.id)} className="rounded-full bg-blue-500 p-2 text-white hover:bg-blue-600">
                  <UserPlus size={14} />
                </button>
                <button onClick={() => setDismissed((d) => [...d, s.id])} className="rounded-full p-2 text-muted hover:bg-black/5 dark:hover:bg-white/5">
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
          {suggestions.length === 0 && <p className="text-sm text-muted">No suggestions right now.</p>}
        </div>
      </div>

      <div className="rounded-2xl border p-4 shadow-sm card-surface">
        <h3 className="mb-3 font-semibold text-muted">Contacts</h3>
        <div className="flex flex-col gap-2">
          {friendsData?.friends?.map((f) => (
            <Link key={f.id} href={`/profile/${f.id}`} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-black/5 dark:hover:bg-white/5">
              <Avatar src={f.avatarUrl} name={f.name} size={36} online={Math.random() > 0.5} />
              <span className="text-sm font-medium">{f.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
