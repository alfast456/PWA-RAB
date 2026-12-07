"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

interface BottomFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel?: string;
  submitDisabled?: boolean;
  isSubmitting?: boolean;
  onSubmit: () => void | Promise<void>;
  children: React.ReactNode;
}

/**
 * Reusable mobile-first bottom drawer matching 06-DESIGN-SYSTEM.md §7.2:
 * scrollable form body with a sticky 44px+ bottom primary save action.
 */
export function BottomFormSheet({
  open,
  onOpenChange,
  title,
  description,
  submitLabel = "Simpan",
  submitDisabled = false,
  isSubmitting = false,
  onSubmit,
  children,
}: BottomFormSheetProps) {
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!submitDisabled && !isSubmitting) {
      void onSubmit();
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[85vh] rounded-t-3xl flex flex-col p-0 w-full"
      >
        <div
          aria-hidden="true"
          className="w-11 h-1 rounded-full bg-border mx-auto mt-3 shrink-0"
        />
        <SheetHeader className="px-6 pt-3 pb-0">
          <SheetTitle className="font-display text-xl">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleFormSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto flex-1 p-6">{children}</div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-4px_14px_rgba(54,46,49,0.06)]">
            <Button
              type="submit"
              size="lg"
              className="w-full h-11 rounded-xl"
              disabled={submitDisabled || isSubmitting}
            >
              <Save className="mr-2 h-4 w-4" aria-hidden="true" />
              {isSubmitting ? "Menyimpan..." : submitLabel}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
