import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { createPool } from "../src/index.js";

it("documents the AbortError fallback for a null abort reason before and during borrow", async () => {
  const pool = createPool({ size: 1, create: () => ({}), reset: () => {} });
  for (const alreadyAborted of [true, false]) {
    const controller = new AbortController();
    if (alreadyAborted) controller.abort(null);
    const pending = pool.borrow(() => new Promise<void>(() => {}), { signal: controller.signal });
    if (!alreadyAborted) controller.abort(null);
    expect(controller.signal.reason).toBeNull();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(pool.available).toBe(1);
  }

  const source = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
  const abortDocs = source.slice(source.indexOf(" * 2. "), source.indexOf(" * 3. "));
  expect(abortDocs).toContain("`null`");
  expect(abortDocs).toContain("`undefined`");
});
