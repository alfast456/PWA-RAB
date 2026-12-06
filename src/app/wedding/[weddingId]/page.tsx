"use client";

import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { LedgerRow } from "@/components/wedding/ledger-row";
import { StatusBadge } from "@/components/wedding/status-badge";
import { SectionHeading } from "@/components/wedding/section-heading";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import {
  CheckCircle2,
  Wallet,
  CalendarClock,
  TrendingUp,
  Store,
  CheckSquare,
  Users,
  CalendarDays,
  Pencil,
  Save,
} from "lucide-react";

interface Summary {
  totalBudget: number;
  totalActual: number;
  remaining: number;
  categoriesOverBudget: string[];
  upcomingPayments: { vendorName: string; amount: number; dueDate: string }[];
  taskProgress: { total: number; selesai: number };
}

interface WeddingInfo {
  id: string;
  name: string;
  weddingDate?: string | null;
  members?: { id: string }[];
}

const fmt = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const fmtCompact = (amount: number) => {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".0", "")}M`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(".0", "")}jt`;
  }
  return fmt(amount);
};

function getCountdownParts(dateStr?: string | null) {
  if (!dateStr) return null;
  const target = new Date(dateStr).getTime();
  const diff = Math.max(0, target - Date.now());
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const totalDays = Math.floor(totalHours / 24);
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  const hours = totalHours % 24;
  return { weeks, days, hours, isPast: target <= Date.now() };
}

