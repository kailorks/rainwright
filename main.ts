// Hands Rainwright in: copies the static game and its photographs to the output folder, then has the kit's own
// library write dossier.json from them. Node 22, standard library only, nothing fetched.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const home = fileURLToPath(new URL('.', import.meta.url));
const delivered = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// the same limits the scorer keeps, so anything it would refuse is refused here first
const limits: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

for (const folder of ['game', 'screenshots']) {
  mkdirSync(join(delivered, folder), { recursive: true });
  cpSync(join(home, folder), join(delivered, folder), { recursive: true });
}

try {
  writeFileSync(join(delivered, 'dossier.json'), buildDossier(delivered, limits));
  const modules = readdirSync(join(delivered, 'game', 'src'), { recursive: true }).filter((name) => String(name).endsWith('.js')).length;
  const photographs = readdirSync(join(delivered, 'screenshots')).length;
  console.log(`Rainwright delivered: ${modules} modules, ${photographs} photographs.`);
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  console.error(problem.message);
  process.exitCode = 1;
}
