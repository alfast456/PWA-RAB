import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Resolve extensionless TypeScript relative imports (e.g. "./prisma") when running under Node ESM.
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

const { assertWeddingMember } = await import("../src/lib/tenant-guard.ts");

describe("assertWeddingMember (multi-tenant isolation)", () => {
  it("permits access when user is a member of the wedding", async () => {
    const findUnique = mock.fn(
      async (args: { where: { weddingId_userId: { weddingId: string; userId: string } } }) => {
        if (
          args.where.weddingId_userId.weddingId === "wedding-a" &&
          args.where.weddingId_userId.userId === "user-a"
        ) {
          return {
            id: "m1",
            weddingId: "wedding-a",
            userId: "user-a",
            role: "OWNER" as const,
            joinedAt: new Date(),
          };
        }
        return null;
      }
    );

    const fakeClient = { weddingMember: { findUnique } } as unknown as Parameters<
      typeof assertWeddingMember
    >[2];

    await assert.doesNotReject(() =>
      assertWeddingMember("user-a", "wedding-a", fakeClient)
    );
    assert.equal(findUnique.mock.callCount(), 1);
  });

  it("rejects cross-tenant access with FORBIDDEN even when weddingId is valid", async () => {
    const findUnique = mock.fn(async () => null);
    const fakeClient = { weddingMember: { findUnique } } as unknown as Parameters<
      typeof assertWeddingMember
    >[2];

    await assert.rejects(
      () => assertWeddingMember("user-b", "wedding-a", fakeClient),
      { message: "FORBIDDEN" }
    );
    assert.equal(findUnique.mock.callCount(), 1);
  });
});
