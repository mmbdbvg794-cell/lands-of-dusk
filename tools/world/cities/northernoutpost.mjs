// The Northern Outpost: a stone fort on the snowfield at the top of the
// world, south of flan's "Northern Outpost" sign (1496,54). Built by
// tools/world/city.mjs. Garrisoned 2026-11-26: the King's soldiers, two
// shops. Snow creatures 2026-12-05 (below). Quests 2026-12-10, each
// needing the one before (God tab quest wizard shape, js/quests.js):
//   1 Wolves at the Wall   Sergeant Brask: 6 frost wolves
//   2 Bear Weather         Sergeant Brask: 2 frost bears, a frost pelt
//                          (the bears' 40% drop) for Quartermaster Sigrun
//   3 Old Armour           Scout Halla: the north-western shore (1446,48),
//                          2 ice skeletons, then word to Knight-Commander Vane
//                          (a rumour of whose they are; no answer)
//
//   the fort's walls                          1494-1524, 57-77
//   the gate, in the north wall, facing the sign   1509,57
//   four corner towers, torches at the gate and the keep's door
//   barracks (north-west): four beds and a chest
//   storehouse and forge (north-east): forge, anvil, barrels, chest
//   the keep (south): the commander's bed, a chair, a chest
//   the yard: a campfire and a well; a packed-earth road from the sign
//
// The garrison (humans of Kingshaven):
//   Knight-Commander Vane, in the keep             1511,71
//   Sergeant Brask, drilling in the yard            1511,62
//   Quartermaster Sigrun (stores), storehouse       1516,62, shop 1516,63
//   Armourer Tolk (arms), at the forge              1519,64, shop 1518,64
//   Fort Guards inside the gate                     1508,58 and 1510,58
//   Fort Soldiers: one off duty in the barracks, one at the campfire
//   Scout Halla, outside the gate                   1512,55
//
// The snowfield round it (2026-12-05), weakest nearest:
//   frost wolves (28 HP), packs of three 20-35 squares out: west (1470,60),
//     south (1489,91) and east (1541,47)
//   frost bears (80 HP), alone, further: 1475,49, 1550,55, 1452,105
//   ice skeletons (125 HP), a pair on the far north-western shore (1446,48)
// Every one on open snow or stony ground with open squares all round.
//
// Every building stands at least two squares clear of the walls, the
// towers and each other, so the whole yard can be walked round. (The
// first version, 2026-11-20 03:41, had them against the walls, which left
// one-square pockets reachable only diagonally; this one replaces it: it
// covers all of the old one, puts snow back on every square it doesn't
// build, and takes away the old props.)
//
// It may build over the snow (109, with rocks 58 and stony ground 122)
// and the first version's tiles. The Skeleton knights and Water Shades at
// 1513-1514, 41-48 are outside it, to the north-east, and stay.
import { newQuest, newStep, mergeQuest, questDepth } from '../../../js/quests.js';

const SNOW = 109;
const OLD_FORT = [59, 58, 62, 63, 40, 24, 23, 20, 158, 159];
const VANE = 'Knight-Commander Vane', BRASK = 'Sergeant Brask', SIGRUN = 'Quartermaster Sigrun';
const TOLK = 'Armourer Tolk', HALLA = 'Scout Halla', GUARD = 'Fort Guard', SOLDIER = 'Fort Soldier';

const quest = (id, fields, steps) => {
  const q = newQuest(id);
  Object.assign(q, fields, { offer: { ...q.offer, ...fields.offer }, reward: { ...q.reward, ...fields.reward } });
  q.steps = steps.map(([kind, npc, s]) => ({ ...newStep(kind, npc), ...s }));
  return q;
};
const SHORE = [1446, 48];

