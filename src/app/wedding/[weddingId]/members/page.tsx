"use client";

import { useState, use } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Users, UserPlus } from "lucide-react";
import { fetcher } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyStateCard } from "@/components/wedding/empty-state-card";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { SectionHeading } from "@/components/wedding/section-heading";
import { StatusBadge } from "@/components/wedding/status-badge";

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
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsInviting(true);

    try {
      const res = await fetch(`/api/wedding/${weddingId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error?.message || "Gagal mengundang partner";
        setError(msg);
        toast.error(msg);
      } else {
        setSuccess("Partner berhasil diundang ke workspace");
        toast.success("Partner berhasil diundang ke workspace");
        setEmail("");
        mutate([...members, data], false);
      }
    } finally {
      setIsInviting(false);
    }
  };

  if (loading) {
    return <PageSkeleton variant="list" className="max-w-lg" />;
  }

  return (
    <div className="max-w-lg mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-6">
      <div className="hidden md:block">
        <SectionHeading
          title="Kolaborasi Partner"
          value={`${members.length} anggota`}
          className="mb-0"
        />
      </div>

      <Card className="rounded-2xl tactile-card">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F4E7EC] text-primary flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">Undang Partner</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Ajak pasangan agar bisa mencatat &amp; memantau RAB bersama.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={handleInvite} className="space-y-2">
            <Label htmlFor="inviteEmail">Email Partner</Label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                id="inviteEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@email.com"
                className="flex-1 h-11 rounded-xl"
                disabled={isInviting}
                required
              />
              <Button
                type="submit"
                disabled={isInviting}
                className="h-11 rounded-xl px-6 motion-safe:transition-transform active:scale-[0.98]"
              >
                {isInviting ? "Mengundang..." : "Undang"}
              </Button>
            </div>
          </form>
          {error && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-3 py-2 text-destructive text-xs">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl bg-secondary/10 border border-secondary/20 px-3 py-2 text-secondary text-xs font-medium">
              {success}
            </div>
          )}
        </CardContent>
      </Card>

      {members.length === 0 ? (
        <EmptyStateCard
          icon={<Users className="w-6 h-6" />}
          title="Belum ada anggota"
          description="Undang pasangan atau koordinator acara agar semua perubahan RAB langsung tersinkronisasi."
        />
      ) : (
        <Card className="rounded-2xl tactile-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-display">
              Daftar Anggota ({members.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-0">
              {members.map((m, i) => (
                <div key={m.id}>
                  {i > 0 && <Separator />}
                  <div className="flex items-center justify-between py-3 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          m.role === "OWNER"
                            ? "bg-primary text-primary-foreground"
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
                    <StatusBadge
                      variant={m.role === "OWNER" ? "lunas" : "sedang"}
                      label={m.role === "OWNER" ? "Pemilik" : "Partner"}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
