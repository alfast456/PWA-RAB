import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EmptyStateCardProps {
  icon?: React.ReactNode;
  title?: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Tactile empty-state card shared across list, ledger, and workspace views.
 */
export function EmptyStateCard({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateCardProps) {
  return (
    <Card className={cn("rounded-2xl tactile-card col-span-full", className)}>
      <CardContent className="p-8 sm:p-10 text-center space-y-3.5">
        {icon && (
          <div className="w-12 h-12 rounded-2xl bg-[#F4E7EC] text-primary mx-auto flex items-center justify-center">
            {icon}
          </div>
        )}
        {title && (
          <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
            {title}
          </h3>
        )}
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {description}
        </p>
        {action && <div className="pt-1 flex justify-center gap-2 flex-wrap">{action}</div>}
      </CardContent>
    </Card>
  );
}
