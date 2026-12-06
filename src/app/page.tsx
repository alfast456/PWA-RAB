import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Card, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    redirect("/wedding");
  }

  return (
    <main className="relative flex-1 flex items-center justify-center p-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#F1D2D4]/70 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-[#C98A9A]/25 blur-2xl"
      />
      <Card className="relative max-w-md w-full text-center rounded-3xl tactile-card p-2">
        <CardHeader className="space-y-2">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-primary">
            Invitation Ledger
          </span>
          <CardTitle className="font-display text-3xl">Wedding RAB Planner</CardTitle>
          <CardDescription>
            Rencana Anggaran Biaya Pernikahan untuk wedding planner kalian bersama.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex gap-3 justify-center">
          <Button asChild className="h-11 rounded-xl px-6">
            <Link href="/login">Masuk</Link>
          </Button>
          <Button variant="outline" asChild className="h-11 rounded-xl px-6">
            <Link href="/register">Daftar</Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
