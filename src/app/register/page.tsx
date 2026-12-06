"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.error?.message || "Pendaftaran gagal";
      setError(msg);
      toast.error(msg);
      setLoading(false);
    } else {
      toast.success("Akun berhasil dibuat");
      router.push("/login?registered=true");
    }
  };

  return (
    <main className="relative flex-1 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F1D2D4]/70 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#C98A9A]/25 blur-2xl"
      />

      <div className="relative z-10 w-full max-w-4xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="hidden md:flex flex-col justify-between rounded-3xl bg-[#F7EFF1] border border-border p-7 tactile-card">
            <div className="space-y-4">
              <span className="inline-block rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-primary border border-border">
                Gratis untuk Pasangan
              </span>
              <h2 className="font-display text-2xl font-bold text-foreground leading-snug">
                Mulai susun rencana anggaran pernikahan dalam hitungan menit.
              </h2>
              <ul className="space-y-2.5 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  Template kategori RAB siap pakai
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  Pengingat DP &amp; jatuh tempo vendor
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                  Undang pasangan lewat email
                </li>
              </ul>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-[#F1D2D4] mt-6">
              <Image
                src="/images/pwa-rab-diorama.png"
                alt="Preview Wedding RAB Planner"
                width={640}
                height={480}
                className="w-full h-40 object-cover"
              />
            </div>
          </div>

          <Card className="rounded-3xl tactile-card w-full">
            <form onSubmit={handleSubmit}>
              <CardHeader className="space-y-1.5 pb-4">
                <span className="text-[11px] font-semibold tracking-widest uppercase text-primary">
                  Wedding RAB Planner
                </span>
                <CardTitle className="font-display text-2xl sm:text-3xl">
                  Buat Akun Baru
                </CardTitle>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Daftar sekali, lalu buat workspace pernikahan Anda
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <div className="rounded-xl bg-destructive/10 border border-destructive/30 px-3.5 py-2.5 text-destructive text-xs font-medium">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="h-11 rounded-xl bg-background"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi@email.com"
                    className="h-11 rounded-xl bg-background"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="h-11 rounded-xl bg-background"
                    minLength={8}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4 pt-2">
                <Button type="submit" className="w-full h-11 rounded-xl" disabled={loading}>
                  {loading ? "Memproses..." : "Daftar"}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  Sudah punya akun?{" "}
                  <Link href="/login" className="text-primary font-semibold hover:underline">
                    Masuk di sini
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </main>
  );
}
