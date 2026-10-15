import { db } from './index.ts';
import { users, enrichedPrompts, driveFiles, tasksMetadata, neuralSessions } from './schema.ts';
import { eq, desc } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, displayName?: string, photoUrl?: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
        photoUrl: photoUrl || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || null,
          photoUrl: photoUrl || null,
          lastLoginAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database user upsert failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function saveEnrichedPrompt(data: {
  userUid: string;
  rawPrompt: string;
  conversationalSummary?: string;
  masterPrompt: string;
  optimizationTarget?: string;
  complexityScore?: number;
}) {
  try {
    const user = await db.select().from(users).where(eq(users.uid, data.userUid)).limit(1);
    const userId = user[0]?.id;

    const result = await db.insert(enrichedPrompts)
      .values({
        userId,
        userUid: data.userUid,
        rawPrompt: data.rawPrompt,
        conversationalSummary: data.conversationalSummary,
        masterPrompt: data.masterPrompt,
        optimizationTarget: data.optimizationTarget,
        complexityScore: data.complexityScore,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database save prompt failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function getEnrichedPrompts(userUid: string) {
  try {
    return await db.select()
      .from(enrichedPrompts)
      .where(eq(enrichedPrompts.userUid, userUid))
      .orderBy(desc(enrichedPrompts.createdAt))
      .limit(50);
  } catch (error) {
    console.error("Database get prompts failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function saveDriveFileRecord(data: {
  userUid: string;
  driveFileId: string;
  fileName: string;
  mimeType?: string;
  iconUrl?: string;
  embedUrl?: string;
  size?: string;
  notes?: string;
}) {
  try {
    const user = await db.select().from(users).where(eq(users.uid, data.userUid)).limit(1);
    const userId = user[0]?.id;

    const result = await db.insert(driveFiles)
      .values({
        userId,
        userUid: data.userUid,
        driveFileId: data.driveFileId,
        fileName: data.fileName,
        mimeType: data.mimeType,
        iconUrl: data.iconUrl,
        embedUrl: data.embedUrl,
        size: data.size,
        notes: data.notes,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Database save drive file failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}

export async function getDriveFileRecords(userUid: string) {
  try {
    return await db.select()
      .from(driveFiles)
      .where(eq(driveFiles.userUid, userUid))
      .orderBy(desc(driveFiles.createdAt));
  } catch (error) {
    console.error("Database get drive files failed:", error);
    throw new Error("Database query failed. Please try again later.", { cause: error });
  }
}
