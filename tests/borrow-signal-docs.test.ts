import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createPool, PoolError } from "../src/index.js";

it("documents the runtime signal checks for JavaScript callers", async () => {
  const pool = createPool({ size: 1, create: () => ({}), reset: () => {} });
  const borrow = (signal: unknown) =>
    pool.borrow(async () => 1, { signal: signal as AbortSignal });

  for (const signal of [false, 0, "", NaN]) await expect(borrow(signal)).resolves.toBe(1);
  await expect(borrow(new EventTarget())).resolves.toBe(1);
  expect(() => borrow({ addEventListener() {} })).toThrow(PoolError);

  for (const file of ["README.md", "README_ZHTW.md", "STABILITY.md", "src/index.ts"]) {
    // Restrict the source check to the public API documentation.
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const docs = text.split("export interface NullPool")[0] ?? "";
    const hasGuard = /truthy|為真/.test(docs);
    const hasMethods = docs.includes("addEventListener") && docs.includes("removeEventListener");
    expect.soft({ hasGuard, hasMethods }, file).toEqual({ hasGuard: true, hasMethods: true });
  }
});
