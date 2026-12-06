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
        "flex flex-col sm:flex-row sm:items-center justify-between border-b border-border py-3 gap-2 sm:gap-4",
        className
      )}
    >
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-foreground break-words sm:truncate block">
          {label}
        </span>
        {sublabel && (
          <span className="block text-xs text-muted-foreground mt-0.5 break-words">
            {sublabel}
          </span>
        )}
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
        <span className="text-sm font-semibold tabular-nums text-foreground">
          {value}
        </span>
        {children}
      </div>
    </div>
  );
}
