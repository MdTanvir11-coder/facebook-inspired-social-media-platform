import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
  boolean,
  jsonb,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ---------- ENUMS ----------
export const friendStatusEnum = pgEnum("friend_status", ["pending", "accepted", "blocked"]);
export const reactionTypeEnum = pgEnum("reaction_type", [
  "like",
  "love",
  "care",
  "haha",
  "wow",
  "sad",
  "angry",
]);
export const postPrivacyEnum = pgEnum("post_privacy", ["public", "friends", "only_me"]);
export const groupPrivacyEnum = pgEnum("group_privacy", ["public", "private"]);
export const groupRoleEnum = pgEnum("group_role", ["member", "admin"]);
export const notifTypeEnum = pgEnum("notif_type", [
  "like",
  "comment",
  "share",
  "friend_request",
  "friend_accept",
  "message",
  "mention",
  "group",
  "page",
  "live",
]);

// ---------- USERS ----------
export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    avatarUrl: text("avatar_url").default(""),
    coverUrl: text("cover_url").default(""),
    bio: text("bio").default(""),
    work: varchar("work", { length: 200 }).default(""),
    education: varchar("education", { length: 200 }).default(""),
    location: varchar("location", { length: 200 }).default(""),
    relationship: varchar("relationship", { length: 60 }).default(""),
    role: varchar("role", { length: 20 }).default("user"),
    twoFactorEnabled: boolean("two_factor_enabled").default(false),
    theme: varchar("theme", { length: 10 }).default("light"),
    isVerified: boolean("is_verified").default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

// ---------- FRIENDSHIPS ----------
export const friendships = pgTable("friendships", {
  id: serial("id").primaryKey(),
  requesterId: integer("requester_id").notNull(),
  addresseeId: integer("addressee_id").notNull(),
  status: friendStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- POSTS ----------
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  authorId: integer("author_id").notNull(),
  content: text("content").default(""),
  images: jsonb("images").$type<string[]>().default([]),
  videoUrl: text("video_url").default(""),
  backgroundColor: varchar("background_color", { length: 60 }).default(""),
  feeling: varchar("feeling", { length: 60 }).default(""),
  location: varchar("location", { length: 120 }).default(""),
  privacy: postPrivacyEnum("privacy").default("public").notNull(),
  pollOptions: jsonb("poll_options").$type<{ text: string; votes: number[] }[]>().default([]),
  groupId: integer("group_id"),
  pageId: integer("page_id"),
  isSponsored: boolean("is_sponsored").default(false),
  isDraft: boolean("is_draft").default(false),
  scheduledAt: timestamp("scheduled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- REACTIONS ----------
export const reactions = pgTable(
  "reactions",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id").notNull(),
    userId: integer("user_id").notNull(),
    type: reactionTypeEnum("type").default("like").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("reactions_post_user_idx").on(t.postId, t.userId)],
);

// ---------- COMMENTS ----------
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: integer("user_id").notNull(),
  parentId: integer("parent_id"),
  content: text("content").notNull(),
  isEdited: boolean("is_edited").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- SHARES / SAVES ----------
export const shares = pgTable("shares", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: integer("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savedPosts = pgTable(
  "saved_posts",
  {
    id: serial("id").primaryKey(),
    postId: integer("post_id").notNull(),
    userId: integer("user_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("saved_post_user_idx").on(t.postId, t.userId)],
);

// ---------- STORIES ----------
export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  mediaUrl: text("media_url").notNull(),
  caption: varchar("caption", { length: 200 }).default(""),
  backgroundColor: varchar("background_color", { length: 60 }).default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

// ---------- MESSENGER ----------
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  isGroup: boolean("is_group").default(false),
  name: varchar("name", { length: 120 }).default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conversationParticipants = pgTable(
  "conversation_participants",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id").notNull(),
    userId: integer("user_id").notNull(),
  },
  (t) => [uniqueIndex("conv_participant_idx").on(t.conversationId, t.userId)],
);

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull(),
  senderId: integer("sender_id").notNull(),
  content: text("content").default(""),
  attachmentUrl: text("attachment_url").default(""),
  attachmentType: varchar("attachment_type", { length: 30 }).default(""),
  seenBy: jsonb("seen_by").$type<number[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- NOTIFICATIONS ----------
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  actorId: integer("actor_id").notNull(),
  type: notifTypeEnum("type").notNull(),
  entityId: integer("entity_id"),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- GROUPS ----------
export const groups = pgTable("groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description").default(""),
  coverUrl: text("cover_url").default(""),
  privacy: groupPrivacyEnum("privacy").default("public").notNull(),
  ownerId: integer("owner_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    id: serial("id").primaryKey(),
    groupId: integer("group_id").notNull(),
    userId: integer("user_id").notNull(),
    role: groupRoleEnum("role").default("member").notNull(),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("group_member_idx").on(t.groupId, t.userId)],
);

// ---------- PAGES ----------
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  category: varchar("category", { length: 100 }).default(""),
  description: text("description").default(""),
  coverUrl: text("cover_url").default(""),
  avatarUrl: text("avatar_url").default(""),
  ownerId: integer("owner_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pageFollowers = pgTable(
  "page_followers",
  {
    id: serial("id").primaryKey(),
    pageId: integer("page_id").notNull(),
    userId: integer("user_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("page_follower_idx").on(t.pageId, t.userId)],
);

// ---------- MARKETPLACE ----------
export const listings = pgTable("listings", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").notNull(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description").default(""),
  price: integer("price").default(0),
  category: varchar("category", { length: 80 }).default("Other"),
  imageUrl: text("image_url").default(""),
  location: varchar("location", { length: 150 }).default(""),
  status: varchar("status", { length: 20 }).default("available"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savedListings = pgTable(
  "saved_listings",
  {
    id: serial("id").primaryKey(),
    listingId: integer("listing_id").notNull(),
    userId: integer("user_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("saved_listing_idx").on(t.listingId, t.userId)],
);

// ---------- WATCH ----------
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  uploaderId: integer("uploader_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").default(""),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url").default(""),
  category: varchar("category", { length: 80 }).default("General"),
  isShort: boolean("is_short").default(false),
  isLive: boolean("is_live").default(false),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const watchLater = pgTable(
  "watch_later",
  {
    id: serial("id").primaryKey(),
    videoId: integer("video_id").notNull(),
    userId: integer("user_id").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("watch_later_idx").on(t.videoId, t.userId)],
);

// ---------- REPORTS (Admin moderation) ----------
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id").notNull(),
  targetType: varchar("target_type", { length: 30 }).notNull(),
  targetId: integer("target_id").notNull(),
  reason: text("reason").default(""),
  status: varchar("status", { length: 20 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
