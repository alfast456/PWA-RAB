import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatRupiah,
  formatCompactRupiah,
  getCountdownParts,
  toSafeNumber,
} from "../src/lib/format.ts";

describe("format helpers", () => {
  it("formats IDR amounts cleanly and coerces Decimal strings safely", () => {
    assert.match(formatRupiah(450_000_000), /Rp\s*450\.000\.000/);
    assert.match(formatRupiah("500000.00"), /Rp\s*500\.000/);
    assert.equal(formatCompactRupiah(186_000_000), "Rp 186jt");
    assert.equal(formatCompactRupiah("1100000.00"), "Rp 1.1jt");
    assert.equal(formatCompactRupiah(1_500_000_000), "Rp 1.5M");
    assert.match(formatCompactRupiah(500_000), /Rp\s*500\.000/);
    assert.equal(toSafeNumber("500000.00") + toSafeNumber("150000.00"), 650_000);
    assert.equal(toSafeNumber("invalid"), 0);
  });

  it("computes wedding countdown parts and handles past/empty dates", () => {
    assert.equal(getCountdownParts(null), null);
    assert.equal(getCountdownParts("not-a-date"), null);

    const now = Date.UTC(2026, 0, 1, 0, 0, 0);
    const future = new Date(now + (10 * 24 + 5) * 3600 * 1000).toISOString();
    const parts = getCountdownParts(future, now);
    assert.deepEqual(parts, {
      weeks: 1,
      days: 3,
      hours: 5,
      isPast: false,
    });

    const past = new Date(now - 3600 * 1000).toISOString();
    assert.equal(getCountdownParts(past, now)?.isPast, true);
  });
});
