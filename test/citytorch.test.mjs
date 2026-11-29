// Run with: node test/citytorch.test.mjs
// A wall torch in a town plan ('i') takes the torch tile for its wall.
import assert from 'node:assert/strict';
import { torchFor, TORCH_ON } from '../tools/world/city.mjs';
import { TORCH_ON as LIGHTS_TORCH_ON } from '../tools/world/lights.mjs';

// One row of a plan, the torch at index i.
const row = (s, i) => (dx, dy) => (dy === 0 ? (s[i + dx] ?? ' ') : ' ');

assert.equal(torchFor(row('SSiSS', 2)), 160, "in a stone wall ('S', 59)");
assert.equal(torchFor(row('ssiss', 2)), 161, "in a darker stone wall ('s', 58)");
assert.equal(torchFor(row('SiDiS', 1)), 160, 'beside a door: looks past it to the wall');
assert.equal(torchFor(row('SiDiS', 3)), 160);
assert.equal(torchFor(row('##i##', 2)), 165, "in a wooden wall ('#', 62)");
assert.equal(torchFor(row('BBiBB', 2)), 164, "in a brick wall ('B', 60)");
assert.equal(torchFor(row(' ,i, ', 2)), 24, 'no wall found: the old torch');
assert.equal(torchFor(row('SSiss', 2)), 24, 'two kinds of wall: the old torch');
assert.equal(torchFor(row([11, 11, 'i', 11, 11], 2)), 24, 'in rubble (11): 24');
assert.equal(torchFor(row([98, 'i', 98], 1)), 162, 'tile numbers in the plan count too');
// A wall above and below (a torch in a side wall).
assert.equal(torchFor((dx, dy) => (dx === 0 && dy !== 0 ? 'S' : ',')), 160);

// The same table the lighting script uses, and every torch it names lights up.
assert.deepEqual(TORCH_ON, LIGHTS_TORCH_ON);
const lighting = await import('node:fs').then((fs) => fs.readFileSync(new URL('../js/lighting.js', import.meta.url), 'utf8'));
for (const t of Object.values(TORCH_ON)) assert.match(lighting, new RegExp(`\\b${t}: \\{ r: 3\\.2`), `tile ${t} is a light`);

console.log('citytorch: ok');
