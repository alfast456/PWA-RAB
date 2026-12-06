import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildRabCsv } from "../src/lib/rab-export.ts";

describe("buildRabCsv", () => {
  it("builds UTF-8 BOM CSV with escaped cells, category subtotals, and grand total", () => {
    const categories = [
      { id: "c1", name: "Venue & Dekorasi" },
      { id: "c2", name: "Katering" },
    ];
    const items = [
      {
        categoryId: "c1",
        name: 'Sewa Gedung "Utama", Hall A',
        budgetAmount: 50_000_000,
        actualAmount: 35_000_000,
        notes: "Sudah DP",
      },
      {
        categoryId: "c2",
        name: "Prasmanan 300 Pax",
        budgetAmount: 40_000_000,
        actualAmount: 42_000_000,
        notes: null,
      },
    ];

    const csv = buildRabCsv(categories, items);
    assert.ok(csv.startsWith("\uFEFF"), "Must include UTF-8 BOM for Excel");

    const lines = csv.slice(1).split("\r\n");
    assert.equal(lines[0], "Kategori,Item,Rencana (Rp),Realisasi (Rp),Selisih (Rp),Catatan");
    assert.equal(
      lines[1],
      'Venue & Dekorasi,"Sewa Gedung ""Utama"", Hall A",50000000,35000000,15000000,Sudah DP'
    );
    assert.equal(lines[2], "Subtotal Venue & Dekorasi,,50000000,35000000,15000000,");
    assert.equal(lines[3], "Katering,Prasmanan 300 Pax,40000000,42000000,-2000000,");
    assert.equal(lines[4], "Subtotal Katering,,40000000,42000000,-2000000,");
    assert.equal(lines[5], "TOTAL RAB,,90000000,77000000,13000000,");
  });

  it("handles empty categories and items safely", () => {
    const csv = buildRabCsv([], []);
    const lines = csv.slice(1).split("\r\n");
    assert.equal(lines.length, 2);
    assert.equal(lines[1], "TOTAL RAB,,0,0,0,");
  });

  it("coerces Prisma Decimal string values arithmetically in CSV totals", () => {
    const csv = buildRabCsv(
      [{ id: "c1", name: "Seserahan" }],
      [
        {
          categoryId: "c1",
          name: "Baju tidur",
          budgetAmount: "500000.00" as unknown as number,
          actualAmount: "0.00" as unknown as number,
        },
        {
          categoryId: "c1",
          name: "Payung",
          budgetAmount: "150000.00" as unknown as number,
          actualAmount: "0.00" as unknown as number,
        },
      ]
    );
    const lines = csv.slice(1).split("\r\n");
    assert.equal(lines[3], "Subtotal Seserahan,,650000,0,650000,");
    assert.equal(lines[4], "TOTAL RAB,,650000,0,650000,");
  });
});
