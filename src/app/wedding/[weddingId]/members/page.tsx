"use client";

import { useState, use } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PageSkeleton } from "@/components/wedding/page-skeleton";

interface Member {
  id: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
  role: string;
}

export default function MembersPage({ params }: { params: Promise<{ weddingId: string }> }) {
  const { weddingId } = use(params);
  const { data: membersData, isLoading: loading, mutate } = useSWR(
    `/api/wedding/${weddingId}/members`,
    fetcher
  );
  const members: Member[] = Array.isArray(membersData) ? membersData : [];

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const res = await fetch(`/api/wedding/${weddingId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg = data.error?.message || "Gagal mengundang";
      setError(msg);
      toast.error(msg);
    } else {
      setSuccess("Partner berhasil diundang");
      toast.success("Partner berhasil diundang");
      setEmail("");
      mutate([...members, data], false);
    }
  };

  if (loading) {
    return <PageSkeleton variant="list" className="max-w-lg" />;
  }

  return (
    <div className="max-w-lg mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-6">
      <h2 className="hidden md:block text-2xl font-display">Kolaborasi Partner</h2>

      <Card className="rounded-2xl tactile-card">
        <CardHeader>
          <CardTitle className="text-lg font-display">Undang Partner</CardTitle>
          <p className="text-xs text-muted-foreground">
            Ajak pasangan agar bisa mencatat &amp; memantau RAB bersama.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-2.5">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email partner"
              className="flex-1 h-11 rounded-xl"
              required
            />
            <Button type="submit" className="h-11 rounded-xl px-6">
              Undang
            </Button>
          </form>
          {error && <div className="text-destructive text-sm">{error}</div>}
          {success && <div className="text-sm text-secondary font-medium">{success}</div>}
        </CardContent>
      </Card>

      <Card className="rounded-2xl tactile-card">
        <CardHeader>
          <CardTitle className="text-lg font-display">Daftar Anggota</CardTitle>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <p className="text-muted-foreground text-sm">Belum ada anggota.</p>
          ) : (
            <div className="space-y-0">
              {members.map((m, i) => (
                <div key={m.id}>
                  {i > 0 && <Separator />}
                  <div className="flex items-center justify-between py-3 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          m.role === "OWNER"
                            ? "bg-primary text-white"
                            : "bg-[#F1D2D4] text-[#2A2729]"
                        }`}
                      >
                        {m.user.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{m.user.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{m.user.email}</div>
                      </div>
                    </div>
                    <Badge
                      variant={m.role === "OWNER" ? "default" : "secondary"}
                      className={
                        m.role === "OWNER"
                          ? "bg-[#2A2729] text-white rounded-lg"
                          : "bg-secondary/15 text-secondary border border-secondary/30 rounded-lg"
                      }
                    >
                      {m.role}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
