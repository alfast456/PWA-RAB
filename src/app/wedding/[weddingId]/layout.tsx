import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { assertWeddingMember } from "@/lib/tenant-guard";
import { BottomNav } from "@/components/wedding/bottom-nav";
import {
  WeddingSidebar,
  WeddingMobileHeader,
} from "@/components/wedding/wedding-nav-shell";

export default async function WeddingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ weddingId: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { weddingId } = await params;

  try {
    await assertWeddingMember(session.user.id, weddingId);
  } catch {
    redirect("/wedding");
  }

  const wedding = await prisma.wedding.findUnique({
    where: { id: weddingId },
    select: { id: true, name: true, weddingDate: true },
  });

  if (!wedding) {
    notFound();
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <WeddingSidebar weddingId={weddingId} weddingName={wedding.name} />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8 relative">
        <WeddingMobileHeader weddingId={weddingId} weddingName={wedding.name} />
        {children}
      </main>

      <div className="md:hidden print:hidden">
        <BottomNav weddingId={weddingId} />
      </div>
    </div>
  );
}
