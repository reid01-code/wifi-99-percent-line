import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line: string =
  "This is your router: at 99% of your download I have met 99% of my obligations; the final 1% has been escalated to a blinking orange light and closed without comment.";

const MAX_LENGTH = 180;
// Topic beats that must appear, in order: the router speaking, the 99%
// cliff edge, the bureaucratic shrug, and the ticket closed in your face.
const beats: string[] = [
  "This is your router",
  "at 99% of your download",
  "99% of my obligations",
  "the final 1%",
  "escalated to a blinking orange light",
  "closed without comment",
];

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(`line must be 1-${MAX_LENGTH} chars, got ${text.length}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("line must be a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(text)) {
    throw new Error("line must be printable ASCII only");
  }
  if (text.includes("  ")) {
    throw new Error("line must not contain double spaces");
  }
  if (text !== text.trim()) {
    throw new Error("line must not have leading or trailing space");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("line must end with punctuation");
  }
  let cursor = -1;
  for (const beat of beats) {
    const at = text.indexOf(beat, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or out-of-order topic beat: ${beat}`);
    }
    cursor = at;
  }
  // The brief demands the 99% moment explicitly, and the percentages must
  // add up: two mentions of 99% (the cliff, the obligation) and one 1%.
  const percents = text.match(/\d+%/g) ?? [];
  if (percents.join(",") !== "99%,99%,1%") {
    throw new Error(`percentages must be 99%,99%,1%, got ${percents.join(",")}`);
  }
  if (Buffer.byteLength(text, "utf8") !== text.length) {
    throw new Error("line byte length must equal char length (pure ASCII)");
  }
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outPath, payload);

const readBack = readFileSync(outPath);
if (!readBack.equals(payload)) {
  throw new Error("entry.txt read-back does not match written bytes");
}

console.log(line);