const QUESTS = [
  quest('no_wolves', {
    title: 'Wolves at the Wall',
    giver: BRASK,
    offer: {
      says: 'Wolves keep sniffing at the gate. Go out and thin them.',
      accept: 'I will go',
      acceptReply: 'Packs west, south and east. Six will do.',
      decline: 'Not now',
      declineReply: 'Then stay out of the drill line.',
    },
    reminder: 'Six frost wolves. West, south or east of the fort.',
    reward: { gold: 50, exp: 120, items: ['iron gloves'], says: 'Gloves. Cold hands drop swords.' },
    after: 'Wolves come back. So do you, I hope.',
  }, [
    ['kill', '', { mob: 'frost wolf', count: 6, what: 'frost wolves slain', journal: 'Kill 6 frost wolves on the snow round the Northern Outpost.' }],
    ['talk', BRASK, { says: 'Back. All your fingers?', answer: 'Six wolves down', reply: 'Good. The gate will be quieter tonight.', journal: 'Tell Sergeant Brask the wolves are thinned.' }],
  ]),

  quest('no_bears', {
    title: 'Bear Weather',
    giver: BRASK,
    requires: 'no_wolves',
    offer: {
      says: 'Frost bears are coming closer. And Sigrun wants a pelt for the barracks.',
      accept: 'I will hunt them',
      acceptReply: 'Two bears, one good pelt. They range alone, far out.',
      decline: 'Not now',
      declineReply: 'Fair. They\'re big.',
    },
    reminder: 'Two frost bears, and a pelt for Sigrun. They range alone, far out.',
    reward: { gold: 80, exp: 220, items: ['iron helmet'], says: 'Wear this. Bears go for the head.' },
    after: 'The barracks are warmer for it.',
  }, [
    ['kill', '', { mob: 'frost bear', count: 2, what: 'frost bears slain', journal: 'Kill 2 frost bears. They range alone, far out on the snow.' }],
    ['bring', SIGRUN, { item: 'frost pelt', take: true, says: 'Brask said you might bring me something.', answer: 'A frost pelt', reply: 'Thick. The barracks will thank you.', journal: 'Bring a frost pelt to Quartermaster Sigrun. The bears sometimes drop one.' }],
    ['talk', BRASK, { says: 'Well?', answer: 'Two bears, one pelt', reply: 'Not bad. Not bad at all.', journal: 'Tell Sergeant Brask the bears are dealt with.' }],
  ]),

  quest('no_bones', {
    title: 'Old Armour',
    giver: HALLA,
    requires: 'no_bears',
    offer: {
      says: 'More of them now. Bones in armour, on the far shore north-west.',
      accept: 'I will look',
      acceptReply: 'Follow the shore west. Don\'t get caught alone.',
      decline: 'Not now',
      declineReply: 'They aren\'t going anywhere. That\'s the trouble.',
    },
    reminder: 'The far shore, north-west of the fort. Bones in armour.',
    reward: { gold: 120, exp: 350, items: ['steel helmet'], says: 'Take this. You\'ve earned it.' },
    after: 'Keep your eyes on the ice.',
  }, [
    ['place', '', { x: SHORE[0], y: SHORE[1], radius: 4, what: 'the north-western shore', arrive: 'Frost-rimed bones lie on the stones. Some of them are standing up.', journal: 'Go to the far shore north-west of the Northern Outpost.' }],
    ['kill', '', { mob: 'ice skeleton', count: 2, what: 'ice skeletons broken', journal: 'Break 2 ice skeletons on the north-western shore.' }],
    ['talk', VANE, { says: 'Halla says you went to the shore. What walks there?', answer: 'Skeletons, in old armour', reply: 'Old armour, old crowns. I\'ve heard a name I won\'t say out here.', journal: 'Tell Knight-Commander Vane what walks on the shore.' }],
  ]),
];
const depths = {};
for (const q of QUESTS) depths[q.id] = q.depth = questDepth(q, (id) => depths[id]);
const withQuests = (name, dlg) => QUESTS.reduce((d, q) => mergeQuest(d, q, name), dlg);

const ask = (label, reply) => ({ label, reply, effects: [] });
const bye = ask('Farewell', 'Keep warm.');
const talk = (text, answers) => ({ shouts: [], stages: [{ when: { kind: 'always', value: '' }, says: text, answers: [...answers, bye] }] });

const VANE_DLG = talk('You came a long way to see snow. Speak.', [
  ask('This fort?', 'The King\'s furthest post. We watch the north so Kingshaven needn\'t.'),
  ask('The north?', 'Ice, then more ice. What lives past it, I\'d like to know too.'),
  ask('Supplies?', 'Sigrun keeps the stores. Tolk keeps the steel sharp.'),
]);
const BRASK_DLG = talk('Stand up straight when you talk to me. Better.', [
  ask('Drill?', 'Twice a day, snow or no snow. Cold hands drop swords.'),
  ask('Recruits?', 'The King sends boys. The cold sends back soldiers.'),
]);
const SIGRUN_DLG = talk('Stores. Stand in front of me and open the Shop tab.', [
  ask('The cold?', 'Eat, drink, sleep near the fire. That\'s the whole secret.'),
]);
const TOLK_DLG = talk('Steel\'s dear up here. So\'s warmth. Buying?', [
  ask('The forge?', 'Warmest room in the fort. Don\'t tell the Commander.'),
]);
const HALLA_DLG = talk('Quiet. Listen. ...Nothing. Good.', [
  ask('Out there?', 'North-east, by the frozen water, something walks in old armour. It doesn\'t feel the cold.'),
  ask('Kingshaven?', 'South. A long way south.'),
]);
const GUARD_DLG = talk('State your business. ...Fine. In you go.', [
  ask('Trouble?', 'Things come down off the ice at night. We send them back.'),
]);
const SOLDIER_DLG = talk('Off duty. Unless you brought something hot.', [
  ask('Long posting?', 'Two winters. Up here it\'s all one winter.'),
]);

const OLD_PROPS = [
  ['bed', 1496, 61], ['bed', 1496, 62], ['bed', 1496, 63], ['bed', 1496, 64], ['chest', 1499, 61],
  ['forge', 1516, 61], ['anvil', 1515, 61], ['barrel', 1516, 64], ['barrel', 1515, 64], ['chest', 1513, 64],
  ['bed', 1510, 67], ['chair', 1506, 69], ['chest', 1502, 67], ['campfire', 1503, 63], ['well', 1509, 63],
];

