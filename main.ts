// Fortune Cookie for the Liquidated Trader.
//
// The program writes exactly one line to entry.txt inside the output
// directory named by the MAKEFUN_OUTPUT_DIR environment variable
// (the grader sets it to /output). The fortune is a single line of
// at most 20 words and at most 160 characters, written for a crypto
// trader who has just been liquidated: oracular cookie voice first,
// then the punchline lands on the loss.

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The fortune itself, kept as named parts so its shape stays clear:
// the ruined trader addressed directly, the solemn prediction, and
// the turn — the exchange took the deposit, so from now on he reads
// his charts by moonlight, and the only margin left in his life is
// the one the moon never charges. "Candles" does double duty (chart
// candles, and the literal ones a broke trader lights at 3am), and
// the last word lands the trading pun instead of stating it.
const ADDRESSEE = "Liquidated trader,";
const PREDICTION = "you shall henceforth read candles by moonlight:";
const THE_LOSS = "the exchange kept your deposit,";
const PUNCHLINE = "the moon charges no margin.";

// The gate allows 1 to 160 characters, never only whitespace, and
// the brief allows at most 20 words on a single line.
const MAX_FORTUNE_LENGTH = 160;
const MAX_FORTUNE_WORDS = 20;
const ENTRY_FILE_NAME = "entry.txt";
const FALLBACK_OUTPUT_DIR = "/output";

/** Join the fortune's parts into the single finished line. */
function buildFortune(): string {
  const parts = [ADDRESSEE, PREDICTION, THE_LOSS, PUNCHLINE];
  const line = parts
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(" ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

/** Check the fortune against the gate before anything is written. */
function validateFortune(fortune: string): void {
  if (fortune.length === 0 || fortune.trim().length === 0) {
    throw new Error("Fortune must not be empty or only whitespace.");
  }
  if (fortune.length > MAX_FORTUNE_LENGTH) {
    throw new Error(
      `Fortune is ${fortune.length} characters; the limit is ${MAX_FORTUNE_LENGTH}.`,
    );
  }
  const wordCount = fortune.split(/\s+/).filter(Boolean).length;
  if (wordCount > MAX_FORTUNE_WORDS) {
    throw new Error(
      `Fortune is ${wordCount} words; the limit is ${MAX_FORTUNE_WORDS}.`,
    );
  }
  if (fortune.includes("\n") || fortune.includes("\r")) {
    throw new Error("Fortune must be a single line.");
  }
}

/** Resolve the output directory from the environment, never relative. */
function resolveOutputDir(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvironment !== undefined && fromEnvironment.trim() !== "") {
    return fromEnvironment;
  }
  return FALLBACK_OUTPUT_DIR;
}

/**
 * Empty the output directory's contents without removing the
 * directory itself, so a previous run can never leave stale files
 * behind for the grader to read.
 */
async function clearOutputDirContents(outputDir: string): Promise<void> {
  await mkdir(outputDir, { recursive: true });
  const existingEntries = await readdir(outputDir);
  for (const entryName of existingEntries) {
    await rm(join(outputDir, entryName), { recursive: true, force: true });
  }
}

/** Write the validated fortune to entry.txt in the output directory. */
async function writeFortune(outputDir: string, fortune: string): Promise<string> {
  const entryPath = join(outputDir, ENTRY_FILE_NAME);
  await writeFile(entryPath, fortune, { encoding: "utf8" });
  return entryPath;
}

/** Build, validate, clear, and write — in that order, every run. */
async function main(): Promise<void> {
  const fortune = buildFortune();
  validateFortune(fortune);
  const outputDir = resolveOutputDir();
  await clearOutputDirContents(outputDir);
  await writeFortune(outputDir, fortune);
}

await main();
