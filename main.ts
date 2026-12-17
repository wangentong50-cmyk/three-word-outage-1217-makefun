import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

// Three-word production outage alert plus a brief parenthetical reason,
// at most 140 characters. "Friday Deploy Again" is the whole incident
// report every on-call engineer already understands; the parenthetical
// lands the second laugh by admitting the team had literally framed
// their never-again oath before breaking it before lunch.
const ENTRY =
  "Friday Deploy Again (we framed the 'never again' oath and broke it before lunch)";

const MAX_CHARS = 140;

function validate(text: string): void {
  if (!text.trim()) throw new Error("entry must not be empty or whitespace only");
  if (text.length > MAX_CHARS)
    throw new Error(`entry is ${text.length} chars, over the ${MAX_CHARS}-char gate`);
  if (/[\r\n]/.test(text)) throw new Error("entry must be a single line");
  const match = text.match(/^(.+?)\s*\((.+)\)$/);
  if (!match) throw new Error("entry needs a parenthetical reason at the end");
  const alertWords = match[1].trim().split(/\s+/);
  if (alertWords.length !== 3)
    throw new Error(`alert must be exactly three words, got ${alertWords.length}`);
  if (match[2].trim().split(/\s+/).length < 3)
    throw new Error("parenthetical reason is too thin to be funny");
}

// Structural guard: the alert stays punchy only if it keeps real
// headroom under the gate; a bloated parenthetical fails here first.
function checkMargin(text: string, maxChars: number): void {
  const margin = maxChars - text.length;
  if (margin < 20)
    throw new Error(`only ${margin} chars of margin under the ${maxChars}-char gate`);
}

function main(): void {
  validate(ENTRY);
  checkMargin(ENTRY, MAX_CHARS);
  const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(out, 0o644);
  console.log(`wrote ${ENTRY.length}/${MAX_CHARS} chars to ${out}`);
}

main();
