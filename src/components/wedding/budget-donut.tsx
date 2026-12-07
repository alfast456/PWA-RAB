"use client";

import * as React from "react";

export interface BudgetSegment {
  label: string;
  value: number;
  color?: string;
}

const DEFAULT_PALETTE = [
  "#2A2729",
  "#C98A9A",
  "#C79A4B",
  "#8D556C",
  "#93A587",
  "#EADFE2",
];

interface BudgetDonutProps {
  segments: BudgetSegment[];
  centerTitle?: string;
  centerValue: string;
}

/**
 * Multi-segment SVG donut chart visualizing RAB spending breakdown per category.
 */
export function BudgetDonut({
  segments,
  centerTitle = "Terpakai",
  centerValue,
}: BudgetDonutProps) {
  const positiveSegments = segments.filter((s) => s.value > 0);
  const total = positiveSegments.reduce((sum, s) => sum + s.value, 0);

  const radius = 52;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  const colored = positiveSegments.map((seg, i) => ({
    ...seg,
    color: seg.color || DEFAULT_PALETTE[i % DEFAULT_PALETTE.length],
  }));

  const arcs = colored.reduce<
    { label: string; value: number; color: string; dashArray: string; dashOffset: number }[]
  >((acc, seg) => {
    const prevLength = acc.reduce((sum, item) => sum + parseFloat(item.dashArray), 0);
    const segLength = total > 0 ? (seg.value / total) * circumference : 0;
    acc.push({
      ...seg,
      dashArray: `${segLength} ${circumference - segLength}`,
      dashOffset: -prevLength,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col min-[460px]:flex-row lg:flex-col xl:flex-row items-center justify-between gap-5">
      <div className="w-full sm:flex-1 space-y-2.5 min-w-0">
        {colored.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada realisasi pengeluaran per kategori.
          </p>
        ) : (
          colored.slice(0, 6).map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate text-foreground">{seg.label}</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#EFE5E7"
            strokeWidth={strokeWidth}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth}
              strokeDasharray={arc.dashArray}
              strokeDashoffset={arc.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[11px] text-muted-foreground">{centerTitle}</span>
          <span className="text-sm font-bold text-foreground tabular-nums truncate max-w-[88px]">
            {centerValue}
          </span>
        </div>
      </div>
    </div>
  );
}
