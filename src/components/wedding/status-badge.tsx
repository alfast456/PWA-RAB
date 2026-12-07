import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type StatusVariant = "aman" | "over" | "lunas" | "jatuh-tempo" | "overdue" | "belum" | "sedang";

const variantStyles: Record<StatusVariant, string> = {
  aman: "bg-[#E9F0E6] text-[#455C3D] border-[#6F8B65]",
  over: "bg-[#FCECE9] text-[#9F382E] border-[#9F382E]",
  lunas: "bg-[#E9F0E6] text-[#455C3D] border-[#6F8B65]",
  "jatuh-tempo": "bg-[#FAF0DF] text-[#855B17] border-[#855B17]",
  overdue: "bg-[#FCECE9] text-[#9F382E] border-[#9F382E]",
  belum: "bg-[#F7EFF1] text-[#66585C] border-input",
  sedang: "bg-[#FAF0DF] text-[#855B17] border-[#855B17]",
};

const variantLabels: Record<StatusVariant, string> = {
  aman: "Aman",
  over: "Over Budget",
  lunas: "Lunas",
  "jatuh-tempo": "Jatuh Tempo",
  overdue: "Overdue",
  belum: "Belum",
  sedang: "Sedang",
};

interface StatusBadgeProps {
  variant: StatusVariant;
  label?: string;
  className?: string;
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(variantStyles[variant], "text-xs font-normal", className)}
    >
      {label || variantLabels[variant]}
    </Badge>
  );
}