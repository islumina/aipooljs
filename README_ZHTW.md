# aipooljs

小型嚴格 object pool，適合高頻 acquire/release 路徑：sprites、bullets、particles、DOM nodes、worker slots。

> **狀態：0.7.1 - 穩定 1.0 軌道 API。** root entry 是公開 API。

## 安裝

```bash
pnpm add aipooljs
```

```ts
import { createPool } from "aipooljs";
```

## 快速開始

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

## 核心 API

- `createPool({ size, create, reset, onOverflow? })` 建立的物件池一開始有 `size` 個欄位。使用 `"grow"` 或溢位處理函式回傳新物件時，容量可以增加。
- `pool.acquire()` 取出 live slot，或依 `onOverflow` 處理。
- `pool.release(obj)` reset 並回收 live slot。
- `pool.drain()` 逐一回收使用中的物件。如果 `reset()` 拋出例外，回收就會停止，其餘物件仍在使用中。
- `pool.borrow(fn, { signal }?)` acquire、執行 `fn`，並在 `finally` release。
- `pool.dispose()` 會永久關閉物件池並移除池內的物件，過程中不會呼叫 `reset()`。重複呼叫沒有影響。
- Read-only state：`available`、`alive`、`disposed`。
- Errors：`PoolError`、`PoolDisposedError`。每個 `PoolError` 訊息都以 `aipooljs: ` 開頭；請比對 class，不要比對完整文字。
- 誤用會在任何動作之前丟出 `PoolError`：`create`、`reset` 或 `borrow` 的 `fn` 不是函式，或 `size`、`onOverflow` 無效（缺少 options 物件會在 `size` 檢查失敗）。
- `signal` 的值在條件判斷中為真時，若 `addEventListener` 或 `removeEventListener` 任一項缺少或不是函式，`borrow()` 會在取得 slot 前丟出 `PoolError`。值為假時會略過取消處理。
- `create()` 與 function overflow handler 不可回傳 `null` 或 `undefined`；否則會丟出 `PoolError`，pool 狀態不變。

## Overflow Strategies

| Strategy | 行為 |
| --- | --- |
| `"throw"` | 預設；空池時丟 `PoolError`。 |
| `"null"` | `acquire()` 回傳 `null`；factory overload 會窄化 pool type。 |
| `"grow"` | 將容量加倍，容量為零時則增至一。配置這些物件可能讓同一影格的 GC 耗時突然增加。 |
| function | Escape hatch。handler 回傳 slot（不可為 `null`/`undefined`；要表示「沒有物件」請用 `"null"`），並自行負責避免 aliasing/recursion。 |

## 注意事項

- Function overflow handler 可以回傳已 live 的 object，這會 alias 前一個持有者，後續 `release()` 可能丟錯。
- 若 `reset()` throw，slot 會先從 alive 移除但不會回到 available，因此該物件的容量永久縮小。
- `borrow()` 只有在 `fn` 回傳 native `Promise` 時才走 async branch。非 `instanceof Promise` 的 thenable 會被視為 sync：slot 會立即 release，thenable 原樣回傳。請優先回傳真正的 `Promise`。
- Abort `borrow()` 會釋放 slot，但不會停止內部工作。若 async borrow 期間 pool 被 dispose，結果會走 disposed path。
- 熱路徑的 `reset()` 不要 `delete` 欄位；請指派預設值以維持 hidden class。

## AI Context

- 給 AI agent 的短指南：[`llms.txt`](llms.txt)
- 完整生成內容：[`llms-full.txt`](llms-full.txt)
- 穩定度契約：[`STABILITY.md`](https://github.com/islumina/aipooljs/blob/main/STABILITY.md)
- 目前 review backlog：[`REVIEW.md`](https://github.com/islumina/aipooljs/blob/main/REVIEW.md)
- 版本紀錄：[`CHANGELOG.md`](https://github.com/islumina/aipooljs/blob/main/CHANGELOG.md)

## License

MIT
