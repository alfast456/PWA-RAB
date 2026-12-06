const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

/**
 * Safely coerces numeric or Prisma Decimal string values into a finite number.
 */
export function toSafeNumber(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Formats an amount in Indonesian Rupiah (e.g. "Rp 12.500.000").
 */
export function formatRupiah(amount: number | string): string {
  return idrFormatter.format(toSafeNumber(amount));
}

/**
 * Formats large Rupiah values concisely for metric tiles and chart centers
 * (e.g. "Rp 186jt", "Rp 1.2M").
 */
export function formatCompactRupiah(amount: number | string): string {
  const num = toSafeNumber(amount);
  if (Math.abs(num) >= 1_000_000_000) {
    return `Rp ${(num / 1_000_000_000).toFixed(1).replace(".0", "")}M`;
  }
  if (Math.abs(num) >= 1_000_000) {
    return `Rp ${(num / 1_000_000).toFixed(1).replace(".0", "")}jt`;
  }
  return formatRupiah(num);
}

/**
 * Formats an ISO/Date string in Indonesian locale (short or long).
 */
export function formatDateId(
  dateInput: string | Date,
  variant: "short" | "medium" | "long" = "short"
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (variant === "long") {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (variant === "medium") {
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export interface CountdownParts {
  weeks: number;
  days: number;
  hours: number;
  isPast: boolean;
}

/**
 * Computes remaining weeks, days, and hours until the target wedding date.
 */
export function getCountdownParts(
  dateStr?: string | null,
  nowMs: number = Date.now()
): CountdownParts | null {
  if (!dateStr) return null;
  const target = new Date(dateStr).getTime();
  if (Number.isNaN(target)) return null;
  const diff = Math.max(0, target - nowMs);
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const totalDays = Math.floor(totalHours / 24);
  return {
    weeks: Math.floor(totalDays / 7),
    days: totalDays % 7,
    hours: totalHours % 24,
    isPast: target <= nowMs,
  };
}