export default {
  name: 'Northern Outpost',
  origin: [1494, 53],
  size: [31, 25],
  seed: 7,
  mayBuild: (t) => t === SNOW || t === 122 || OLD_FORT.includes(t),
  build(p) {
    const at = (x, y) => [x - 1494, y - 53];
    for (const [name, x, y] of OLD_PROPS) p.dropProp(name, ...at(x, y));
    p.dropProp('Scout Wenna', ...at(1512, 55)); // renamed Scout Halla 2026-11-26 (Wenna is taken)

    // The first version's road and its old gate approach go back to snow;
    // the new road runs from the sign to the new gate.
    p.fill(...at(1494, 55), 31, 2, SNOW);
    p.path([at(1497, 55), at(1509, 55), at(1509, 56)], 'e');

    // The curtain wall, snow inside it, the gate and its torches.
    p.fill(...at(1494, 57), 31, 21, 'S');
    p.fill(...at(1495, 58), 29, 19, SNOW);
    p.set(...at(1509, 57), 'D');
    p.set(...at(1508, 57), 'i');
    p.set(...at(1510, 57), 'i');

    // Corner towers.
    for (const [x, y] of [[1494, 57], [1522, 57], [1494, 75], [1522, 75]]) p.fill(...at(x, y), 3, 3, 's');

    // Barracks, north-west, door on the yard side.
    p.building(...at(1498, 61), 7, 6, { wall: '#', floor: 'P', doors: [['e', 2]] });
    for (const y of [62, 63, 64, 65]) p.prop('bed', ...at(1499, y));
    p.prop('chest', ...at(1503, 62));

    // Storehouse and forge, north-east, door on the yard side.
    p.building(...at(1514, 61), 7, 6, { wall: '#', floor: 'P', doors: [['w', 2]] });
    p.prop('forge', ...at(1519, 62));
    p.prop('anvil', ...at(1518, 62));
    p.prop('barrel', ...at(1519, 65));
    p.prop('barrel', ...at(1518, 65));
    p.prop('chest', ...at(1515, 65));

    // The keep, south, its door facing the gate; a clear row behind it.
    p.building(...at(1504, 69), 11, 6, { wall: 'S', floor: 'k', doors: [['n', 5]] });
    p.set(...at(1508, 69), 'i');
    p.set(...at(1510, 69), 'i');
    p.prop('bed', ...at(1513, 70));
    p.prop('chair', ...at(1509, 72));
    p.prop('chest', ...at(1505, 70));

    // The yard: a road from the gate to the keep, a campfire and a well.
    p.path([at(1509, 58), at(1509, 68)], 'e');
    p.prop('campfire', ...at(1506, 67));
    p.prop('well', ...at(1512, 67));

    // The garrison.
    const npc = (name, look, desc, x, y, dlg) => p.npc({ name, look, desc, x: x - 1494, y: y - 53, dlg });
    npc(VANE, 'Royal Guard', 'Knight-Commander Vane, grey at the temples, a fur over his plate.', 1511, 71, withQuests(VANE, VANE_DLG));
    npc(BRASK, 'Guard', 'Sergeant Brask, broad as a door, breath steaming.', 1511, 62, withQuests(BRASK, BRASK_DLG));
    npc(SIGRUN, 'Villager Woman', 'Quartermaster Sigrun, a tally slate in her mittened hand.', 1516, 62, withQuests(SIGRUN, SIGRUN_DLG));
    p.merchant(...at(1516, 63), ['ale', 'water', 'sandwich', 'full waterskin', 'minor healing potion', 'healing potion'], 'Sigrun\'s Stores');
    npc(TOLK, 'Villager Man', 'Armourer Tolk, soot to the elbows, the only warm man in the fort.', 1519, 64, TOLK_DLG);
    p.merchant(...at(1518, 64), ['short sword', 'iron sword', 'war axe', 'bronze shield', 'iron shield', 'bronze helmet', 'bronze suit', 'leather gloves', 'leather leggings'], 'Tolk\'s Forge');
    npc(HALLA, 'Woman', 'Scout Halla, white furs over leather, eyes on the horizon.', 1512, 55, withQuests(HALLA, HALLA_DLG));
    npc(GUARD, 'Guard', 'A soldier of the Northern Outpost, frost in his beard.', 1508, 58, GUARD_DLG);
    p.prop(GUARD, ...at(1510, 58));
    npc(SOLDIER, 'Guard', 'A soldier of the Northern Outpost, off duty and cold anyway.', 1501, 64, SOLDIER_DLG);
    p.prop(SOLDIER, ...at(1507, 66));

    // Snow creatures: wolf packs nearest, bears further, skeletons far.
    for (const [x, y] of [[1470, 58], [1472, 60], [1469, 62], [1489, 92], [1487, 90], [1491, 90], [1540, 45], [1543, 47], [1541, 49]]) p.mob('frost wolf', 1, ...at(x, y));
    for (const [x, y] of [[1475, 49], [1550, 55], [1452, 105]]) p.mob('frost bear', 1, ...at(x, y));
    for (const [x, y] of [[1445, 47], [1448, 49]]) p.mob('ice skeleton', 1, ...at(x, y));

    for (const q of QUESTS) p.quest(q);
  },
};
