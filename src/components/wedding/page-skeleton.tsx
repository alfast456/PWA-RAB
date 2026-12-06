import { cn } from "@/lib/utils";

interface PageSkeletonProps {
  variant?: "overview" | "cards" | "list";
  className?: string;
}

/**
 * Tactile pastel skeleton loader matching the Invitation Ledger card layouts.
 */
export function PageSkeleton({
  variant = "cards",
  className,
}: PageSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat halaman"
      className={cn(
        "max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-5 animate-pulse",
        className
      )}
    >
      <div className="h-7 w-44 rounded-xl bg-muted" />

      {variant === "overview" && (
        <>
          <div className="h-32 w-full rounded-3xl bg-muted/90" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-2xl bg-card border border-border p-4 space-y-3">
                <div className="w-8 h-8 rounded-full bg-muted" />
                <div className="h-3 w-20 rounded bg-muted" />
                <div className="h-6 w-24 rounded bg-muted" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "cards" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-card border border-border p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-muted shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-16 rounded bg-muted" />
                  <div className="h-5 w-40 rounded bg-muted" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
            </div>
          ))}
        </div>
      )}

      {variant === "list" && (
        <div className="space-y-3">
          <div className="h-20 rounded-2xl bg-card border border-border" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-card border border-border" />
          ))}
        </div>
      )}
    </div>
  );
}
