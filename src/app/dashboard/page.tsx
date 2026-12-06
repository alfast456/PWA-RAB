"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <Card className="max-w-md w-full text-center rounded-3xl tactile-card">
        <CardContent className="p-8 space-y-5">
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Selamat datang. Pilih atau buat wedding baru di bawah.
          </p>
          <Button asChild className="h-11 rounded-xl px-6">
            <Link href="/wedding/new">Buat Wedding Baru</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}