import type { users } from "@/db/schema";

export type UserRow = typeof users.$inferSelect;

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  avatarUrl: string;
  coverUrl: string;
  bio: string;
  work: string;
  education: string;
  location: string;
  relationship: string;
  role: string;
  theme: string;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatarUrl: u.avatarUrl || "",
    coverUrl: u.coverUrl || "",
    bio: u.bio || "",
    work: u.work || "",
    education: u.education || "",
    location: u.location || "",
    relationship: u.relationship || "",
    role: u.role || "user",
    theme: u.theme || "light",
    twoFactorEnabled: !!u.twoFactorEnabled,
    createdAt: u.createdAt.toISOString(),
  };
}
