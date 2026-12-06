import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type StatusVariant = "aman" | "over" | "lunas" | "jatuh-tempo" | "overdue" | "belum" | "sedang";

const variantStyles: Record<StatusVariant, string> = {
  aman: "bg-[#E9F0E6] text-[#455C3D] border-[#93A587]/50",
  over: "bg-[#FCECE9] text-[#9F382E] border-[#C96B61]/45",
  lunas: "bg-[#E9F0E6] text-[#455C3D] border-[#93A587]/50",
  "jatuh-tempo": "bg-[#FAF0DF] text-[#855B17] border-[#C79A4B]/45",
  overdue: "bg-[#FCECE9] text-[#9F382E] border-[#C96B61]/45",
  belum: "bg-[#F7EFF1] text-[#66585C] border-border",
  sedang: "bg-[#FAF0DF] text-[#855B17] border-[#C79A4B]/45",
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