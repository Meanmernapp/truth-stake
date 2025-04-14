import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  role: text("role").notNull().default("user"), // "user", "moderator", "admin"
  status: text("status").notNull().default("active"), // "active", "suspended", "deleted"
  balance: doublePrecision("balance").notNull().default(100),
  reputation: integer("reputation").notNull().default(0),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
});

// Debate schema
export const debates = pgTable("debates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  creatorId: integer("creator_id").notNull().references(() => users.id),
  category: text("category").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "active", "completed", "locked", "suspended"
  totalStake: doublePrecision("total_stake").notNull().default(0),
  verifiedPercentage: doublePrecision("verified_percentage").notNull().default(0),
  argumentsCount: integer("arguments_count").notNull().default(0),
  proponentCount: integer("proponent_count").notNull().default(0),
  opponentCount: integer("opponent_count").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  endTime: timestamp("end_time").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDebateSchema = createInsertSchema(debates).pick({
  title: true,
  description: true,
  creatorId: true,
  category: true,
  endTime: true,
});

// Argument schema
export const debateArguments = pgTable("arguments", {
  id: serial("id").primaryKey(),
  debateId: integer("debate_id").notNull().references(() => debates.id),
  userId: integer("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  side: text("side").notNull(), // "proponent" or "opponent"
  stakeAmount: doublePrecision("stake_amount").notNull(),
  verificationStatus: text("verification_status").notNull().default("pending"), // "pending", "verified", "disputed"
  likesCount: integer("likes_count").notNull().default(0),
  aiAnalysis: text("ai_analysis"),
  isOpeningStatement: boolean("is_opening_statement").notNull().default(false),
  moderationStatus: text("moderation_status").notNull().default("approved"), // "pending", "approved", "rejected"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertArgumentSchema = createInsertSchema(debateArguments).pick({
  debateId: true,
  userId: true,
  title: true,
  content: true,
  side: true,
  stakeAmount: true,
  isOpeningStatement: true,
});

// Citation schema
export const citations = pgTable("citations", {
  id: serial("id").primaryKey(),
  argumentId: integer("argument_id").notNull().references(() => debateArguments.id),
  title: text("title").notNull(),
  source: text("source").notNull(),
  url: text("url"),
  description: text("description").notNull(),
  verificationStatus: text("verification_status").notNull().default("pending"), // "pending", "verified", "disputed"
  disputeReason: text("dispute_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCitationSchema = createInsertSchema(citations).pick({
  argumentId: true,
  title: true,
  source: true,
  url: true,
  description: true,
});

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Debate = typeof debates.$inferSelect;
export type InsertDebate = z.infer<typeof insertDebateSchema>;

export type Argument = typeof debateArguments.$inferSelect;
export type InsertArgument = z.infer<typeof insertArgumentSchema>;

// Live Debate schema
export const liveDebates = pgTable("live_debates", {
  id: serial("id").primaryKey(),
  debateId: integer("debate_id").notNull().references(() => debates.id),
  status: text("status").notNull().default("scheduled"), // "scheduled", "live", "completed"
  scheduledStartTime: timestamp("scheduled_start_time").notNull(),
  actualStartTime: timestamp("actual_start_time"),
  endTime: timestamp("end_time"),
  proponentUserId: integer("proponent_user_id").notNull().references(() => users.id),
  opponentUserId: integer("opponent_user_id").notNull().references(() => users.id),
  moderatorUserId: integer("moderator_user_id").references(() => users.id),
  roomId: text("room_id").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLiveDebateSchema = createInsertSchema(liveDebates).pick({
  debateId: true,
  scheduledStartTime: true,
  proponentUserId: true,
  opponentUserId: true,
  moderatorUserId: true,
  roomId: true,
});

// Recording schema
export const recordings = pgTable("recordings", {
  id: serial("id").primaryKey(),
  liveDebateId: integer("live_debate_id").notNull().references(() => liveDebates.id),
  filePath: text("file_path").notNull(),
  duration: integer("duration").notNull(), // in seconds
  transcription: text("transcription"),
  highlights: jsonb("highlights").default([]),
  aiSummary: text("ai_summary"),
  status: text("status").notNull().default("processing"), // "processing", "completed", "failed"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRecordingSchema = createInsertSchema(recordings).pick({
  liveDebateId: true,
  filePath: true,
  duration: true,
});

export type Citation = typeof citations.$inferSelect;
export type InsertCitation = z.infer<typeof insertCitationSchema>;

export type LiveDebate = typeof liveDebates.$inferSelect;
export type InsertLiveDebate = z.infer<typeof insertLiveDebateSchema>;

export type Recording = typeof recordings.$inferSelect;
export type InsertRecording = z.infer<typeof insertRecordingSchema>;
