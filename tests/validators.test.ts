import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { categoryCreateSchema } from "../src/lib/validators/category.ts";
import { budgetItemCreateSchema } from "../src/lib/validators/budget-item.ts";
import { vendorCreateSchema } from "../src/lib/validators/vendor.ts";
import { paymentCreateSchema, paymentUpdateSchema } from "../src/lib/validators/payment.ts";
import { eventCreateSchema, eventUpdateSchema } from "../src/lib/validators/event.ts";

describe("Zod validators", () => {
  it("validates category and rejects empty name", () => {
    assert.equal(categoryCreateSchema.parse({ name: "Dekorasi" }).name, "Dekorasi");
    assert.throws(() => categoryCreateSchema.parse({ name: "" }));
  });

  it("rejects negative budget or actual amounts", () => {
    assert.throws(() =>
      budgetItemCreateSchema.parse({
        categoryId: "c1",
        name: "Pelaminan",
        budgetAmount: -1000,
      })
    );
    const ok = budgetItemCreateSchema.parse({
      categoryId: "c1",
      name: "Pelaminan",
      budgetAmount: 25_000_000,
      actualAmount: 10_000_000,
    });
    assert.equal(ok.budgetAmount, 25_000_000);
  });

  it("validates vendor and payment enums", () => {
    assert.equal(vendorCreateSchema.parse({ name: "Keas Studio", totalContract: 12_000_000 }).name, "Keas Studio");
    assert.throws(() =>
      paymentCreateSchema.parse({ vendorId: "v1", type: "INVALID", amount: 500_000 })
    );
    assert.equal(
      paymentUpdateSchema.parse({ status: "SUDAH_BAYAR", paidAt: "2026-10-18T10:00:00.000Z" }).status,
      "SUDAH_BAYAR"
    );
  });

  it("validates event create and update schemas", () => {
    const created = eventCreateSchema.parse({
      title: "Akad Nikah",
      category: "Akad",
      status: "UPCOMING",
      location: "Masjid Agung",
    });
    assert.equal(created.status, "UPCOMING");
    assert.throws(() => eventCreateSchema.parse({ title: "" }));
    const updated = eventUpdateSchema.parse({ status: "COMPLETED", eventDate: null });
    assert.equal(updated.eventDate, null);
  });
});
