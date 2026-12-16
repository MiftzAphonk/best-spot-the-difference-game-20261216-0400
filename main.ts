// Twin Conservatories — a spot-the-difference menagerie (Node 22).
//
// The game itself is the static site in game/: index.html plus three ES
// modules (src/main.js, src/scenes.js, src/art.js, src/audio.js), painted
// entirely with canvas vector art and synthesized WebAudio sound. It makes
// no network requests and loads no external assets, so it plays offline in
// a desktop browser straight from its own files.
//
// This program is the hand-in step: it copies game/ and screenshots/ from
// beside this file into the output directory (/output, or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json there
// with the vendored make.fun library, under the scorer's caps.
//
// Play locally:  node serve.ts        then open http://localhost:8080
// Hand in:       mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots of 256 KiB each, a bounded
// game/ tree, and a text budget for the source outline in the dossier.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${out} — Twin Conservatories is ready to hand in.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
