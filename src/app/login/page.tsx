"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/wedding/auth-shell";
import { CheckCircle2 } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "true";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("Email atau password salah");
      toast.error("Email atau password salah");
      setLoading(false);
    } else {
      toast.success("Berhasil masuk");
      window.location.href = "/wedding";
    }
  };

  return (
    <Card className="rounded-3xl tactile-card w-full">
      <form onSubmit={handleSubmit}>
        <CardHeader className="space-y-1.5 pb-4">
          <span className="text-[11px] font-semibold tracking-widest uppercase text-primary">
            Wedding RAB Planner
          </span>
          <CardTitle className="font-display text-2xl sm:text-3xl">
            Masuk ke Akun
          </CardTitle>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Kelola anggaran &amp; persiapan pernikahan bersama pasangan
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {justRegistered && !error && (
            <div className="flex items-center gap-2 rounded-xl bg-[#E9F0E6] border border-[#93A587]/40 px-3.5 py-2.5 text-xs font-medium text-[#526C49]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Akun berhasil dibuat! Silakan masuk untuk melanjutkan.</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/30 px-3.5 py-2.5 text-destructive text-xs font-medium">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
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
              placeholder="••••••••"
              className="h-11 rounded-xl bg-background"
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-2">
          <Button type="submit" className="w-full h-11 rounded-xl" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link href="/register" className="text-primary font-semibold hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      badgeText="Invitation Ledger"
      asideTitle="Catat setiap rupiah & jadwal vendor dengan tenang."
      asideDescription="Data pernikahan Anda terisolasi aman dan selalu sinkron antara kedua calon pengantin."
    >
      <Suspense fallback={<div className="rounded-3xl bg-card border border-border p-8" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
