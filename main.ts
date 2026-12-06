// ETH Tomorrow: Sharpest Price Call Wins $3 — make.fun entry (program/v1).
// Bounty: u-hamsyh-eth-tomorrow-sharpest-price-call-wins-3-9e1074d0
// Gate: /output/entry.txt is UTF-8 text of 1-600 characters, not only
// white space. Judge: a clear ETH call for tomorrow with a price
// target, a causal thesis (flows, liquidity, positioning), a single
// view argued at full strength, and a precise checkable invalidation.
// Anchored to fresh prices (CoinGecko, 2026-12-06T00:18Z): ETH
// $1,335.93 (-5.5% 24h), BTC $43,221 (-4.1%), SOL $56.88 (+0.1%) —
// ETH-specific softness, not broad panic.
//
// Three angles considered:
//  A) Oversold bounce long to $1,420. Mechanism is just "oversold" —
//     lore, not flows — and it fights ETH's bleed against BTC.
//  B) Bearish continuation: relative bleed + thin weekend books make
//     the bid under $1,300 mostly stops; a push through liquidates
//     late longs into a vacuum and Monday flow follows BTC. A causal
//     chain with a checkable shelf. PICKED.
//  C) Chop range $1,300-$1,360. Hedges both ways; the brief punishes
//     a call that either outcome satisfies.
// Shrink pass: every sentence carries mechanism or a level; no
// headline filler, no second thesis.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Call: ETH $1,270 tomorrow (range $1,255–$1,285), down from $1,336. " +
  "Thesis: ETH is bleeding against BTC (-5.5% vs -4.1% today) while SOL holds flat, so this is ETH-specific selling on thin weekend books, and the bid under $1,300 is mostly stops, not buyers — one push through $1,300 liquidates late longs into a vacuum, and Monday spot flow follows BTC's lead instead of rescuing ETH. " +
  "Invalidation: a 4h close back above $1,390 with ETH/BTC reclaiming today's breakdown — that proves buyers, not stops, own the shelf.";

function priceAfter(text: string, label: string): number {
  const match = text.match(new RegExp(`${label}[^$]*\\$([0-9,]+)`));
  if (!match) throw new Error(`missing price after ${label}`);
  return Number(match[1].replace(/,/g, ""));
}

// Gate + judge anchors: 1-600 characters, an ETH call with a target, a
// thesis naming the mechanism, and an invalidation level that sits on
// the opposite side of spot from the target.
function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 600) {
    throw new Error(`entry must be 1-600 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (!/\bETH\b/.test(text) || !/tomorrow/i.test(text)) {
    throw new Error("entry must call ETH tomorrow");
  }
  if (!/Thesis:/.test(text) || !/Invalidation:/.test(text)) {
    throw new Error("entry must carry a thesis and an invalidation");
  }
  if (!/stops|liquidat/i.test(text) || !/thin weekend|liquidity|books/i.test(text)) {
    throw new Error("thesis must name a mechanism: positioning and liquidity");
  }
  if (/either way|could go up or down|hard to say/i.test(text)) {
    throw new Error("entry must take a single view, not hedge both ways");
  }
  const target = priceAfter(text, "Call:");
  const invalidation = priceAfter(text, "Invalidation:");
  const spot = 1336;
  if (!(target < spot && spot < invalidation)) {
    throw new Error(
      `bearish call needs target < spot < invalidation, got ${target} / ${spot} / ${invalidation}`,
    );
  }
  // The quoted range must bracket the point target, so the call reads
  // as one level with a tolerance band, not two different calls.
  const range = text.match(/range \$([0-9,]+)–\$([0-9,]+)/);
  if (!range) throw new Error("call must quote a range around the target");
  const low = Number(range[1].replace(/,/g, ""));
  const high = Number(range[2].replace(/,/g, ""));
  if (!(low < target && target < high)) {
    throw new Error(`range ${low}-${high} must bracket target ${target}`);
  }
}

function selfTest(): void {
  const invalid = [
    "",
    "ETH will probably go up tomorrow, trust me.",
    "Call: ETH $1,270 tomorrow. Thesis: stops under $1,300 on thin weekend books liquidate longs.",
    "Call: ETH $1,270 tomorrow. Thesis: stops under $1,300 on thin weekend books liquidate longs. Invalidation: $1,200.",
    "Call: ETH $1,270 tomorrow. Thesis: stops under $1,300 on thin weekend books liquidate longs, though it could go up or down. Invalidation: $1,390.",
    "Call: ETH $1,270 tomorrow (range $1,300–$1,320). Thesis: stops under $1,300 on thin weekend books liquidate longs. Invalidation: $1,390.",
    `Call: ETH $1,270 tomorrow. Thesis: ${"stops ".repeat(120)} Invalidation: $1,390.`,
  ];
  for (const bad of invalid) {
    let threw = false;
    try {
      validate(bad);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`selfTest: ${JSON.stringify(bad)} should fail`);
  }
}

selfTest();
validate(ENTRY);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const target = join(outputDir, "entry.txt");
writeFileSync(target, ENTRY + "\n", "utf8");

// Read it back: what lands on disk must be exactly the entry we wrote.
const written = readFileSync(target, "utf8").trim();
if (written !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY");
}

console.log(ENTRY);
console.log(
  `chars=${[...ENTRY].length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`,
);
