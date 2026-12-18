import { pgTable, text, integer, timestamp, jsonb, real, primaryKey, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  locale: text("locale").notNull().default("th"),
  preForm: text("pre_form").notNull(), // "A" | "B"
});

export const testAttempts = pgTable("test_attempts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  kind: text("kind").notNull(), // pre | post
  form: text("form").notNull(),
  correct: integer("correct").notNull(),
  total: integer("total").notNull(),
  falseAlarms: integer("false_alarms").notNull().default(0),
  answers: jsonb("answers").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("test_user_kind").on(t.userId, t.kind)]);

export const practiceSessions = pgTable("practice_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  scenario: text("scenario").notNull(),
  locale: text("locale").notNull(),
  status: text("status").notNull().default("active"), // active | safe | ended | scammed
  score: integer("score"),
  userTurns: integer("user_turns").notNull().default(0),
  usedAi: integer("used_ai").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
}, (t) => [index("sess_user").on(t.userId)]);

export const practiceMessages = pgTable("practice_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull().references(() => practiceSessions.id, { onDelete: "cascade" }),
  idx: integer("idx").notNull(),
  role: text("role").notNull(), // scammer | user
  content: text("content").notNull(),
  flags: jsonb("flags").$type<string[]>().notNull().default([]),
  marks: jsonb("marks").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("msg_session").on(t.sessionId, t.idx)]);

export const checkEvents = pgTable("check_events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  verdict: text("verdict").notNull(),
  score: real("score").notNull(),
  flags: jsonb("flags").$type<string[]>().notNull().default([]),
  usedAi: integer("used_ai").notNull().default(0),
  textHash: text("text_hash").notNull(),
  maskedText: text("masked_text"), // only with explicit consent
  feedback: text("feedback"), // right | wrong
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usage = pgTable("usage", {
  key: text("key").notNull(),
  windowStart: text("window_start").notNull(),
  count: integer("count").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.key, t.windowStart] })]);
