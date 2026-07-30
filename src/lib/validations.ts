import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createPostSchema = z.object({
  content: z.string().max(5000).optional().default(""),
  images: z.array(z.string()).optional().default([]),
  videoUrl: z.string().optional().default(""),
  backgroundColor: z.string().optional().default(""),
  feeling: z.string().optional().default(""),
  location: z.string().optional().default(""),
  privacy: z.enum(["public", "friends", "only_me"]).optional().default("public"),
  pollOptions: z
    .array(z.object({ text: z.string(), votes: z.array(z.number()).default([]) }))
    .optional()
    .default([]),
  groupId: z.number().optional().nullable(),
  pageId: z.number().optional().nullable(),
  isDraft: z.boolean().optional().default(false),
  scheduledAt: z.string().optional().nullable(),
});

export const commentSchema = z.object({
  content: z.string().min(1).max(2000),
  parentId: z.number().optional().nullable(),
});

export const reactionSchema = z.object({
  type: z.enum(["like", "love", "care", "haha", "wow", "sad", "angry"]),
});
