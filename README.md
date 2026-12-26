# aipooljs

Tiny strict object pool for hot acquire/release paths: sprites, bullets, particles, DOM nodes, and worker slots.

> **Status: 0.7.2 - stable 1.0-track surface.** The root entry is the public API.

## Install

```bash
pnpm add aipooljs
```

```ts
import { createPool } from "aipooljs";
```

## Quick Start

```ts
const bullets = createPool({
  size: 256,
  create: () => ({ x: 0, y: 0, active: false }),
  reset: (b) => {
    b.x = 0;
    b.y = 0;
    b.active = false;
  },
});

const bullet = bullets.acquire();
bullet.active = true;
bullets.release(bullet);

await bullets.borrow(async (slot) => {
  slot.active = true;
});

bullets.dispose();
```

## Core API

- `createPool({ size, create, reset, onOverflow? })` starts with `size` slots. The pool can grow with `"grow"` or when an overflow handler returns a new object.
- `pool.acquire()` returns a live slot or follows `onOverflow`.
- `pool.release(obj)` resets the object and makes it available again.
- `pool.drain()` releases live slots one at a time. If `reset()` throws, draining stops and the remaining slots stay live.
- `pool.borrow(fn, { signal }?)` acquires, runs `fn`, and releases in `finally`.
- `pool.dispose()` permanently closes the pool and drops its objects without calling `reset()`. Calling it again has no effect.
- Read-only state: `available`, `alive`, `disposed`.
- Errors: `PoolError`, `PoolDisposedError`. Every `PoolError` message starts with `aipooljs: `; match on the class, not the exact text.
- Misuse throws `PoolError` before anything happens: `create`, `reset` or `borrow`'s `fn` not a function or an invalid `size` or `onOverflow` (a missing options object fails the `size` check).
- For a truthy `signal`, `borrow()` throws `PoolError` before acquiring if either `addEventListener` or `removeEventListener` is missing or is not a function. A falsy signal disables abort handling.
- `create()` and a function overflow handler must not return `null` or `undefined`; doing so throws `PoolError` and leaves the pool unchanged.

## Overflow Strategies

| Strategy | Behavior |
| --- | --- |
| `"throw"` | Default; throws `PoolError` when empty. |
| `"null"` | `acquire()` returns `null`; factory overload narrows the pool type. |
| `"grow"` | Doubles capacity, or grows from zero to one. Allocating these objects can cause same-frame GC spikes. |
| function | Escape hatch. The handler returns a slot (never `null`/`undefined`; use `"null"` for that) and is responsible for avoiding aliasing/recursion. |

## Sharp Edges

- Function overflow handlers can return an already-live object. That aliases the previous holder and can make later `release()` calls throw.
- If `reset()` throws, the slot is removed from alive before it returns to available, so capacity shrinks permanently for that object.
- `borrow()` only takes the async branch when `fn` returns a native `Promise`. Non-`instanceof Promise` thenables are treated as sync: the slot is released immediately and the thenable is returned as-is. Prefer real `Promise`s.
- Aborting `borrow()` releases the slot but does not stop inner work. If the pool is disposed during async borrow, the result is reported through the disposed path.
- Do not `delete` fields in `reset()` on hot objects; assign default values to preserve hidden classes.

## AI Context

- Short guide for AI agents: [`llms.txt`](llms.txt)
- Full generated context: [`llms-full.txt`](llms-full.txt)
- Stability contract: [`STABILITY.md`](https://github.com/islumina/aipooljs/blob/main/STABILITY.md)
- Current review backlog: [`REVIEW.md`](https://github.com/islumina/aipooljs/blob/main/REVIEW.md)
- Release history: [`CHANGELOG.md`](https://github.com/islumina/aipooljs/blob/main/CHANGELOG.md)

## License

MIT
