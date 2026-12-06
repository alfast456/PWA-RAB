"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";

const NAME_PRESETS = [
  "Pernikahan Budi & Siti",
  "Walimatul Ursy Ahmad & Aisyah",
  "The Wedding of Raka & Nadya",
];

export default function NewWeddingPage() {
  const [name, setName] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/wedding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, weddingDate }),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.error?.message || "Gagal membuat wedding";
      setError(msg);
      toast.error(msg);
      setLoading(false);
    } else {
      toast.success("Workspace wedding berhasil dibuat");
      router.push(`/wedding/${data.id}`);
    }
  };

  return (
    <main className="relative flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F1D2D4]/70 blur-2xl"
      />
      <div className="relative z-10 w-full max-w-md space-y-4">
        <Link
          href="/wedding"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Wedding Saya
        </Link>

        <Card className="w-full rounded-3xl tactile-card">
          <form onSubmit={handleSubmit}>
            <CardHeader className="space-y-1.5">
              <span className="text-[11px] font-semibold tracking-widest uppercase text-primary">
                Workspace Baru
              </span>
              <CardTitle className="font-display text-2xl sm:text-3xl">
                Buat Wedding Baru
              </CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Isi nama acara dan perkiraan tanggal untuk mengaktifkan countdown.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/30 px-3.5 py-2.5 text-destructive text-xs font-medium">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="name">Nama Wedding</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Pernikahan Budi & Siti"
                  className="h-11 rounded-xl bg-background"
                  required
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {NAME_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setName(preset)}
                      className="inline-flex items-center gap-1 rounded-full bg-muted/70 hover:bg-muted px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-primary" />
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="weddingDate">Tanggal Pernikahan (Opsional)</Label>
                <Input
                  id="weddingDate"
                  type="date"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="h-11 rounded-xl bg-background"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full h-11 rounded-xl" disabled={loading}>
                {loading ? "Menyimpan..." : "Buat Wedding"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
