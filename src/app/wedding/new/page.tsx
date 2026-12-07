"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/wedding/auth-shell";
import { Sparkles } from "lucide-react";

const NAME_PRESETS = [
  "Pernikahan Arif & Nadia",
  "Walimatul Ursy Ahmad & Aisyah",
  "Resepsi Raka & Laras",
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
    <AuthShell
      backHref="/wedding"
      backLabel="Kembali ke Wedding Saya"
      badgeText="Workspace Baru"
      asideTitle="Siapkan satu ruang khusus untuk hari bahagia Anda."
      asideDescription="Setelah dibuat, Anda dapat langsung mengundang pasangan, menyusun RAB Rupiah, dan memantau pembayaran vendor."
    >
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
                placeholder="Misal: Pernikahan Anda & Pasangan"
                className="h-11 rounded-xl bg-background"
                required
              />
              <div className="flex flex-wrap gap-2 pt-1.5">
                {NAME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setName(preset)}
                    className="min-h-11 inline-flex items-center gap-1.5 rounded-full bg-muted/70 hover:bg-muted border border-input px-3.5 py-2 text-xs text-foreground transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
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
    </AuthShell>
  );
}