export default function WeddingDashboardPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data: summary, isLoading: loading } = useSWR<Summary>(
    `/api/wedding/${weddingId}/summary`,
    fetcher
  );
  const { data: wedding, mutate: mutateWedding } = useSWR<WeddingInfo>(
    `/api/wedding/${weddingId}`,
    fetcher
  );

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");
  const [savingWedding, setSavingWedding] = useState(false);

  const openEditWedding = () => {
    setEditName(wedding?.name ?? "");
    setEditDate(
      wedding?.weddingDate
        ? new Date(wedding.weddingDate).toISOString().split("T")[0]
        : ""
    );
    setEditOpen(true);
  };

  const saveWeddingInfo = async () => {
    setSavingWedding(true);
    try {
      const res = await fetch(`/api/wedding/${weddingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          weddingDate: editDate || null,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        mutateWedding(wedding ? { ...wedding, ...updated } : updated, false);
        toast.success("Info pernikahan diperbarui");
        setEditOpen(false);
      } else {
        toast.error("Gagal menyimpan info pernikahan");
      }
    } finally {
      setSavingWedding(false);
    }
  };

  if (loading) {
    return <PageSkeleton variant="overview" />;
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center p-6 text-destructive">
        Gagal memuat ringkasan
      </div>
    );
  }

  const isOverBudget = summary.remaining < 0;
  const taskPct =
    summary.taskProgress.total > 0
      ? Math.round((summary.taskProgress.selesai / summary.taskProgress.total) * 100)
      : 0;
  const budgetUsedPct =
    summary.totalBudget > 0
      ? Math.round((summary.totalActual / summary.totalBudget) * 100)
      : 0;
  const countdown = getCountdownParts(wedding?.weddingDate);

  const formattedDate = wedding?.weddingDate
    ? new Date(wedding.weddingDate).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Tanggal pernikahan belum diatur";

  const quickLinks = [
    {
      href: `/wedding/${weddingId}/rab`,
      title: "RAB Anggaran",
      sub: fmtCompact(summary.totalBudget),
      icon: Wallet,
    },
    {
      href: `/wedding/${weddingId}/checklist`,
      title: "Checklist Tugas",
      sub: `${summary.taskProgress.selesai}/${summary.taskProgress.total} Tugas`,
      icon: CheckSquare,
    },
    {
      href: `/wedding/${weddingId}/vendors`,
      title: "Daftar Vendor",
      sub: `${summary.upcomingPayments.length} Tagihan Dekat`,
      icon: Store,
    },
    {
      href: `/wedding/${weddingId}/events`,
      title: "Acara Pernikahan",
      sub: "Lamaran, Akad & Resepsi",
      icon: CalendarDays,
    },
    {
      href: `/wedding/${weddingId}/members`,
      title: "Kolaborasi Partner",
      sub: `${wedding?.members?.length ?? 1} Anggota Aktif`,
      icon: Users,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-6">
      <div className="hidden md:block">
        <SectionHeading title="Ringkasan" />
      </div>

      {/* Tactile Hero Wedding Date & Countdown Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#48524B] text-white p-5 sm:p-7 tactile-card">
        <div
          aria-hidden="true"
          className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#C98A9A]/25"
        />
        <div
          aria-hidden="true"
          className="absolute right-8 -bottom-10 w-32 h-32 rounded-full bg-[#F3D58D]/25"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-wider text-white/80">
              {wedding?.name || "Menuju Hari Bahagia"}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold">
              {formattedDate}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {countdown && (
              <div className="inline-flex items-center gap-3 rounded-2xl bg-[#2A2729]/90 px-4 py-2.5 text-xs font-semibold tracking-wide tabular-nums border border-white/10">
                {countdown.isPast ? (
                  <span>Hari H Telah Tiba</span>
                ) : (
                  <>
                    <span>{countdown.weeks} MINGGU</span>
                    <span className="text-white/40">•</span>
                    <span>{countdown.days} HARI</span>
                    <span className="text-white/40">•</span>
                    <span>{countdown.hours} JAM</span>
                  </>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={openEditWedding}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 hover:bg-white/25 px-3.5 py-2.5 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              {countdown ? "Edit Info" : "Atur Tanggal"}
            </button>
          </div>
        </div>
      </div>

      {/* 2x2 Tactile Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#E9F0E6] text-[#526C49] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-foreground">Tugas Selesai</p>
            <p className="font-display text-2xl font-bold text-primary tabular-nums">
              {taskPct}%
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {summary.taskProgress.selesai}/{summary.taskProgress.total} Tugas Selesai
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#F4E7EC] text-primary flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-foreground">Total Budget</p>
            <p
              className="font-display text-2xl font-bold text-primary tabular-nums truncate"
              title={fmt(summary.totalBudget)}
            >
              {fmtCompact(summary.totalBudget)}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums truncate">
              Sisa {fmtCompact(summary.remaining)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#FAF0DF] text-[#9A6F22] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-foreground">Terpakai</p>
            <p
              className="font-display text-2xl font-bold text-primary tabular-nums truncate"
              title={fmt(summary.totalActual)}
            >
              {fmtCompact(summary.totalActual)}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {budgetUsedPct}% dari total RAB
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="w-8 h-8 rounded-full bg-[#E9EEF4] text-[#4C6885] flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
            <p className="text-xs font-semibold text-foreground">Jatuh Tempo</p>
            <p className="font-display text-2xl font-bold text-primary tabular-nums">
              {summary.upcomingPayments.length} Tagihan
            </p>
            <p className="text-[11px] text-muted-foreground">
              Dalam 7 hari ke depan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Continue Planning Quick Links */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Lanjut Merencanakan
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl bg-muted/70 hover:bg-muted border border-border p-4 transition-colors flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate tabular-nums">
                    {item.sub}
                  </p>
                </div>
                <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Detailed Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 rounded-2xl tactile-card">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="font-display text-xl">
                Ringkasan Budget
              </CardTitle>
              <StatusBadge variant={isOverBudget ? "over" : "aman"} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <div className="text-xs text-muted-foreground">Total Budget</div>
                <div className="font-display text-xl tabular-nums mt-1">
                  {fmt(summary.totalBudget)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Total Aktual</div>
                <div className="font-display text-xl tabular-nums mt-1">
                  {fmt(summary.totalActual)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Sisa</div>
                <div className="font-display text-xl tabular-nums mt-1">
                  {fmt(summary.remaining)}
                </div>
              </div>
            </div>
            <Progress value={Math.min(100, budgetUsedPct)} className="h-2.5 bg-muted" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card">
          <CardHeader>
            <CardTitle className="font-display text-xl">
              Kategori Over Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.categoriesOverBudget.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Semua kategori masih dalam batas budget.
              </p>
            ) : (
              <div className="space-y-2">
                {summary.categoriesOverBudget.map((cat, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <span className="text-sm truncate">{cat}</span>
                    <StatusBadge variant="over" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 rounded-2xl tactile-card">
          <CardHeader>
            <CardTitle className="font-display text-xl">
              Pembayaran Mendatang (7 Hari)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summary.upcomingPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Tidak ada pembayaran mendatang.
              </p>
            ) : (
              <div className="space-y-1">
                {summary.upcomingPayments.map((p, idx) => {
                  const isPast = p.dueDate && new Date(p.dueDate) < new Date();
                  return (
                    <LedgerRow
                      key={idx}
                      label={p.vendorName}
                      sublabel={
                        p.dueDate
                          ? new Date(p.dueDate).toLocaleDateString("id-ID")
                          : undefined
                      }
                      value={fmt(p.amount)}
                    >
                      <StatusBadge
                        variant={isPast ? "overdue" : "jatuh-tempo"}
                      />
                    </LedgerRow>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl flex flex-col p-0">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>Edit Info Pernikahan</SheetTitle>
            <SheetDescription>
              Perbarui nama wedding dan tanggal hari H untuk countdown.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto flex-1 p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wName">Nama Wedding</Label>
              <Input
                id="wName"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wDate">Tanggal Pernikahan</Label>
              <Input
                id="wDate"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </div>
          </div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
            <Button
              size="lg"
              className="w-full h-11 rounded-xl"
              onClick={saveWeddingInfo}
              disabled={savingWedding || !editName.trim()}
            >
              <Save className="mr-2 h-4 w-4" />
              {savingWedding ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
