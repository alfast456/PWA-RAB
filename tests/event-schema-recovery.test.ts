import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL?.startsWith("file://")
    ) {
      const candidate = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidate))) {
        return nextResolve(candidate.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { isMissingEventSchemaError, withEventSchemaRecovery } = await import(
  "../src/lib/ensure-event-table.ts"
);

describe("Event schema auto-recovery", () => {
  it("detects Prisma P2021 and PostgreSQL relation/type missing errors", () => {
    assert.equal(isMissingEventSchemaError({ code: "P2021" }), true);
    assert.equal(isMissingEventSchemaError({ code: "42P01" }), true);
    assert.equal(
      isMissingEventSchemaError({
        message: 'relation "public.Event" does not exist',
      }),
      true
    );
    assert.equal(isMissingEventSchemaError({ message: "FORBIDDEN" }), false);
  });

  it("recovers missing Event schema once and retries the operation", async () => {
    let calls = 0;
    const recover = mock.fn(async () => {});

    const result = await withEventSchemaRecovery(async () => {
      calls += 1;
      if (calls === 1) {
        throw Object.assign(new Error('relation "Event" does not exist'), {
          code: "P2021",
        });
      }
      return [{ id: "ev-1", title: "Akad Nikah" }];
    }, recover);

    assert.equal(recover.mock.calls.length, 1);
    assert.equal(calls, 2);
    assert.deepEqual(result, [{ id: "ev-1", title: "Akad Nikah" }]);
  });

  it("rethrows non-schema errors immediately without running recovery", async () => {
    const recover = mock.fn(async () => {});

    await assert.rejects(
      () =>
        withEventSchemaRecovery(async () => {
          throw new Error("FORBIDDEN");
        }, recover),
      /FORBIDDEN/
    );

    assert.equal(recover.mock.calls.length, 0);
  });
});
