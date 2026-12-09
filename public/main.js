"use strict";

const path = require("node:path");
const fs = require("node:fs/promises");

const POSTS_ROOT = path.join(__dirname, "..", "src", "assets", "posts");

// A single config drives both locales, so the pipeline is defined once.
const LOCALES = [
  { locale: "es", input: path.join(POSTS_ROOT, "es"), output: path.join(POSTS_ROOT, "postsEs.json") },
  { locale: "en", input: path.join(POSTS_ROOT, "en"), output: path.join(POSTS_ROOT, "postsEn.json") },
];

// Insertion order is preserved by Object.fromEntries and matches the existing JSON shape.
const FALLBACKS = {
  title: "No title given",
  metaTitle: "No metaTitle given",
  meta_description: "No meta_description given",
  read: "No read given",
  date: "No date given",
  url: "No url given",
  imglink: "No imglink given",
  category: "No category given",
};

const FRONT_MATTER_FENCE = /^---\s*$/;

// Data problems are collected instead of thrown, so one bad file does not
// block the whole export; the run still fails loudly at the end.
const problems = [];

const reportProblem = (message) => {
  problems.push(message);
  console.warn(`[warn] ${message}`);
};

/**
 * Parse front-matter + body.
 * Splits on the FIRST colon only, so values may legitimately contain ": "
 * (the previous line.split(": ")[1] silently truncated them).
 */
const parsePost = (raw, file) => {
  const lines = raw.split(/\r?\n/);
  const fences = lines.reduce((acc, line, i) => (FRONT_MATTER_FENCE.test(line) ? [...acc, i] : acc), []);

  if (fences.length < 2) {
    throw new Error(`${file}: missing or unterminated front-matter (expected two "---" fences)`);
  }

  const fields = {};
  for (const line of lines.slice(fences[0] + 1, fences[1])) {
    const separator = line.indexOf(":");
    if (separator === -1) {
      reportProblem(`${file}: front-matter line without "key:" ignored -> ${JSON.stringify(line)}`);
      continue;
    }
    fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }

  const timestamp = new Date(fields.date ?? "").getTime() / 1000;
  if (Number.isNaN(timestamp)) {
    reportProblem(`${file}: unparsable date "${fields.date}" -> post kept, ordered by url`);
  }

  const content = lines.slice(fences[1] + 1).join("\n");

  return {
    id: timestamp,
    ...Object.fromEntries(
      Object.entries(FALLBACKS).map(([key, fallback]) => [key, fields[key] || fallback])
    ),
    content: content || "No content given",
  };
};

const buildLocale = async ({ locale, input, output }) => {
  // withFileTypes replaces the statSync filter; restricting to .md keeps
  // directories and stray files out of the read loop entirely.
  const entries = await fs.readdir(input, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  // Every read is awaited before anything is written, so the export no longer
  // depends on which callback happens to finish last (the old race condition).
  const posts = (
    await Promise.all(
      files.map(async (file) => parsePost(await fs.readFile(path.join(input, file), "utf8"), file))
    )
  ).sort((a, b) => b.id - a.id || a.url.localeCompare(b.url)); // stable tie-break

  // Temp file + rename so an interrupted run cannot leave a truncated artifact.
  const temp = `${output}.tmp`;
  await fs.writeFile(temp, `${JSON.stringify(posts)}\n`, "utf8");
  await fs.rename(temp, output);

  console.log(`[${locale}] ${posts.length} posts -> ${path.relative(POSTS_ROOT, output)}`);
  return posts;
};

const urlSet = (posts) => posts.map(({ url }) => url).sort().join("\n");

const main = async () => {
  // Locales are independent, so they run concurrently instead of nested callbacks.
  const [es, en] = await Promise.all(LOCALES.map(buildLocale));

  // Compare URL sets, not just lengths: equal counts can still hide slug drift.
  if (urlSet(es) !== urlSet(en)) {
    reportProblem(`locale drift: es=${es.length} en=${en.length} (url sets differ)`);
  }

  if (problems.length > 0) {
    console.error(`[error] ${problems.length} problem(s) found; fix them and re-run "npm run server"`);
    process.exitCode = 1;
    return;
  }

  console.log(`[ok] locales in sync: ${en.length} posts each`);
};

main().catch((error) => {
  console.error(`[fatal] ${error.message}`);
  process.exitCode = 1;
});
