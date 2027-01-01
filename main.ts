// Boost X Daily entry (2026-12-31 period) — reads the bundled post list and writes it out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = path.dirname(fileURLToPath(import.meta.url));
const outputDirInput = process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[2];

if (!outputDirInput) {
  throw new Error(
    "Missing output directory: set MAKEFUN_OUTPUT_DIR or pass it as argv[2].",
  );
}

const outputDir = path.resolve(outputDirInput);

if (outputDir === path.resolve(repoDir)) {
  throw new Error("Output directory must not be the repository directory.");
}

const postsPath = path.join(repoDir, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(postsPath, "utf8"));

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !("posts" in parsed) ||
  !Array.isArray((parsed as { posts: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object of the form {"posts":[...]}.');
}

const posts = (parsed as { posts: unknown[] }).posts;

if (
  posts.length === 0 ||
  !posts.every((post) => typeof post === "string" && post.trim().length > 0)
) {
  throw new Error("POSTS.json posts must be a non-empty array of non-empty strings.");
}

const urls = posts as string[];

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  path.join(outputDir, "posts.txt"),
  `${urls.length}\n${urls.join("\n")}\n`,
  "utf8",
);

console.log(`Wrote ${urls.length} post URLs to posts.txt.`);
