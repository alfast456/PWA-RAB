"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/utils";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { LogOut, Plus, ArrowRight, Calendar, Heart } from "lucide-react";

interface Wedding {
  id: string;
  name: string;
  weddingDate?: string | null;
  _count?: {
    categories: number;
    vendors: number;
    tasks: number;
    members: number;
  };
}

function getDaysBadge(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const diffDays = Math.ceil(
    (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return "Hari H";
  return `H-${diffDays} Hari`;
}

export default function WeddingListPage() {
  const { data: weddingsData, isLoading: loading } = useSWR("/api/wedding", fetcher);
  const weddings: Wedding[] = Array.isArray(weddingsData) ? weddingsData : [];

  if (loading) {
    return <PageSkeleton variant="cards" />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-accent/50 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Wedding RAB Planner
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">
            Wedding Saya
          </h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="h-11 rounded-xl bg-card"
            onClick={() => signOut({ callbackUrl: window.location.origin + "/login" })}
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
          <Button asChild className="h-11 rounded-xl">
            <Link href="/wedding/new">
              <Plus className="w-4 h-4 mr-2" /> Buat Wedding
            </Link>
          </Button>
        </div>
      </div>

      {weddings.length === 0 ? (
        <Card className="rounded-3xl tactile-card">
          <CardContent className="p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F4E7EC] text-primary mx-auto flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold">
                Belum ada workspace wedding
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Buat workspace pernikahan pertama Anda untuk mulai mencatat RAB,
                vendor, dan checklist bersama pasangan.
              </p>
            </div>
            <Button asChild className="h-11 rounded-xl px-6">
              <Link href="/wedding/new">
                <Plus className="w-4 h-4 mr-2" /> Buat Wedding Pertama
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {weddings.map((wedding) => {
            const countdownBadge = getDaysBadge(wedding.weddingDate);
            return (
              <Link key={wedding.id} href={`/wedding/${wedding.id}`}>
                <Card className="rounded-2xl tactile-card hover:border-primary/50 transition-all cursor-pointer h-full">
                  <CardHeader className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="font-display text-xl font-bold truncate">
                          {wedding.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-1 inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          {wedding.weddingDate
                            ? new Date(wedding.weddingDate).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })
                            : "Tanggal belum diatur"}
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-primary shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {countdownBadge && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#2A2729] text-white tabular-nums">
                          {countdownBadge}
                        </span>
                      )}
                      {wedding._count && (
                        <>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-foreground">
                            {wedding._count.categories} Kategori
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-foreground">
                            {wedding._count.vendors} Vendor
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-foreground">
                            {wedding._count.tasks} Tugas
                          </span>
                        </>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
