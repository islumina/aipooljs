import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
const shipped = new Set<string>([...manifest.files, "README.md", "LICENSE", "package.json"]);

it.each(["README.md", "README_ZHTW.md", "llms.txt"])(
  "%s links to local documentation only when it ships in the npm package",
  (file) => {
    const document = readFileSync(new URL(file, root), "utf8");
    const links = file === "llms.txt" ? /^- .+?: (\S+)$/gm : /\]\(([^)]+)\)/g;
    const missing = [];
    for (const [, target] of document.matchAll(links)) {
      if (!target || target.startsWith("https://")) continue;
      const [path] = target.split("#");
      if (path && !shipped.has(path)) missing.push(path);
    }
    expect(missing).toEqual([]);
  },
);
