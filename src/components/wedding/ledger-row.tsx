import { cn } from "@/lib/utils";

interface LedgerRowProps {
  label: string;
  value: string;
  sublabel?: string;
  className?: string;
  children?: React.ReactNode;
}

export function LedgerRow({ label, value, sublabel, className, children }: LedgerRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-b border-border py-3 gap-3",
        className
      )}
    >
      <div className="flex-1 min-w-0 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <span className="text-sm font-medium text-foreground break-words sm:truncate block">
            {label}
          </span>
          {sublabel && (
            <span className="block text-xs text-muted-foreground mt-0.5 break-words">
              {sublabel}
            </span>
          )}
        </div>
        <span className="block sm:shrink-0 text-sm font-semibold tabular-nums text-foreground mt-1 sm:mt-0">
          {value}
        </span>
      </div>
      {children && (
        <div className="flex items-center gap-0.5 shrink-0">{children}</div>
      )}
    </div>
  );
}
