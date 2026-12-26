import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Eight Arms, One Ramen Pot.
// The illustration lives beside this program as entry-source.png: a focused
// octopus chef in a hachimaki headband running a busy ramen kitchen, every
// tentacle on a different job at once (noodles up with chopsticks, ladling
// broth, cracking an egg, sprinkling scallions, flipping a pan, placing
// nori, wiping sweat) while steaming bowls line the warm lantern-lit
// counter. This program copies that square picture to the output directory
// as entry.png, which is the file the competition gate reads.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Revision: check the picture against the competition gate before writing
// anything, so a swapped or truncated source fails loudly here instead of
// silently producing an invalid entry. The gate wants a whole PNG, exactly
// 1024 by 1024 pixels, at most 1 MiB. Width and height sit big-endian in
// the IHDR chunk, right after the 8-byte PNG signature and chunk header.
const png = readFileSync(join(here, "entry-source.png"));
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!signature.every((byte, i) => png[i] === byte)) {
  throw new Error("entry-source.png is not a PNG");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry-source.png is ${width}x${height}, want 1024x1024`);
}
if (png.length > 1048576) {
  throw new Error(`entry-source.png is ${png.length} bytes, over 1 MiB`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
