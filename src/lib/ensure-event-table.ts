import prisma from "./prisma";

interface ErrorLike {
  code?: unknown;
  message?: unknown;
  cause?: unknown;
}

/**
 * Detects Prisma / PostgreSQL errors caused by a missing "Event" table or "EventStatus" enum
 * when a database was provisioned before the Events module was added to schema.prisma.
 */
export function isMissingEventSchemaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as ErrorLike;
  const code = typeof err.code === "string" ? err.code : "";
  const message = typeof err.message === "string" ? err.message : "";

  if (code === "P2021" || code === "42P01" || code === "42704") {
    return true;
  }

  if (
    /relation ["']?(?:public\.)?Event["']? does not exist/i.test(message) ||
    /type ["']?(?:public\.)?EventStatus["']? does not exist/i.test(message) ||
    /does not exist in the current database/i.test(message)
  ) {
    return true;
  }

  return err.cause ? isMissingEventSchemaError(err.cause) : false;
}

/**
 * Ensures the "EventStatus" enum, "Event" table, and indexes exist cleanly.
 * Safe and idempotent when executed concurrently or against already-migrated databases.
 */
export async function ensureEventSchema(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    DO $$ BEGIN
      CREATE TYPE "EventStatus" AS ENUM ('PLANNING', 'UPCOMING', 'COMPLETED');
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Event" (
      "id" TEXT NOT NULL,
      "weddingId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "category" TEXT NOT NULL DEFAULT 'Wedding',
      "eventDate" TIMESTAMP(3),
      "location" TEXT,
      "status" "EventStatus" NOT NULL DEFAULT 'PLANNING',
      "notes" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Event_pkey" PRIMARY KEY ("id"),
      CONSTRAINT "Event_weddingId_fkey" FOREIGN KEY ("weddingId") REFERENCES "Wedding"("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "Event_weddingId_idx" ON "Event"("weddingId");`
  );
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "Event_eventDate_idx" ON "Event"("eventDate");`
  );
}

/**
 * Executes a Prisma event query and automatically creates the Event table/enum once
 * if the database was missing the Events schema migration.
 */
export async function withEventSchemaRecovery<T>(
  operation: () => Promise<T>,
  recover: () => Promise<void> = ensureEventSchema
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!isMissingEventSchemaError(error)) {
      throw error;
    }
    await recover();
    return operation();
  }
}
