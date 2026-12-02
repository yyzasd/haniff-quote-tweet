// Quote-Tweet HanifF's Post — entry program (Node 22, standard library only).
//
// The entry is the post itself: a quote-tweet of @HanifF_28's post
// (x.com/HanifF_28/status/2128073829348266378) from @Yyzerag2qi, carrying
// @HanifF_28 and play code makefun-spatula-wreath-cinnamon, with the picture
// image.png (drawn in the build session with Python/PIL) attached. The house
// reads the post's counts from X; nothing this program writes is scored. All
// it has to do is copy POST.json from the repository root to /output/POST.json
// and exit 0, writing the same bytes on every run. The address it copies names
// one post (the entry hands in a single post); the shape is checked here so a
// typo fails loudly instead of reaching the gate.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POST.json');
const target = join(OUTPUT_DIR, 'POST.json');

mkdirSync(OUTPUT_DIR, { recursive: true });

let payload: Buffer;
try {
  payload = readFileSync(source);
} catch (err) {
  console.error(`POST.json could not be read from ${source}: ${(err as Error).message}`);
  process.exit(1);
}

// The file must parse as {"url": "<one X post address>"}.
// Refuse to write anything else, so a bad file fails loudly here instead of
// silently handing the gate an empty or malformed address.
let parsed: unknown;
try {
  parsed = JSON.parse(payload.toString('utf8'));
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const url = (parsed as { url?: unknown } | null)?.url;
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  typeof url !== 'string' ||
  !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(url)
) {
  console.error('POST.json must hold {"url": "<one X post address>"}');
  process.exit(1);
}

writeFileSync(target, payload);
