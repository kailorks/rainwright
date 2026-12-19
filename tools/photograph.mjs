// Photographs scenes of the running game.   node tools/photograph.mjs            everything in shots.json
//                                           node tools/photograph.mjs <query> <file> [<query> <file> ...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const asked = process.argv.slice(2), list = [];
for (let i = 0; i < asked.length; i += 2) list.push({ query: asked[i], file: asked[i + 1] });
if (!list.length) for (const s of JSON.parse(readFileSync('shots.json', 'utf8'))) list.push({ query: s.query, file: `screenshots/${s.name}` });
mkdirSync('screenshots', { recursive: true });
const game = await openGame();
for (const s of list) {
  await game.go(s.query);
  await game.rest(500);
  const ok = await game.until("document.body?.dataset.ready === 'yes'", 120);
  await game.rest(350);
  let quality = 94, shot = await game.photo(quality);
  while (shot.length > 250 * 1024 && quality > 40) shot = await game.photo((quality -= 3));
  writeFileSync(s.file, shot);
  console.log(s.file, ok ? `at ${await game.run('document.body.dataset.t')} s` : 'NEVER READY', shot.length, 'bytes, quality', quality);
}
console.log([...new Set([...game.errors, ...game.missing.map((m) => 'missing ' + m)])].join('\n').slice(0, 3000));
await game.close();
