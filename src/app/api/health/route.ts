import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const checkDb = request.nextUrl.searchParams.get("checkDb") === "1";

  let database: "connected" | "unavailable" | "configured" | "not-configured" =
    hasDatabaseUrl ? "configured" : "not-configured";

  if (checkDb && hasDatabaseUrl) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "connected";
    } catch {
      database = "unavailable";
    }
  }

  return NextResponse.json(
    {
      ok: database !== "unavailable",
      service: "wedding-rab",
      database,
      timestamp: new Date().toISOString(),
    },
    { status: database === "unavailable" ? 503 : 200 }
  );
}
