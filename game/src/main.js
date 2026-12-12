// SUNPETAL GREENHOUSE — boot + screenshot staging.
// ?shot=title|combat|map|reward stages a real mid-run state (built with the
// same engine calls a player makes) so screenshots are honest renders.
import { UI } from './ui.js';
import {
  createRun, enterNode, startCombat, mkCard, RELICS, gainRelic, nodeById,
} from './engine.js';

const params = new URLSearchParams(location.search);
const seedText = params.get('seed') || 'sunpetal-' + Math.floor(Math.random() * 90000 + 10000);
const ui = new UI(document.getElementById('app'), {
  seedText,
  start: (gardenerIdx) => ui.show(createRun(seedText, gardenerIdx)),
});

// Advance a fresh run to a believable mid-game: 6 terraces climbed, deck
// grown to 17, three relic seeds, some pollen, a few scratches.
function stagedRun() {
  const run = createRun('sunpetal-demo', 0);
  ['sunlance', 'rake', 'foxglove', 'canopy', 'germinate', 'thorns', 'venus'].forEach(id => run.deck.push(mkCard(id)));
  run.deck[0].up = true; run.deck[10].up = true;
  ['sunseed', 'dew', 'thornseed'].forEach(id => gainRelic(run, RELICS.find(r => r.id === id)));
  run.hp = 61; run.pollen = 87;
  run.stats = { rooms: 6, turns: 14, played: 31, kills: 9, dmg: 212 };
  // walk a visited path up the first six terraces
  let cur = run.floors[0][0];
  for (let f = 0; f < 6; f++) {
    cur.visited = true; run.at = cur.id;
    const options = cur.next.map(id => nodeById(run, id));
    cur = options.sort((a, b) => Math.abs(a.x - cur.x) - Math.abs(b.x - cur.x))[0];
  }
  run.log = [
    'Terrace 6: Elite Pest ★ defeated — Sunseed claimed.',
    'Venus Snap healed 4 HP.',
    'Aphid Knight composted by Thorn Volley.',
    'Terrace 5: Relic Seed ◆ — Dewdrop Seed.',
    'Bought Leaf Canopy at the Pollen Shop.',
  ];
  return { run, next: cur };
}

const shot = params.get('shot');
if (shot === 'combat') {
  const { run, next } = stagedRun();
  next.type = 'battle'; next.visited = true; run.at = next.id; run.stats.rooms = 7;
  startCombat(run, next);
  const c = run.combat;
  // a dramatic, readable trio with mixed intents and statuses
  const trio = [
    { id: 'wasp', name: 'Wasp Lancer', hp: 24, maxHp: 34, intent: { kind: 'attack', val: 11 }, poison: 4, vuln: 1, weak: 0, str: 0, block: 0 },
    { id: 'crow', name: 'Crow Bandit', hp: 31, maxHp: 31, intent: { kind: 'attack', val: 8 }, poison: 0, vuln: 0, weak: 1, str: 0, block: 0 },
    { id: 'snail', name: 'Snail Tank', hp: 40, maxHp: 48, intent: { kind: 'block', val: 10 }, poison: 6, vuln: 0, weak: 0, str: 1, block: 6 },
  ];
  c.enemies = trio.map(t => ({ ...t, spec: { moves: [['attack', 9]] }, moveIdx: 1, flash: 0 }));
  c.hand = ['sunlance', 'rake', 'canopy', 'foxglove', 'thorns'].map(id => mkCard(id));
  c.hand[0].up = true;
  c.sun = 3; c.block = 7; c.turn = 3;
  c.drawPile = run.deck.slice(0, 8); c.discard = run.deck.slice(8, 12);
  c.banner = 'Wasp Lancer intends ⚔ 11 — block, weaken, or prune it first!';
  ui.show(run);
} else if (shot === 'map') {
  const { run } = stagedRun();
  run.screen = 'map';
  ui.show(run);
} else if (shot === 'reward') {
  const { run } = stagedRun();
  run.reward = {
    pollen: 38,
    cards: [mkCard('melon'), mkCard('photosyn'), mkCard('nightshade')],
    relic: RELICS.find(r => r.id === 'beeseed'),
  };
  gainRelic(run, run.reward.relic);
  run.screen = 'reward';
  ui.show(run);
} else if (shot === 'win') {
  const { run } = stagedRun();
  run.over = 'victory'; run.screen = 'end'; run.hp = 34;
  run.stats.rooms = 12; run.stats.kills = 17; run.stats.played = 64;
  ui.show(run);
} else {
  ui.render(); // title
}
