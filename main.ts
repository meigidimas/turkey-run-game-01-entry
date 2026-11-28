// Gobble Run's hand-in program (Node 22, standard library only).
//
// It hands the entry in: game/ and screenshots/ are copied from beside this
// file into the output directory, and /output/dossier.json is written with
// buildDossier from the vendored make.fun library, which is the summary the
// judge reads. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice in the grader and both runs must write the same
// bytes, so it does nothing time- or random-dependent: a plain copy plus
// the dossier the library derives from the files themselves.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, as the kit's reference/gate.json states them: the
// dossier text is capped at 160 KiB, at most 4 screenshots of at most
// 256 KiB each, and game/ holds at most 993 files and directories in all,
// at most 48 MiB, with no path over 1000 bytes. game/ counts beside the
// platform's own /output cap of 1000 entries and 64 MiB, which game/,
// screenshots/ and dossier.json share, so the entry stays far under them.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countEntries(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    total += 1;
    if (statSync(path).isDirectory()) total += countEntries(path);
  }
  return total;
}

function handIn() {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('game/ is missing from the repository');
  if (!existsSync(join(gameDir, 'index.html'))) throw new Error('game/index.html is missing');

  // The gate needs 3 or 4 screenshots; refuse to hand in a set that is
  // short or overfull instead of letting the entry fail there.
  const shotNames = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.'))
    : [];
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(`screenshots/ holds ${shotNames.length} images; the gate needs 3 or 4`);
  }

  mkdirSync(outputDir, { recursive: true });
  cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(shotsDir)) cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

  // Make sure the copy actually landed before the dossier is built from it:
  // a silent copy failure must fail the hand-in here, not at the gate.
  if (!existsSync(join(outputDir, 'game', 'index.html'))) {
    throw new Error('game/index.html did not land in the output directory');
  }
  const copiedShots = readdirSync(join(outputDir, 'screenshots')).filter((name) => !name.startsWith('.'));
  if (copiedShots.length !== shotNames.length) {
    throw new Error(`only ${copiedShots.length} of ${shotNames.length} screenshots landed in the output directory`);
  }

  const dossier = buildDossier(outputDir, DOSSIER_OPTIONS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  console.log(
    `Gobble Run handed in: ${countEntries(join(outputDir, 'game'))} game entries, ` +
    `${shotNames.length} screenshots, dossier ${dossier.length} bytes.`,
  );
}

handIn();
