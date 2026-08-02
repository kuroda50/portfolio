import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** 自己紹介ページの内容(1行のみ運用) */
export const profile = pgTable("profile", {
  id: integer("id").primaryKey().default(1),
  name: text("name").notNull().default(""),
  title: text("title").notNull().default(""),
  bio: text("bio").notNull().default(""),
  avatarUrl: text("avatar_url"),
  location: text("location"),
  email: text("email"),
  githubUrl: text("github_url"),
  xUrl: text("x_url"),
  linkedinUrl: text("linkedin_url"),
  websiteUrl: text("website_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type WorkSource = "manual" | "github";

export const works = pgTable("works", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  /** 一覧カード用の短い説明 */
  summary: text("summary").notNull().default(""),
  /** 詳細ページ用の長い説明(Markdown) */
  description: text("description").notNull().default(""),
  techStack: jsonb("tech_stack").$type<string[]>().notNull().default([]),
  repoUrl: text("repo_url"),
  liveUrl: text("live_url"),
  appStoreUrl: text("app_store_url"),
  playStoreUrl: text("play_store_url"),
  /** デモ動画 (YouTube など) */
  demoUrl: text("demo_url"),
  /** 紹介記事・受賞告知など */
  articleUrl: text("article_url"),
  imageUrl: text("image_url"),
  /** 代表作としてピックアップ表示する */
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  source: text("source").$type<WorkSource>().notNull().default("manual"),
  /** 自動スキャン対象の場合の owner/name */
  githubRepo: text("github_repo"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  category: text("category").notNull().default("その他"),
  name: text("name").notNull(),
  /** 習熟度 1〜5 */
  level: integer("level").notNull().default(3),
  note: text("note"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const careerEntries = pgTable("career_entries", {
  id: serial("id").primaryKey(),
  /** 表示用の期間文字列 (例: "2023年4月") */
  startLabel: text("start_label").notNull().default(""),
  endLabel: text("end_label"),
  title: text("title").notNull(),
  organization: text("organization").notNull().default(""),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const updates = pgTable("updates", {
  id: serial("id").primaryKey(),
  date: timestamp("date", { withTimezone: true }).notNull().defaultNow(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type ProposalType = "new_work" | "work_update" | "news";
export type ProposalStatus = "pending" | "approved" | "rejected";

/** 自動スキャンが生成する提案の反映先フィールド */
export type ProposalPayload = {
  title?: string;
  summary?: string;
  description?: string;
  techStack?: string[];
  repoUrl?: string;
  liveUrl?: string;
  newsTitle?: string;
  newsBody?: string;
};

export const proposals = pgTable("proposals", {
  id: serial("id").primaryKey(),
  type: text("type").$type<ProposalType>().notNull(),
  status: text("status").$type<ProposalStatus>().notNull().default("pending"),
  /** work_update の対象作品 */
  workId: integer("work_id").references(() => works.id, {
    onDelete: "cascade",
  }),
  githubRepo: text("github_repo"),
  title: text("title").notNull(),
  /** AI による提案理由・変更点の説明 */
  reason: text("reason").notNull().default(""),
  payload: jsonb("payload").$type<ProposalPayload>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** スキャン間の差分検出に使うリポジトリの最終観測状態 */
export const repoSnapshots = pgTable("repo_snapshots", {
  repo: text("repo").primaryKey(),
  isPrivate: boolean("is_private").notNull().default(false),
  description: text("description"),
  pushedAt: timestamp("pushed_at", { withTimezone: true }),
  readmeSha: text("readme_sha"),
  lastScannedAt: timestamp("last_scanned_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Profile = typeof profile.$inferSelect;
export type Work = typeof works.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type CareerEntry = typeof careerEntries.$inferSelect;
export type Update = typeof updates.$inferSelect;
export type Proposal = typeof proposals.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type RepoSnapshot = typeof repoSnapshots.$inferSelect;
