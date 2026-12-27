# Changelog

All notable changes to aipooljs are summarized here.

## [1.0.0] - 2026-12-27

The first stable release. The code is the same as in 0.7.2.

### Documentation

- STABILITY.md states what 1.0 covers.

## [0.7.2] - 2026-12-26

- Docs: Clarified pool growth, object reuse after release, drain behaviour on reset errors and disposal without reset.
- `engines.node` is now `>=18.0.0` (was `>=22.0.0`). The shipped code runs on Node 18 and 20; only the build and test tools need Node 22. With the old range, `npm install aipooljs` on Node 18 or 20 installed 0.6.0 without a warning. CI now loads every entry point on Node 18 and 20.
- Docs: `llms.txt` is now a short guide with imports, an example and the rules that signatures do not show. `llms-full.txt` no longer repeats the changelog and the contributor rules.

## [0.7.1] - 2026-12-23

- Fixed `drain()` reclaiming a slot that a `reset()` callback had already released and acquired again. The new holder can now release the slot normally.
- Fixed the links to repository documentation in the two packaged READMEs and `llms.txt`.
- Clarified how `borrow()` checks the listener methods of a supplied signal and handles falsy values from JavaScript callers.
- Documented the `AbortError` fallback for an explicit `null` abort reason before or during a borrow.

## [0.7.0] - 2026-12-10

### Breaking

- `engines.node` is now `>=22.0.0` (was `>=18.0.0`). Node 18 and 20 are end-of-life and were never tested in CI. CI now runs Node 22, 24 and 26; releases publish from Node 26 (Active LTS).

### Changes

- Fixed: `borrow()` now releases its slot when a `drain()` threw (from `reset()`) before reaching the borrowed object; previously any `drain()` call during the borrow made its `finally` skip `release(obj)`, leaking the slot until the next successful `drain()`. The skip is now decided per acquisition: each `acquire()` stores a fresh token in the alive map, and `borrow()` releases only while its own token is still there.
- Changed: because that check is per acquisition, a `fn` that calls `release(obj)` on its borrowed object no longer makes `borrow()` throw `PoolError` (`foreign or double-released object`) when it finishes; the `finally` skips the release, and it no longer frees the slot of another caller that re-acquired the object in between. A direct double `release()` still throws.

## [0.6.0] - 2026-09-29

### Breaking

- `createPool()`: a `create` or `reset` option that is not a function now throws `PoolError` (`aipooljs: create must be a function` / `aipooljs: reset must be a function`) at construction, before any `create()` call, instead of building a pool whose first `release()` failed mid-frame and lost that slot. Migration: plain-JS callers must pass both `create` and `reset` as functions.
- `createPool()` / `onOverflow: "grow"` / function `onOverflow` handler: a `create()` or handler result of `null` or `undefined` now throws `PoolError` (`aipooljs: create() returned null or undefined` / `aipooljs: overflow handler returned null or undefined`) and leaves the pool unchanged, instead of silently corrupting `alive`/`available` and handing `undefined` out as `T`. Migration: make factories and handlers return an object (any value other than `null`/`undefined`), and use `onOverflow: "null"` where you meant "no object on overflow".
- `borrow()`: a `fn` that is not a function, or an `opts.signal` without `addEventListener` / `removeEventListener`, now throws `PoolError` synchronously before anything is acquired, instead of acquiring, resetting the slot and throwing a bare `TypeError` (non-function `fn`) or permanently leaking the slot (a signal without `removeEventListener`). Migration: pass a function and a real `AbortSignal` (or omit `signal`; `null` still means no signal), and catch `PoolError` where you caught `TypeError`.
- `createPool()`: a missing or primitive options argument now throws `PoolError` (`aipooljs: size must be a non-negative integer`) instead of a bare `TypeError` from destructuring. Migration: always pass an options object, and catch `PoolError` where you caught `TypeError`.

### Changes

- Changed: every `PoolError` message now starts with `aipooljs: `; `pool exhausted` and `foreign or double-released object` gained the prefix. Match on the class plus a regex, not the exact text.
- Changed: `dist/index.js` size budget raised from 950 B to 1,050 B gzip (maintainer-approved for 0.6.0); measured 1,048 B (from 950 B) after offsetting trims: one prefixing `bad()` thrower, and the dead `take()` guard and redundant `{ once: true }` removed.
- Fixed: `drain()` no longer double-resets and double-pushes an object into `available` when a re-entrant `reset()` releases it earlier in the same snapshot.
- Fixed: `borrow()` no longer resets/frees an object another caller has since acquired when `drain()` reclaims the borrowed slot while the borrow is in flight.
- Fixed: user callbacks (`onOverflow` handler, `create()`, `reset()`) that re-entrantly call `dispose()` no longer leave the pool disposed with `alive`/`available` above zero — the in-progress call now throws `PoolDisposedError`.
- Fixed: `onOverflow: "grow"` from `size: 0` now doubles capacity correctly (1, 2, 4, ...) instead of drifting (1, 3, 7, ...).
- Fixed: `package.json#exports` nests `types` under each of `import`/`require`, fixing TS1479 for CommonJS consumers under `module: node16`/`nodenext`.
- Fixed: `pnpm typecheck` now type-checks `test/` (the test tsconfig inherited `exclude: ["test"]`), so the suite's compile-time assertions are enforced.
- Docs: STABILITY.md's Behavioral Contract now states the construction validation order, the nullish-result rule, `borrow()` argument checks, the `aipooljs: ` message shape and the callback re-entrancy clause (no mailbox; nested calls run immediately); README/README_ZHTW list the misuse errors.
- Docs: JSDoc for `PoolError`, `PoolOptions.create`/`reset`, `OverflowHandler`, `dispose()` (now names `borrow`) and `borrow()` (new INV9 on argument validation) matches the 0.6.0 contract.

## [0.5.9] - 2026-06-29

- Family version alignment at 0.5.9 — no runtime or API change.

## [0.5.8] - 2026-06-14

- Documentation-only slimming pass across README, stability notes, review backlog, and LLM context. Family version alignment at 0.5.8 — no runtime or API change. A stricter overflow-handler mode that prevents aliasing by default remains a documented follow-up.

## [0.5.6] - 2026-06-10

- Hardened docs around overflow, reset failure, borrow abort, and dispose behavior.
- Kept fixed-size pool API stable and regenerated generated LLM context.

## Older releases

- `0.5.5` through `0.5.1` focused on release hygiene, docs accuracy, and regression tests for reset/borrow/overflow paths.
- `0.4.0` declared the stable ai*js pool surface.
- `0.3.x` added overflow strategies and `borrow()`.
- `0.1.x` introduced `createPool`, `Pool`, `NullPool`, `PoolError`, and `PoolDisposedError`.
