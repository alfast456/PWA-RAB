import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { withEventSchemaRecovery } from "@/lib/ensure-event-table";
import { assertWeddingMember } from "@/lib/tenant-guard";
import { eventUpdateSchema } from "@/lib/validators/event";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; eventId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Silakan login terlebih dahulu" } },
        { status: 401 }
      );
    }

    const { id, eventId } = await params;
    await assertWeddingMember(session.user.id, id);

    const existing = await withEventSchemaRecovery(() =>
      prisma.event.findFirst({ where: { id: eventId } })
    );
    if (!existing || existing.weddingId !== id) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Acara tidak ditemukan" } },
        { status: 404 }
      );
    }

    const body = await request.json();
    const parsed = eventUpdateSchema.parse(body);

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: {
        ...(parsed.title !== undefined && { title: parsed.title }),
        ...(parsed.category !== undefined && { category: parsed.category }),
        ...(parsed.eventDate !== undefined && {
          eventDate: parsed.eventDate ? new Date(parsed.eventDate) : null,
        }),
        ...(parsed.location !== undefined && { location: parsed.location }),
        ...(parsed.status !== undefined && { status: parsed.status }),
        ...(parsed.notes !== undefined && { notes: parsed.notes }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Anda bukan member wedding ini" } },
        { status: 403 }
      );
    }

    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Data tidak valid" } },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan server" } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; eventId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: { code: "UNAUTHORIZED", message: "Silakan login terlebih dahulu" } },
        { status: 401 }
      );
    }

    const { id, eventId } = await params;
    await assertWeddingMember(session.user.id, id);

    const existing = await withEventSchemaRecovery(() =>
      prisma.event.findFirst({ where: { id: eventId } })
    );
    if (!existing || existing.weddingId !== id) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Acara tidak ditemukan" } },
        { status: 404 }
      );
    }

    await prisma.event.delete({ where: { id: eventId } });
    return NextResponse.json({ message: "Acara berhasil dihapus" });
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Anda bukan member wedding ini" } },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan server" } },
      { status: 500 }
    );
  }
}
