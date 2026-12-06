import { cn } from "@/lib/utils";

interface StickyActionBarProps {
  children: React.ReactNode;
  className?: string;
}

export function StickyActionBar({ children, className }: StickyActionBarProps) {
  return (
    <div
      className={cn(
        "sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 rounded-2xl bg-card border border-border p-2.5 shadow-[0_6px_20px_rgba(42,39,41,0.08)] mt-4",
        className
      )}
    >
      {children}
    </div>
  );
}
