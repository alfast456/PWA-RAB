import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  value?: string;
  className?: string;
}

export function SectionHeading({ title, value, className }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "border-b border-accent/60 pb-2 mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 font-display",
        className
      )}
    >
      <h3 className="text-lg sm:text-xl min-w-0 break-words">{title}</h3>
      {value && (
        <span className="text-lg sm:text-xl tabular-nums shrink-0">{value}</span>
      )}
    </div>
  );
}