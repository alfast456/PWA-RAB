"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Home,
  Wallet,
  Store,
  CheckSquare,
  CalendarDays,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WeddingNavProps {
  weddingId: string;
  weddingName: string;
}

const getNavItems = (weddingId: string) => [
  {
    href: `/wedding/${weddingId}`,
    label: "Ringkasan",
    icon: Home,
    exact: true,
  },
  {
    href: `/wedding/${weddingId}/rab`,
    label: "Anggaran RAB",
    icon: Wallet,
  },
  {
    href: `/wedding/${weddingId}/vendors`,
    label: "Daftar Vendor",
    icon: Store,
  },
  {
    href: `/wedding/${weddingId}/checklist`,
    label: "Checklist",
    icon: CheckSquare,
  },
  {
    href: `/wedding/${weddingId}/events`,
    label: "Acara",
    icon: CalendarDays,
  },
  {
    href: `/wedding/${weddingId}/members`,
    label: "Partner",
    icon: Users,
  },
];

export function WeddingSidebar({ weddingId, weddingName }: WeddingNavProps) {
  const pathname = usePathname();
  const items = getNavItems(weddingId);

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card/60 print:hidden">
      <div className="p-6 border-b flex flex-col gap-2">
        <Link
          href="/wedding"
          className="text-xs inline-flex items-center text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" /> Kembali ke Wedding Saya
        </Link>
        <h2
          className="font-display font-bold text-lg text-foreground truncate"
          title={weddingName}
        >
          {weddingName}
        </h2>
      </div>
      <nav className="flex-1 p-4 space-y-1.5">
        {items.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function WeddingMobileHeader({
  weddingId,
  weddingName,
}: WeddingNavProps) {
  const pathname = usePathname();
  const items = getNavItems(weddingId);
  const current =
    items.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    ) ?? items[0];

  return (
    <header className="md:hidden sticky top-0 z-20 bg-card border-b border-border px-4 py-2.5 flex items-center justify-between gap-3 print:hidden">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href="/wedding"
          aria-label="Kembali ke daftar wedding"
          className="min-w-11 min-h-11 rounded-xl bg-muted/70 flex items-center justify-center text-foreground hover:text-primary shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <p className="font-display font-bold text-base leading-tight truncate text-foreground">
            {current.label}
          </p>
          <p className="text-[11px] text-muted-foreground truncate" title={weddingName}>
            {weddingName}
          </p>
        </div>
      </div>

      <Link
        href={`/wedding/${weddingId}/events`}
        className={cn(
          "min-h-11 px-3.5 rounded-full text-xs font-medium border shrink-0 inline-flex items-center transition-colors",
          pathname.startsWith(`/wedding/${weddingId}/events`)
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-muted/60 text-foreground border-border"
        )}
      >
        Acara
      </Link>
    </header>
  );
}
