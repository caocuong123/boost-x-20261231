// Boost X entry for period 20261231 (boost-x-daily-20261231-2000)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("posts" in data)) {
  throw new Error("POSTS.json must be an object with a posts array");
}

const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || !posts.every((p) => typeof p === "string")) {
  throw new Error("POSTS.json posts must be an array of strings");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2];
if (!outputDir) {
  throw new Error("Set MAKEFUN_OUTPUT_DIR or pass an output directory as argv[2]");
}

const target = resolve(outputDir);
mkdirSync(target, { recursive: true });
const lines = [String(posts.length), ...posts];
writeFileSync(join(target, "posts.txt"), lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${posts.length} post(s) to ${join(target, "posts.txt")}`);
