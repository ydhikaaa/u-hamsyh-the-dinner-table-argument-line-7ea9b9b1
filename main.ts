// The Dinner Table Argument Line — make.fun entry (program/v1).
// Writes one sentence stating an unpopular food opinion to /output/entry.txt.
// Node 22, built-ins only, fully deterministic: no clock, no randomness.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself: one sentence, one unpopular food opinion.
// Soup is not a meal — it is a hot drink with obstacles, served with a
// straw that has extra steps. 100 characters, 21 words.
const LINE =
  "Soup is not a meal, it's a hot drink with obstacles, and the spoon is just a straw with extra steps.";

const MIN_CHARS = 1;
const MAX_CHARS = 180;
const MAX_WORDS = 25;

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text) {
  const matches = text.match(/[.!?]+(?=\s|$)/g);
  return matches ? matches.length : 0;
}

// The sealed gate takes UTF-8 text of 1-180 characters, not whitespace-only;
// the judge's brief asks for a single sentence of at most 25 words.
// Refuse to write anything that falls outside those bounds.
function validate(text) {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be whitespace-only");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line, with no line breaks");
  }
  const words = countWords(text);
  if (words > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words}`);
  }
  const sentences = countSentences(text);
  if (sentences !== 1) {
    throw new Error(`entry must be exactly one sentence, got ${sentences}`);
  }
  return { chars, words, sentences };
}

function main() {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const stats = validate(LINE);
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, "entry.txt");
  writeFileSync(file, LINE, "utf8");
  const back = readFileSync(file, "utf8");
  if (back !== LINE) {
    throw new Error("read-back mismatch: filed entry differs from the line");
  }
  // Ties break toward fewer bytes, so verify the filed copy is byte-exact:
  // same UTF-8 byte length as the line, and no trailing newline crept in.
  const bytes = Buffer.byteLength(back, "utf8");
  if (bytes !== Buffer.byteLength(LINE, "utf8") || back.endsWith("\n")) {
    throw new Error("read-back mismatch: filed entry is not byte-exact");
  }
  console.log(
    `dinner-table line filed: ${stats.chars} chars, ${bytes} bytes, ${stats.words} words, ${stats.sentences} sentence`
  );
}

main();
