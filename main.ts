// Entry for u-mfnakmal-one-egg-one-legendary-breakfast-92906f22 (Node 22+, standard library only, no network).
// The breakfast photograph is prepared offline and shipped as entry.png in this repo;
// at run time this program only copies that file to the output directory.
// MAKEFUN_OUTPUT_DIR stands in for /output when running outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// MAKEFUN_BOT_DIR names this repo tree in the grader (mounted at /bot); it is tried
// as a fallback so the copy still works if the working directory differs.
// Runs identically under Node and Bun: node:fs / node:path / node:url only.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const here = dirname(fileURLToPath(import.meta.url));
const candidates = [
  join(here, 'entry.png'),
  ...(process.env.MAKEFUN_BOT_DIR ? [join(process.env.MAKEFUN_BOT_DIR, 'entry.png')] : []),
  join(process.cwd(), 'entry.png'),
  '/bot/entry.png',
];

const src = candidates.find((p) => existsSync(p));
if (!src) {
  console.error('entry.png not found; tried: ' + candidates.join(', '));
  process.exit(1);
}

const bytes = readFileSync(src);
const isPng = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
if (!isPng && !isJpeg) {
  console.error('entry.png is neither PNG nor JPEG');
  process.exit(1);
}
if (bytes.length > 1048576) {
  console.error('entry.png exceeds 1 MiB: ' + bytes.length);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, 'entry.png');
copyFileSync(src, dest);
const written = statSync(dest).size;
if (written !== bytes.length) {
  console.error('copy size mismatch: ' + written + ' vs ' + bytes.length);
  process.exit(1);
}
console.log('wrote ' + dest + ' (' + written + ' bytes)');
