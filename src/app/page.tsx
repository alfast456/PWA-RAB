import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  CalendarClock,
  Users,
  WifiOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const FEATURES = [
  {
    title: "RAB Rupiah Terstruktur",
    desc: "Pantau rencana vs realisasi per kategori lengkap dengan grafik alokasi dan export CSV/PDF.",
    icon: Wallet,
    bg: "bg-[#F4E7EC]",
    fg: "text-primary",
  },
  {
    title: "Vendor & Jatuh Tempo DP",
    desc: "Catat kontrak vendor, cicilan, hingga pelunasan agar tidak ada tagihan yang terlewat.",
    icon: CalendarClock,
    bg: "bg-[#FAF0DF]",
    fg: "text-[#8F651D]",
  },
  {
    title: "Kolaborasi Berdua",
    desc: "Satu workspace terisolasi untuk pasangan calon pengantin dengan checklist dan jadwal acara.",
    icon: Users,
    bg: "bg-[#E9F0E6]",
    fg: "text-[#526C49]",
  },
  {
    title: "Installable & Offline PWA",
    desc: "Bisa dipasang di home screen HP dan tetap terbaca saat survei venue dengan sinyal lemah.",
    icon: WifiOff,
    bg: "bg-[#E9EEF4]",
    fg: "text-[#4C6885]",
  },
];

export const dynamic = "force-dynamic";

export default async function Home() {
  let session = null;
  if (process.env.NEXTAUTH_SECRET) {
    try {
      session = await getServerSession(authOptions);
    } catch {
      session = null;
    }
  }

  if (session?.user?.id) {
    redirect("/wedding");
  }

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#F1D2D4]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-28 w-96 h-96 rounded-full bg-[#C98A9A]/20 blur-3xl"
      />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 md:px-8 py-5 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/icons/icon-192x192.png"
            alt="Wedding RAB Planner"
            width={36}
            height={36}
            className="rounded-xl border border-border"
          />
          <span className="font-display font-bold text-lg sm:text-xl text-foreground">
            Wedding RAB
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Button variant="ghost" asChild className="h-10 rounded-xl px-4">
            <Link href="/login">Masuk</Link>
          </Button>
          <Button asChild className="h-10 rounded-xl px-5">
            <Link href="/register">Daftar Gratis</Link>
          </Button>
        </div>
      </header>

      {/* Editorial Hero + 3D Diorama Showcase */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-8 md:py-14 space-y-14">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-3.5 py-1.5 text-xs font-semibold text-primary tactile-card">
              Invitation Ledger • PWA Pernikahan
            </span>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-foreground">
              Rencanakan Anggaran Pernikahan Tanpa Drama
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
              Satu buku besar digital yang hangat dan presisi untuk mencatat RAB
              dalam Rupiah, memantau DP vendor, menyusun rangkaian acara, dan
              berbagi tugas persiapan bersama pasangan.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild size="lg" className="h-12 rounded-2xl px-7">
                <Link href="/register">
                  Mulai Susun RAB <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button
                variant="outline"
                asChild
                size="lg"
                className="h-12 rounded-2xl px-7 bg-card"
              >
                <Link href="/login">Sudah Punya Akun</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground pt-1">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                Format Rupiah &amp; Export CSV/PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-secondary" />
                Workspace Terisolasi per Pasangan
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-card border border-border p-3 sm:p-4 tactile-card">
              <div className="relative overflow-hidden rounded-2xl bg-[#F1D2D4]">
                <Image
                  src="/images/pwa-rab-diorama.png"
                  alt="Preview tampilan Wedding RAB Planner dalam gaya diorama taktil"
                  width={1200}
                  height={900}
                  priority
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="space-y-5 pb-6">
          <div className="border-b border-accent/60 pb-2.5 flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Dirancang untuk Persiapan Sehari-hari
            </h2>
            <span className="hidden sm:inline text-xs text-muted-foreground">
              Mobile-first • Satu Tangan
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-card border border-border p-5 tactile-card space-y-3"
                >
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center ${feat.bg} ${feat.fg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/80 bg-card/50 py-5 px-4 md:px-8 text-center text-xs text-muted-foreground">
        Wedding RAB Planner — Invitation Ledger untuk calon pengantin.
      </footer>
    </div>
  );
}
