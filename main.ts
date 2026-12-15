// main.ts — hand-in for Twinlight Atelier, a spot-the-difference game.
//
// Running `node main.ts` copies the playable game (game/) and its
// screenshots (screenshots/) into the output directory and writes
// dossier.json there with the make.fun library vendored beside this
// file. In the grader the output directory is /output; locally,
// MAKEFUN_OUTPUT_DIR stands in for it. The copy is a plain recursive
// walk in sorted order, so two runs write byte-identical output.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      files += copyTree(src, dst);
    } else {
      copyFileSync(src, dst);
      files += 1;
    }
  }
  return files;
}

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ beside main.ts`);
  const copied = copyTree(src, join(outDir, part));
  console.log(`${part}/: ${copied} file(s) copied`);
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json: ${dossier.length} bytes`);
console.log('Twinlight Atelier is ready: open game/index.html in a browser to play.');
