import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table identified by Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoUrl: text('photo_url'),
  createdAt: timestamp('created_at').defaultNow(),
  lastLoginAt: timestamp('last_login_at').defaultNow(),
});

// Enriched prompts history in Cloud SQL
export const enrichedPrompts = pgTable('enriched_prompts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userUid: text('user_uid').notNull(),
  rawPrompt: text('raw_prompt').notNull(),
  conversationalSummary: text('conversational_summary'),
  masterPrompt: text('master_prompt').notNull(),
  optimizationTarget: text('optimization_target'),
  complexityScore: integer('complexity_score'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Neural sessions stored in PostgreSQL
export const neuralSessions = pgTable('neural_sessions', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  userUid: text('user_uid').notNull(),
  title: text('title').notNull(),
  summary: text('summary'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Saved Google Drive files associated with MindStorm workspaces
export const driveFiles = pgTable('drive_files', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userUid: text('user_uid').notNull(),
  driveFileId: text('drive_file_id').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type'),
  iconUrl: text('icon_url'),
  embedUrl: text('embed_url'),
  size: text('size'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Synced Google Tasks metadata in Cloud SQL
export const tasksMetadata = pgTable('tasks_metadata', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  userUid: text('user_uid').notNull(),
  taskId: text('task_id').notNull(),
  taskListId: text('task_list_id'),
  title: text('title').notNull(),
  status: text('status').notNull().default('needsAction'),
  due: text('due'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  prompts: many(enrichedPrompts),
  sessions: many(neuralSessions),
  driveFiles: many(driveFiles),
  tasks: many(tasksMetadata),
}));

export const enrichedPromptsRelations = relations(enrichedPrompts, ({ one }) => ({
  user: one(users, {
    fields: [enrichedPrompts.userId],
    references: [users.id],
  }),
}));

export const neuralSessionsRelations = relations(neuralSessions, ({ one }) => ({
  user: one(users, {
    fields: [neuralSessions.userId],
    references: [users.id],
  }),
}));

export const driveFilesRelations = relations(driveFiles, ({ one }) => ({
  user: one(users, {
    fields: [driveFiles.userId],
    references: [users.id],
  }),
}));

export const tasksMetadataRelations = relations(tasksMetadata, ({ one }) => ({
  user: one(users, {
    fields: [tasksMetadata.userId],
    references: [users.id],
  }),
}));
