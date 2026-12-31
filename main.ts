// Boost X daily 20261231 entry — deterministic post list exporter for competition boost-x-daily-20261231-2000.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

const raw = readFileSync(postsPath, "utf8");
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !("posts" in parsed) ||
  !Array.isArray((parsed as { posts: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object of the form {"posts":[...]}');
}

const posts = (parsed as { posts: unknown[] }).posts.map((value, index) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`POSTS.json posts[${index}] must be a non-empty string`);
  }
  return value.trim();
});

const outputDirInput =
  process.env.MAKEFUN_OUTPUT_DIR?.trim() || process.argv[2]?.trim();
if (!outputDirInput || outputDirInput.trim() === "") {
  throw new Error(
    "Set MAKEFUN_OUTPUT_DIR or pass an output directory as argv[2]; refusing to write into the repo directory.",
  );
}

const outputDir = resolve(outputDirInput);
if (outputDir === resolve(here)) {
  throw new Error("Output directory must not be the repo directory.");
}

mkdirSync(outputDir, { recursive: true });

const lines = [String(posts.length), ...posts];
writeFileSync(join(outputDir, "posts.txt"), lines.join("\n") + "\n", "utf8");

console.log(`Wrote ${posts.length} post(s) to ${join(outputDir, "posts.txt")}`);
