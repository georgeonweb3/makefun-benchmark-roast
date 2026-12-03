// The Honest AI Benchmark One-Liner — make.fun program/v1 entry (Node 22).
// Tournament winner E (5-0, blind judge 1efcd106); extra-mile variant ships:
// adds "the chart we cropped" to repair E's weakest dimension (chart-trick precision).
// Writes the line to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output).
// Gate (kit competition.yaml, verified): /output/entry.txt UTF-8 text of 1 to 200 characters, not only white space.
// Hardening pass: gate fuzzed at edges (0/1/200/201 chars); shipped line is 112 chars / 114 UTF-8 bytes
// (em-dash U+2014 = 3 bytes), single line, no control chars, no padding — passes chars and bytes readings.
// Self-check also guards the brief: the roast must name the tricks (benchmark written, subset kept, chart cropped).

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BENCHMARK_LINE =
  "We beat GPT on the benchmark we wrote, the subset we kept, and the chart we cropped — on the Tuesday it behaved.";

const CHAR_LIMIT = 200;

function assertGate(candidate: string): void {
  const trimmed = candidate.trim();
  if (trimmed.length === 0) throw new Error("gate: entry is empty");
  if (candidate !== trimmed) throw new Error("gate: entry has padding whitespace");
  if (/[\n\r]/.test(candidate)) throw new Error("gate: entry must be a single line");
  if (/[\u0000-\u001f\u007f]/.test(candidate)) throw new Error("gate: entry has control characters");
  if (candidate.length > CHAR_LIMIT) {
    throw new Error(`gate: ${candidate.length} chars exceeds ${CHAR_LIMIT}`);
  }
  // Stricter than the gate's character count: also hold UTF-8 byte length under the cap
  // (shipped line: 114 bytes; em-dash U+2014 accounts for the 2 extra bytes).
  const byteLength = Buffer.byteLength(candidate, "utf8");
  if (byteLength > CHAR_LIMIT) {
    throw new Error(`gate: ${byteLength} UTF-8 bytes exceeds ${CHAR_LIMIT}`);
  }
  // Brief guard: one line, one sentence, and the roast must name the cherry-picking tricks.
  if (!trimmed.endsWith(".")) throw new Error("brief: line must end with a period");
  if (/[.!?]/.test(trimmed.slice(0, -1))) throw new Error("brief: entry must be a single sentence");
  for (const trick of ["benchmark we wrote", "subset we kept", "chart we cropped"]) {
    if (!trimmed.includes(trick)) throw new Error(`brief: entry must name the trick: ${trick}`);
  }
}

function emitEntry(): void {
  assertGate(BENCHMARK_LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  const staging = join(outDir, ".entry.txt.tmp");
  writeFileSync(staging, BENCHMARK_LINE, "utf8");
  renameSync(staging, target);
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== BENCHMARK_LINE) throw new Error("verify: entry.txt content mismatch");
  assertGate(onDisk);
}

emitEntry();
