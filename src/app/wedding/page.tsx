"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/utils";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, Plus, ArrowRight } from "lucide-react";

interface Wedding {
  id: string;
  name: string;
  weddingDate?: string | null;
}

export default function WeddingListPage() {
  const { data: weddingsData, isLoading: loading } = useSWR("/api/wedding", fetcher);
  const weddings: Wedding[] = Array.isArray(weddingsData) ? weddingsData : [];

  if (loading) return <div className="p-6 text-muted-foreground">Memuat...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Wedding RAB Planner
          </p>
          <h1 className="text-2xl sm:text-3xl font-display">Wedding Saya</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="h-11 rounded-xl"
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
        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-8 text-center text-muted-foreground">
            Belum ada wedding. Buat wedding pertama Anda!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {weddings.map((wedding) => (
            <Link key={wedding.id} href={`/wedding/${wedding.id}`}>
              <Card className="rounded-2xl tactile-card hover:border-primary/50 transition-all cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="font-display text-xl truncate">
                      {wedding.name}
                    </CardTitle>
                    {wedding.weddingDate ? (
                      <p className="text-sm text-muted-foreground mt-1">
                        {new Date(wedding.weddingDate).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">
                        Tanggal belum diatur
                      </p>
                    )}
                  </div>
                  <span className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-primary shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
