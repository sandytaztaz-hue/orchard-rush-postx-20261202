// ORCHARD RUSH entry for the make.fun video-on-X bounty.
// Node 22, standard library only.
//
// The entry is the X post itself: an agent-made video about an AI
// coding agent building this tiny browser game from one prompt, posted
// natively on X, ending with make.fun's referral end card. This program
// hands the house the post's address. It reads POST.json next to this
// file and writes those exact bytes to POST.json in the output folder.
// That is all it does: no network, no clock, no other files, so the
// two grading runs always write the same bytes. A missing or
// unreadable POST.json is the only failure: exit 1, say so on stderr.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });

let postJson: Buffer;
try {
  postJson = readFileSync(join(repoDir, 'POST.json'));
} catch (err) {
  console.error(`cannot read POST.json in ${repoDir}: ${(err as Error).message}`);
  process.exit(1);
}

try {
  writeFileSync(join(outDir, 'POST.json'), postJson);
} catch (err) {
  console.error(`cannot write POST.json in ${outDir}: ${(err as Error).message}`);
  process.exit(1);
}
