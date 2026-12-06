import * as React from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface VendorCardProps {
  category?: string;
  name: string;
  location?: string | null;
  contractAmount?: number | null;
  paidAmount?: number;
  contractLabel?: string;
  headerActions?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const fmtIdr = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

/**
 * Tactile vendor card matching the FigCraft VendorCard component,
 * pairing a handcrafted pastel vignette medallion with contract progress and payment details.
 */
export function VendorCard({
  category = "Vendor",
  name,
  location,
  contractAmount,
  paidAmount = 0,
  contractLabel,
  headerActions,
  children,
  footer,
  className,
}: VendorCardProps) {
  const hasContract = typeof contractAmount === "number" && contractAmount > 0;
  const remaining = hasContract ? Math.max(0, contractAmount - paidAmount) : 0;
  const pct = hasContract
    ? Math.min(100, Math.round((paidAmount / contractAmount) * 100))
    : 0;

  return (
    <div
      className={cn(
        "bg-card text-card-foreground border border-border rounded-2xl tactile-card flex flex-col h-full p-5 sm:p-6 transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            aria-hidden="true"
            className="relative w-14 h-14 rounded-xl bg-[#F7EBEB] shrink-0 overflow-hidden border border-[#EADFE2]"
          >
            <div className="absolute inset-x-0 bottom-0 h-4 bg-[#F3E2D8]" />
            <div className="absolute left-3 top-2.5 w-8 h-9 rounded-t-full bg-[#E8C5CC]" />
            <div className="absolute left-1.5 top-6 w-3.5 h-3.5 rounded-full bg-[#C98A9A]" />
            <div className="absolute right-1.5 top-5 w-3 h-3 rounded-full bg-[#8D556C]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-1.5 w-2.5 h-2.5 rounded-full bg-[#F3D58D]" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-block text-[11px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full truncate max-w-full">
              {category}
            </span>
            <h3
              className="font-display text-lg sm:text-xl font-bold text-foreground truncate mt-1"
              title={name}
            >
              {name}
            </h3>
            {location && (
              <p className="text-xs text-muted-foreground truncate mt-0.5" title={location}>
                {location}
              </p>
            )}
            {contractLabel && !hasContract && (
              <p className="text-xs font-semibold text-primary mt-1.5 tabular-nums">
                {contractLabel}
              </p>
            )}
          </div>
        </div>

        {headerActions && <div className="shrink-0">{headerActions}</div>}
      </div>

      {hasContract && (
        <div className="rounded-xl bg-muted/55 border border-border/80 p-3 mb-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-muted-foreground">
              Terbayar <strong className="text-foreground">{fmtIdr(paidAmount)}</strong>
            </span>
            <span className="font-semibold text-primary">{pct}%</span>
          </div>
          <Progress value={pct} className="h-1.5 bg-muted" />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>Kontrak {fmtIdr(contractAmount)}</span>
            <span>Sisa {fmtIdr(remaining)}</span>
          </div>
        </div>
      )}

      {children && <div className="flex-1 flex flex-col">{children}</div>}
      {footer && <div className="mt-4 pt-2">{footer}</div>}
    </div>
  );
}
