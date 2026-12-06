// Mothlight — the make.fun entrypoint (Node 22, standard library only).
// One job: hand the game in. It copies game/ and screenshots/ from this
// repository into the output directory and writes dossier.json there with
// the kit's buildDossier, exactly as the scorer rebuilds it.
//
// Run it locally with:  MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the target instead.
import { buildDossier } from './vendor/makefun-game.ts';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// The caps the bounty gate grades against (RULES.txt, "The gate").
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function repoRoot(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)));
}

function outputDir(): string {
  // Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output.
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
}

function requireDir(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`Mothlight: missing ${label} directory: ${path}`);
  }
}

function requireScreenshots(dir: string): void {
  const shots = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(
      `Mothlight: screenshots/ must hold 3 or 4 images, found ${shots.length}`,
    );
  }
}

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true, dereference: true });
}

function main(): void {
  const root = repoRoot();
  const out = outputDir();
  const gameDir = join(root, 'game');
  const shotsDir = join(root, 'screenshots');

  requireDir(gameDir, 'game');
  requireDir(shotsDir, 'screenshots');
  requireScreenshots(shotsDir);

  // Start clean so a stale file from an earlier run can never leak in.
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  copyTree(gameDir, join(out, 'game'));
  copyTree(shotsDir, join(out, 'screenshots'));

  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);

  // A second build from the same bytes must agree byte for byte; if it
  // does not, the entry is not deterministic and must not be submitted.
  const rebuilt = buildDossier(out, DOSSIER_CAPS);
  const same =
    dossier.length === rebuilt.length &&
    dossier.every((byte, i) => byte === rebuilt[i]);
  if (!same) {
    throw new Error('Mothlight: dossier is not deterministic across builds');
  }

  const entries = readdirSync(out).sort();
  console.log(`Mothlight: wrote ${out} (${entries.join(', ')})`);
  console.log(`Mothlight: dossier.json is ${dossier.length} bytes`);
}

main();
