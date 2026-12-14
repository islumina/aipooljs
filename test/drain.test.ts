import { expect, it } from "vitest";

import { createPool } from "../src/index.js";

it("drain preserves a sibling re-acquired by reset and visits the remaining slots in order", () => {
  const calls: object[] = [];
  const pool = createPool({
    size: 3,
    create: () => ({}),
    reset: (slot) => {
      calls.push(slot);
      if (slot === first) {
        pool.release(sibling);
        expect(pool.acquire()).toBe(sibling);
      }
    },
  });
  const first = pool.acquire();
  const sibling = pool.acquire();
  const last = pool.acquire();

  pool.drain();

  expect(pool.alive).toBe(1);
  expect(pool.available).toBe(2);
  expect(calls).toHaveLength(3);
  expect(calls[0]).toBe(first);
  expect(calls[1]).toBe(sibling);
  expect(calls[2]).toBe(last);
  pool.release(sibling);
  expect(pool.available).toBe(3);
});
