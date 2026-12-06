import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

interface AuthShellProps {
  backHref?: string;
  backLabel?: string;
  badgeText: string;
  asideTitle: string;
  asideDescription?: string;
  asideExtras?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Unified split-panel blush shell for Login, Register, and New Wedding flows.
 */
export function AuthShell({
  backHref = "/",
  backLabel = "Kembali ke Beranda",
  badgeText,
  asideTitle,
  asideDescription,
  asideExtras,
  children,
}: AuthShellProps) {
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
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> {backLabel}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="hidden md:flex flex-col justify-between rounded-3xl bg-[#F7EFF1] border border-border p-7 tactile-card">
            <div className="space-y-3.5">
              <span className="inline-block rounded-full bg-card px-3 py-1 text-[11px] font-semibold text-primary border border-border">
                {badgeText}
              </span>
              <h2 className="font-display text-2xl font-bold text-foreground leading-snug">
                {asideTitle}
              </h2>
              {asideDescription && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {asideDescription}
                </p>
              )}
              {asideExtras}
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-[#F1D2D4] mt-6">
              <Image
                src="/images/pwa-rab-diorama.png"
                alt="Preview Wedding RAB Planner"
                width={640}
                height={480}
                className="w-full h-44 object-cover"
              />
            </div>
          </div>

          {children}
        </div>
      </div>
    </main>
  );
}
