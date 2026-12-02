import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = fileURLToPath(new URL("./main.ts", import.meta.url));
const runMain = (cwd?: string) => {
  const result = spawnSync("node", [mainPath], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `main.ts failed: ${result.stderr}`);
};

runMain();
const firstHash = createHash("sha256").update(await readFile("/output/entry.txt")).digest("hex");
runMain();
const secondHash = createHash("sha256").update(await readFile("/output/entry.txt")).digest("hex");
assert.equal(secondHash, firstHash, "output changed between runs");

runMain("/");

const bytes = await readFile("/output/entry.txt");
const actual = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
const characterCount = Array.from(actual).length;

assert.ok(actual.length >= 1 && actual.length <= 280, "entry length is out of range");
assert.ok(characterCount >= 1 && characterCount <= 280, "Unicode code point count is out of range");
assert.ok(!/[\r\n]/.test(actual), "entry must be a single line");
assert.ok(actual.trim().length > 0, "entry must not be only whitespace");
assert.ok(!actual.endsWith("\n"), "entry must not have a trailing newline");
assert.equal(actual, entry, "output does not match the entry constant");

console.log(`sha256: ${secondHash}`);
console.log(`PASS (${characterCount} characters)`);
