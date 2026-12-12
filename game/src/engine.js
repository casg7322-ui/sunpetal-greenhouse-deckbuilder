// SUNPETAL GREENHOUSE — pure game engine (no DOM).
// A bright roguelike deckbuilder: climb 12 glasshouse terraces, prune the
// pests with a growing deck of garden cards, spend sunlight, and melt the
// Frost King before winter takes the greenhouse. Fully seeded/deterministic,
// so the same engine powers the browser game and the Node balance simulator.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hashSeed = (s) => {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

// ---------------------------------------------------------------- cards
// fx fields: dmg, hits, block, poison, vuln, weak, str, draw, sun (energy),
// heal, aoe, allPoison, selfBlockNext... `plus` = upgraded version overrides.
export const CARDS = [
  // starter / common attacks
  { id:'shears',   name:'Pruning Shears', cost:1, type:'Attack', rarity:'starter', art:'shears',  fx:{dmg:8}, plus:{dmg:11}, text:'Deal {dmg}. Snip!' },
  { id:'trowel',   name:'Trowel Jab',     cost:0, type:'Attack', rarity:'common',  art:'trowel',  fx:{dmg:4}, plus:{dmg:6}, text:'Deal {dmg}. Free and cheerful.' },
  { id:'hose',     name:'Hose Blast',     cost:1, type:'Attack', rarity:'common',  art:'hose',    fx:{dmg:6,weak:1}, plus:{dmg:8,weak:2}, text:'Deal {dmg}. Apply {weak} Weak.' },
  { id:'rake',     name:'Rake Sweep',     cost:1, type:'Attack', rarity:'common',  art:'rake',    fx:{dmg:5,aoe:1}, plus:{dmg:7,aoe:1}, text:'Deal {dmg} to ALL pests.' },
  { id:'seedbomb', name:'Seed Bomb',      cost:2, type:'Attack', rarity:'common',  art:'bomb',    fx:{dmg:13}, plus:{dmg:17}, text:'Deal {dmg}. Pop goes the pod.' },
  { id:'thorns',   name:'Thorn Volley',   cost:1, type:'Attack', rarity:'common',  art:'thorn',   fx:{dmg:3,hits:3}, plus:{dmg:4,hits:3}, text:'Deal {dmg} × {hits}.' },
  { id:'sickle',   name:'Harvest Sickle', cost:2, type:'Attack', rarity:'uncommon',art:'sickle',  fx:{dmg:11,draw:1}, plus:{dmg:14,draw:1}, text:'Deal {dmg}. Draw {draw}.' },
  { id:'sunlance', name:'Sunlance',       cost:2, type:'Attack', rarity:'uncommon',art:'lance',   fx:{dmg:10,vuln:2}, plus:{dmg:13,vuln:2}, text:'Deal {dmg}. Apply {vuln} Vulnerable.' },
  { id:'melon',    name:'Melon Drop',     cost:3, type:'Attack', rarity:'rare',    art:'melon',   fx:{dmg:26}, plus:{dmg:34}, text:'Deal {dmg}. Mind the rind.' },
  { id:'bees',     name:'Release the Bees',cost:2,type:'Attack', rarity:'rare',    art:'bees',    fx:{dmg:4,hits:4,aoeHits:1}, plus:{dmg:5,hits:4,aoeHits:1}, text:'Deal {dmg} × {hits} to random pests.' },
  // poison line
  { id:'nettle',   name:'Nettle Sting',   cost:1, type:'Attack', rarity:'starter', art:'nettle',  fx:{dmg:4,poison:3}, plus:{dmg:5,poison:5}, text:'Deal {dmg}. Apply {poison} Poison.' },
  { id:'foxglove', name:'Foxglove Dust',  cost:1, type:'Skill',  rarity:'common',  art:'fox',     fx:{poison:6}, plus:{poison:9}, text:'Apply {poison} Poison.' },
  { id:'nightshade',name:'Nightshade Brew',cost:2,type:'Skill',  rarity:'uncommon',art:'brew',    fx:{allPoison:5}, plus:{allPoison:8}, text:'Apply {allPoison} Poison to ALL pests.' },
  { id:'compost',  name:'Compost Catalyst',cost:1,type:'Power',  rarity:'uncommon',art:'compost', fx:{poisonAmp:1}, plus:{poisonAmp:2}, text:'Power: Poison ticks +{poisonAmp} harder.' },
  // block / skills
  { id:'guard',    name:'Terracotta Guard',cost:1,type:'Skill',  rarity:'starter', art:'pot',     fx:{block:7}, plus:{block:10}, text:'Gain {block} Block.' },
  { id:'canopy',   name:'Leaf Canopy',    cost:2, type:'Skill',  rarity:'common',  art:'canopy',  fx:{block:12}, plus:{block:16}, text:'Gain {block} Block.' },
  { id:'greenwall',name:'Greenhouse Wall',cost:2, type:'Skill',  rarity:'uncommon',art:'wall',    fx:{block:10,draw:1}, plus:{block:13,draw:1}, text:'Gain {block} Block. Draw {draw}.' },
  { id:'mist',     name:'Cooling Mist',   cost:1, type:'Skill',  rarity:'common',  art:'mist',    fx:{block:5,weakAll:1}, plus:{block:7,weakAll:1}, text:'Gain {block} Block. ALL pests {weakAll} Weak.' },
  { id:'bark',     name:'Barkskin',       cost:1, type:'Power',  rarity:'uncommon',art:'bark',    fx:{turnBlock:3}, plus:{turnBlock:4}, text:'Power: gain {turnBlock} Block each turn.' },
  { id:'photosyn', name:'Photosynthesis', cost:1, type:'Power',  rarity:'rare',    art:'photo',   fx:{turnSun:1}, plus:{turnSun:1,draw:1}, text:'Power: +{turnSun} Sunlight every turn.' },
  // draw / energy / utility
  { id:'sunbath',  name:'Sunbath',        cost:0, type:'Skill',  rarity:'starter', art:'sun',     fx:{sun:1,exhaust:1}, plus:{sun:2,exhaust:1}, text:'Gain {sun} Sunlight. Exhaust.' },
  { id:'germinate',name:'Germinate',      cost:1, type:'Skill',  rarity:'common',  art:'sprout',  fx:{draw:2}, plus:{draw:3}, text:'Draw {draw} cards.' },
  { id:'pollinate',name:'Pollinate',      cost:0, type:'Skill',  rarity:'uncommon',art:'pollen',  fx:{draw:1,sun:1,exhaust:1}, plus:{draw:2,sun:1,exhaust:1}, text:'Draw {draw}. Gain {sun} Sunlight. Exhaust.' },
  { id:'fertilize',name:'Fertilizer Rush',cost:1, type:'Skill',  rarity:'uncommon',art:'fert',    fx:{str:2,exhaust:1}, plus:{str:3,exhaust:1}, text:'Gain {str} Strength. Exhaust.' },
  { id:'rain',     name:'Rain Barrel',    cost:1, type:'Skill',  rarity:'common',  art:'rain',    fx:{heal:5,exhaust:1}, plus:{heal:8,exhaust:1}, text:'Heal {heal} HP. Exhaust.' },
  { id:'prune',    name:'Deep Prune',     cost:1, type:'Attack', rarity:'uncommon',art:'prune',   fx:{dmg:9,vuln:1}, plus:{dmg:12,vuln:1}, text:'Deal {dmg}. Apply {vuln} Vulnerable.' },
  { id:'venus',    name:'Venus Snap',     cost:2, type:'Attack', rarity:'uncommon',art:'venus',   fx:{dmg:8,heal:4}, plus:{dmg:11,heal:5}, text:'Deal {dmg}. Heal {heal} HP.' },
  { id:'solarflare',name:'Solar Flare',   cost:3, type:'Attack', rarity:'rare',    art:'flare',   fx:{dmg:12,aoe:1,weakAll:1}, plus:{dmg:16,aoe:1,weakAll:1}, text:'Deal {dmg} to ALL. ALL {weakAll} Weak.' },
  { id:'trellis',  name:'Trellis Climb',  cost:1, type:'Skill',  rarity:'common',  art:'trellis', fx:{block:4,draw:1}, plus:{block:6,draw:1}, text:'Gain {block} Block. Draw {draw}.' },
  { id:'goldenapple',name:'Golden Apple', cost:2, type:'Skill',  rarity:'rare',    art:'apple',   fx:{heal:10,str:1,exhaust:1}, plus:{heal:14,str:1,exhaust:1}, text:'Heal {heal}. Gain {str} Strength. Exhaust.' },
];
export const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));
export function cardFx(card) { return card.up ? { ...card.def.fx, ...card.def.plus } : card.def.fx; }
export function cardText(card) {
  const fx = cardFx(card);
  return card.def.text.replace(/\{(\w+)\}/g, (_, k) => fx[k] ?? '');
}
let uid = 1;
export const mkCard = (id, up = false) => ({ uid: uid++, id, def: CARD[id], up });

export const GARDENERS = [
  { id:'marigold', name:'MARIGOLD', title:'The Pruner', hp:86, blurb:'Shears, terracotta and sunshine. Balanced and brave.',
    deck:['shears','shears','shears','shears','shears','guard','guard','guard','guard','sunbath'] },
  { id:'sorrel', name:'SORREL', title:'The Poisoner', hp:78, blurb:'Nettles, foxglove and patience. Poison does the pruning.',
    deck:['nettle','nettle','nettle','nettle','shears','guard','guard','guard','foxglove','sunbath'] },
];

// ---------------------------------------------------------------- pests
export const PESTS = [
  { id:'aphid',  name:'Aphid Knight',   hp:[30,36], moves:[['attack',8],['attack',8],['buff',2]] },
  { id:'snail',  name:'Snail Tank',     hp:[44,52], moves:[['attack',7],['block',10],['attack',9]] },
  { id:'crow',   name:'Crow Bandit',    hp:[28,34], moves:[['attack',9],['attack',6],['debuff',1]] },
  { id:'beetle', name:'Beetle Bully',   hp:[38,46], moves:[['attack',8],['buff',2],['attack',8]] },
  { id:'cater',  name:'Caterpillar',    hp:[26,32], moves:[['attack',6],['attack',8],['block',8]] },
  { id:'wasp',   name:'Wasp Lancer',    hp:[30,36], moves:[['attack',9],['attack',7],['attack',9]] },
  { id:'mole',   name:'Mole Miner',     hp:[42,50], moves:[['block',12],['attack',8],['attack',9]] },
  { id:'slug',   name:'Slug Baron',     hp:[48,56], moves:[['debuff',1],['attack',8],['buff',3]] },
  { id:'moth',   name:'Moth Oracle',    hp:[32,38], moves:[['debuff',1],['attack',9],['buff',2]] },
];
export const BOSS = { id:'frost', name:'THE FROST KING', hp:[132,132],
  moves:[['attack',8],['block',14],['attack',15],['debuff',1],['attack',9],['buff',2]] };
export const ELITES = [
  { id:'wasp', name:'Wasp Lancer ★', hp:[62,70], moves:[['attack',9],['attack',9],['attack',16]] },
  { id:'mole', name:'Mole Miner ★',  hp:[78,86], moves:[['block',14],['attack',14],['attack',9]] },
  { id:'slug', name:'Slug Baron ★',  hp:[84,92], moves:[['debuff',1],['attack',8],['buff',3]] },
];

export const RELICS = [
  { id:'amber',   name:'Amber Seed',    icon:'◆', text:'+8 max HP, heal 8.' },
  { id:'dew',     name:'Dewdrop Seed',  icon:'●', text:'Heal 3 HP after each battle.' },
  { id:'sunseed', name:'Sunseed',       icon:'☀', text:'Start each battle with +1 Sunlight.' },
  { id:'thornseed',name:'Thornseed',    icon:'✦', text:'Start each battle with 6 Block.' },
  { id:'beeseed', name:'Bee Seed',      icon:'⬢', text:'Draw +1 card on turn 1.' },
  { id:'goldseed',name:'Gilded Seed',   icon:'✿', text:'+40% Pollen from battles.' },
  { id:'rootseed',name:'Root Seed',     icon:'♣', text:'+1 Strength in every battle.' },
  { id:'rainseed',name:'Rain Seed',     icon:'☂', text:'Resting heals 50% more.' },
];

// ---------------------------------------------------------------- map
// 12 terraces (floors). Floor 12 is the Frost King. Each floor has 2-3 rooms;
// edges link a room to the nearest rooms on the next floor.
export const ROOM_META = {
  battle:{ label:'Pest Battle', icon:'⚔', color:'#e4572e' },
  elite: { label:'Elite Pest',  icon:'★', color:'#c2185b' },
  rest:  { label:'Watering Rest',icon:'💧', color:'#1e88c7' },
  event: { label:'Curious ? ',  icon:'?', color:'#7b1fa2' },
  shop:  { label:'Pollen Shop', icon:'✿', color:'#ef8f00' },
  treasure:{label:'Relic Seed', icon:'◆', color:'#00897b' },
  boss:  { label:'FROST KING',  icon:'♛', color:'#1565c0' },
};
export function genMap(rng) {
  const floors = [];
  const plan = [
    ['battle','battle'], ['battle','event','battle'], ['battle','shop','battle'],
    ['elite','battle','rest'], ['battle','treasure','battle'], ['rest','battle','elite'],
    ['battle','event','shop'], ['elite','battle','battle'], ['rest','shop','battle'],
    ['battle','elite','rest'], ['rest','battle'], ['boss'],
  ];
  plan.forEach((types, f) => {
    const shuffled = [...types];
    if (f > 0 && f < 11) for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    floors.push(shuffled.map((type, i) => ({
      id: `${f}-${i}`, floor: f, col: i, cols: shuffled.length, type,
      x: shuffled.length === 1 ? 0.5 : 0.10 + 0.80 * (i / (shuffled.length - 1)) + (rng() - 0.5) * 0.04,
      next: [], visited: false,
    })));
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const targets = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(targets[0].id);
      if (targets[1] && rng() < 0.55) node.next.push(targets[1].id);
    }
    // guarantee every next-floor room is reachable from somewhere
    for (const t of floors[f + 1]) {
      if (!floors[f].some(n => n.next.includes(t.id))) {
        const near = [...floors[f]].sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0];
        near.next.push(t.id);
      }
    }
  }
  return floors;
}

// ---------------------------------------------------------------- run
export function createRun(seedText, gardenerIdx = 0) {
  const seed = hashSeed(seedText);
  const rng = mulberry32(seed);
  const g = GARDENERS[gardenerIdx];
  return {
    seedText, seed, rng, gardener: g,
    hp: g.hp, maxHp: g.hp, pollen: 40,
    deck: g.deck.map(id => mkCard(id)),
    relics: [], floors: genMap(rng),
    at: null, // current node id (null = before floor 0)
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    stats: { rooms: 0, turns: 0, played: 0, kills: 0, dmg: 0 },
    log: [], over: null,
  };
}
export const nodeById = (run, id) => run.floors.flat().find(n => n.id === id);
export function reachable(run) {
  if (!run.at) return run.floors[0].map(n => n.id);
  return nodeById(run, run.at).next;
}
const hasRelic = (run, id) => run.relics.some(r => r.id === id);
export function gainRelic(run, relic) {
  if (hasRelic(run, relic.id)) { run.pollen += 30; return; }
  run.relics.push(relic);
  if (relic.id === 'amber') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
}

// ---------------------------------------------------------------- combat
function spawnPest(run, spec, floor) {
  const rng = run.rng;
  const scale = 0.82 + floor * 0.03;
  const hp = Math.round((spec.hp[0] + rng() * (spec.hp[1] - spec.hp[0])) * scale);
  return {
    spec, id: spec.id, name: spec.name, hp, maxHp: hp, block: 0,
    poison: 0, vuln: 0, weak: 0, str: 0, moveIdx: Math.floor(rng() * spec.moves.length),
    intent: null, flash: 0,
  };
}
function rollIntent(run, e) {
  const [kind, val] = e.spec.moves[e.moveIdx % e.spec.moves.length];
  e.moveIdx++;
  const floorBonus = Math.floor((run.combat?.floor ?? 0) / 3);
  e.intent = { kind, val: kind === 'attack' ? val + floorBonus : val };
}
export function startCombat(run, node) {
  const rng = run.rng, f = node.floor;
  let specs;
  if (node.type === 'boss') specs = [BOSS];
  else if (node.type === 'elite') specs = [ELITES[Math.floor(rng() * ELITES.length)]];
  else {
    const pool = PESTS.slice(0, Math.min(PESTS.length, 4 + f));
    const count = f < 2 ? 1 : f < 6 ? (rng() < 0.55 ? 2 : 1) : (rng() < 0.3 ? 3 : 2);
    specs = Array.from({ length: count }, () => pool[Math.floor(rng() * pool.length)]);
  }
  const drawPile = [...run.deck];
  shuffle(run, drawPile);
  run.combat = {
    node, floor: f, enemies: specs.map(s => spawnPest(run, s, f)),
    drawPile, hand: [], discard: [], exhaustPile: [],
    sun: 3 + (hasRelic(run, 'sunseed') ? 1 : 0), sunMax: 3,
    block: hasRelic(run, 'thornseed') ? 6 : 0,
    str: hasRelic(run, 'rootseed') ? 1 : 0, weak: 0, vuln: 0,
    powers: { turnBlock: 0, turnSun: 0, poisonAmp: 0 },
    turn: 1, over: false, banner: '',
  };
  for (const e of run.combat.enemies) rollIntent(run, e);
  drawCards(run, 5 + (hasRelic(run, 'beeseed') ? 1 : 0));
  run.screen = 'combat';
  setBanner(run);
  return run.combat;
}
export function shuffle(run, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(run.rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(run, c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function setBanner(run) {
  const c = run.combat;
  const worst = [...c.enemies].filter(e => e.hp > 0)
    .sort((a, b) => (b.intent.kind === 'attack' ? b.intent.val : 0) - (a.intent.kind === 'attack' ? a.intent.val : 0))[0];
  c.banner = worst && worst.intent.kind === 'attack'
    ? `${worst.name} intends ⚔ ${intentDamage(run, worst)} — block, weaken, or prune it first!`
    : 'No pest is attacking — spend your sunlight on growth!';
}
export function intentDamage(run, e) {
  let d = e.intent.val + e.str;
  if (e.weak > 0) d = Math.floor(d * 0.75);
  if (run.combat.vuln > 0) d = Math.floor(d * 1.5);
  return Math.max(0, d);
}
function hurtEnemy(run, e, raw) {
  let d = raw + run.combat.str;
  if (e.vuln > 0) d = Math.floor(d * 1.5);
  d = Math.max(0, d);
  const blocked = Math.min(e.block, d); e.block -= blocked; d -= blocked;
  e.hp -= d; e.flash = 1; run.stats.dmg += d;
  if (e.hp <= 0 && !e.counted) { e.counted = true; run.stats.kills++; }
  return d;
}
export function needsTarget(card) {
  const fx = cardFx(card);
  return (fx.dmg && !fx.aoe && !fx.aoeHits) || fx.poison;
}
export function canPlay(run, card) { return run.combat && !run.combat.over && card.def.cost <= run.combat.sun; }

export function playCard(run, cardUid, targetIdx = 0) {
  const c = run.combat;
  const idx = c.hand.findIndex(x => x.uid === cardUid);
  if (idx < 0 || c.over) return false;
  const card = c.hand[idx];
  if (card.def.cost > c.sun) return false;
  c.sun -= card.def.cost;
  c.hand.splice(idx, 1);
  const fx = cardFx(card);
  const alive = () => c.enemies.filter(e => e.hp > 0);
  const target = c.enemies[targetIdx]?.hp > 0 ? c.enemies[targetIdx] : alive()[0];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.aoe) alive().forEach(e => hurtEnemy(run, e, fx.dmg));
      else if (fx.aoeHits) { const a = alive(); if (a.length) hurtEnemy(run, a[Math.floor(run.rng() * a.length)], fx.dmg); }
      else if (target && target.hp > 0) hurtEnemy(run, target, fx.dmg);
      else { const a = alive(); if (a.length) hurtEnemy(run, a[0], fx.dmg); }
    }
  }
  if (fx.poison && target) target.poison += fx.poison;
  if (fx.allPoison) alive().forEach(e => e.poison += fx.allPoison);
  if (fx.vuln && target) target.vuln += fx.vuln;
  if (fx.weak && target) target.weak += fx.weak;
  if (fx.weakAll) alive().forEach(e => e.weak += fx.weakAll);
  if (fx.block) c.block += fx.block;
  if (fx.str) c.str += fx.str;
  if (fx.sun) c.sun += fx.sun;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.turnBlock) c.powers.turnBlock += fx.turnBlock;
  if (fx.turnSun) c.powers.turnSun += fx.turnSun;
  if (fx.poisonAmp) c.powers.poisonAmp += fx.poisonAmp;
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaust || card.def.type === 'Power' ? c.exhaustPile : c.discard).push(card);
  run.stats.played++;
  run.log.unshift(`${card.def.name}${card.up ? '+' : ''} played.`);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  // pests act
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    // poison ticks at the start of the pest's turn
    if (e.poison > 0) {
      e.hp -= e.poison + c.powers.poisonAmp; e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) { if (!e.counted) { e.counted = true; run.stats.kills++; } continue; }
    }
    const it = e.intent;
    if (it.kind === 'attack') {
      let d = intentDamage(run, e);
      const blocked = Math.min(c.block, d); c.block -= blocked; d -= blocked;
      run.hp -= d;
      run.log.unshift(`${e.name} hits for ${d}${blocked ? ` (${blocked} blocked)` : ''}.`);
    } else if (it.kind === 'block') { e.block += it.val; run.log.unshift(`${e.name} shells up (+${it.val} Block).`); }
    else if (it.kind === 'buff') { e.str += it.val; run.log.unshift(`${e.name} grows bolder (+${it.val} Strength).`); }
    else if (it.kind === 'debuff') { c.weak += 1; c.vuln += 1; run.log.unshift(`${e.name} sprays spores: you are Weak + Vulnerable.`); }
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    rollIntent(run, e);
  }
  if (run.hp <= 0) { run.hp = 0; c.over = true; run.over = 'defeat'; run.screen = 'end'; return; }
  if (checkCombatEnd(run)) return;
  // new player turn
  c.turn++; run.stats.turns++;
  c.block = c.powers.turnBlock;
  c.sun = c.sunMax + c.powers.turnSun;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  drawCards(run, 5);
  setBanner(run);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.enemies.every(e => e.hp <= 0)) {
    c.over = true;
    const node = c.node;
    if (hasRelic(run, 'dew')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (node.type === 'boss') { run.over = 'victory'; run.screen = 'end'; return true; }
    let pollen = node.type === 'elite' ? 55 + Math.floor(run.rng() * 25) : 24 + Math.floor(run.rng() * 16);
    if (hasRelic(run, 'goldseed')) pollen = Math.round(pollen * 1.4);
    run.pollen += pollen;
    run.reward = {
      pollen,
      cards: rollRewardCards(run, node.type === 'elite'),
      relic: node.type === 'elite' ? rollRelic(run) : null,
    };
    if (run.reward.relic) gainRelic(run, run.reward.relic);
    run.screen = 'reward';
    return true;
  }
  return false;
}
export function rollRewardCards(run, elite = false) {
  const pool = CARDS.filter(c => c.rarity !== 'starter');
  const picks = [];
  while (picks.length < 3) {
    const r = run.rng();
    const want = elite ? (r < 0.35 ? 'rare' : r < 0.8 ? 'uncommon' : 'common')
                       : (r < 0.12 ? 'rare' : r < 0.45 ? 'uncommon' : 'common');
    const options = pool.filter(c => c.rarity === want && !picks.includes(c.id));
    const pick = options[Math.floor(run.rng() * options.length)] || pool[Math.floor(run.rng() * pool.length)];
    if (!picks.includes(pick.id)) picks.push(pick.id);
  }
  return picks.map(id => mkCard(id));
}
export function rollRelic(run) {
  const options = RELICS.filter(r => !hasRelic(run, r.id));
  return options.length ? options[Math.floor(run.rng() * options.length)] : null;
}

// ---------------------------------------------------------------- rooms
export function enterNode(run, id) {
  const node = nodeById(run, id);
  run.at = id; node.visited = true; run.stats.rooms++;
  run.log.unshift(`Terrace ${node.floor + 1}: ${ROOM_META[node.type].label}.`);
  if (['battle', 'elite', 'boss'].includes(node.type)) startCombat(run, node);
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'treasure') {
    const relic = rollRelic(run);
    run.reward = { pollen: 0, cards: [], relic };
    if (relic) gainRelic(run, relic); else run.pollen += 40;
    run.screen = 'treasure';
  } else if (node.type === 'shop') {
    run.shop = {
      cards: rollRewardCards(run).map(card => ({ card, price: card.def.rarity === 'rare' ? 110 : card.def.rarity === 'uncommon' ? 75 : 50, sold: false })),
      relic: rollRelic(run), relicPrice: 130, relicSold: false,
      removePrice: 60, removed: false,
    };
    run.screen = 'shop';
  } else if (node.type === 'event') {
    const events = [
      { title: 'The Singing Fountain', text:'A fountain hums in a major key. Drink deep, or bottle the song?',
        a:'Drink: heal 14 HP', b:'Bottle it: gain 45 Pollen' },
      { title:'A Bee Parliament', text:'Bees debate your fate in waggle-dance. Offer pollen, or bow politely?',
        a:'Offer 30 Pollen: gain a Relic Seed', b:'Bow: heal 8 HP' },
      { title:'Overgrown Statue', text:'Vines strangle a marble gardener. Prune them free, or take the ripe fruit?',
        a:'Prune: upgrade a random card', b:'Fruit: heal 10, gain 20 Pollen' },
    ];
    run.event = { ...events[Math.floor(run.rng() * events.length)], done: null };
    run.screen = 'event';
  }
  return node;
}
export function resolveEvent(run, choice) {
  const ev = run.event; if (!ev || ev.done) return;
  ev.done = choice;
  if (ev.title.includes('Fountain')) {
    if (choice === 'a') run.hp = Math.min(run.maxHp, run.hp + 14); else run.pollen += 45;
  } else if (ev.title.includes('Bee')) {
    if (choice === 'a' && run.pollen >= 30) { run.pollen -= 30; const r = rollRelic(run); if (r) gainRelic(run, r); }
    else run.hp = Math.min(run.maxHp, run.hp + 8);
  } else {
    if (choice === 'a') {
      const up = run.deck.filter(c => !c.up);
      if (up.length) up[Math.floor(run.rng() * up.length)].up = true;
    } else { run.hp = Math.min(run.maxHp, run.hp + 10); run.pollen += 20; }
  }
}
export function restHeal(run) {
  const base = Math.round(run.maxHp * 0.3);
  run.hp = Math.min(run.maxHp, run.hp + (hasRelic(run, 'rainseed') ? Math.round(base * 1.5) : base));
}
export function score(run) {
  return run.stats.rooms * 100 + run.stats.kills * 25 + run.deck.length * 10 +
    run.relics.length * 60 + (run.over === 'victory' ? 1000 + run.hp * 5 : 0);
}

// ---------------------------------------------------------------- autopilot
// Greedy gardener used for balance proof: value cards, block big intents,
// prefer rests when hurt, elites when healthy, take the strongest reward.
const CARD_VALUE = { melon:9, solarflare:9, bees:8, photosyn:8, goldenapple:7, sunlance:7,
  sickle:7, venus:7, seedbomb:6, nightshade:6, compost:6, bark:6, fertilize:6, greenwall:6,
  prune:6, foxglove:5, rake:5, thorns:5, canopy:5, pollinate:5, germinate:4, hose:4,
  mist:4, trellis:4, rain:3, trowel:3 };
export function autoCombat(run) {
  const c = run.combat; let guard = 0;
  while (!c.over && run.hp > 0 && guard++ < 200) {
    let acted = true;
    while (acted && !c.over) {
      acted = false;
      const incoming = c.enemies.filter(e => e.hp > 0 && e.intent.kind === 'attack')
        .reduce((s, e) => s + intentDamage(run, e), 0);
      const playable = c.hand.filter(card => canPlay(run, card));
      playable.sort((a, b) => {
        const fa = cardFx(a), fb = cardFx(b);
        const va = (CARD_VALUE[a.id] || 4) + (incoming > c.block && fa.block ? 6 : 0) + (fa.sun ? 3 : 0);
        const vb = (CARD_VALUE[b.id] || 4) + (incoming > c.block && fb.block ? 6 : 0) + (fb.sun ? 3 : 0);
        return vb - va;
      });
      for (const card of playable) {
        const fx = cardFx(card);
        if (fx.heal && run.hp > run.maxHp - 6 && !fx.dmg) continue;
        const targets = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0)
          .sort((x, y) => x[0].hp - y[0].hp);
        if (!targets.length) break;
        // focus fire: killable first, else highest intent
        const killable = targets.find(([e]) => fx.dmg && e.hp - e.block <= (fx.dmg * (fx.hits || 1)));
        playCard(run, card.uid, (killable || targets[0])[1]);
        acted = true; break;
      }
    }
    if (!c.over) endTurn(run);
  }
}
export function autoRun(seedText, gardenerIdx = 0) {
  const run = createRun(seedText, gardenerIdx);
  let guard = 0;
  while (!run.over && guard++ < 60) {
    const options = reachable(run).map(id => nodeById(run, id));
    const hurt = run.hp < run.maxHp * 0.55;
    const pick = options.sort((a, b) => {
      const w = (n) => n.type === 'boss' ? 5
        : n.type === 'rest' ? (hurt ? 10 : 2)
        : n.type === 'treasure' ? 8
        : n.type === 'elite' ? (run.hp > run.maxHp * 0.7 && run.deck.length > 13 ? 7 : 1)
        : n.type === 'shop' ? (run.pollen > 90 ? 6 : 3)
        : n.type === 'event' ? 5 : 4;
      return w(b) - w(a);
    })[0];
    enterNode(run, pick.id);
    if (run.screen === 'combat') {
      autoCombat(run);
      if (run.screen === 'reward') {
        const best = [...run.reward.cards].sort((a, b) => (CARD_VALUE[b.id] || 4) - (CARD_VALUE[a.id] || 4))[0];
        if (best && (CARD_VALUE[best.id] || 4) >= 4) run.deck.push(best);
        run.screen = 'map';
      }
    } else if (run.screen === 'rest') {
      if (run.hp < run.maxHp * 0.75) restHeal(run);
      else { const up = run.deck.filter(c => !c.up && c.def.rarity !== 'starter'); const t = up[0] || run.deck.find(c => !c.up); if (t) t.up = true; }
      run.screen = 'map';
    } else if (run.screen === 'shop') {
      for (const item of run.shop.cards.sort((a, b) => (CARD_VALUE[b.card.id] || 4) - (CARD_VALUE[a.card.id] || 4))) {
        if (run.pollen >= item.price && (CARD_VALUE[item.card.id] || 4) >= 6) { run.pollen -= item.price; run.deck.push(item.card); }
      }
      run.screen = 'map';
    } else if (run.screen === 'event') { resolveEvent(run, run.hp < run.maxHp * 0.6 ? 'a' : 'b'); run.screen = 'map'; }
    else if (run.screen === 'treasure') run.screen = 'map';
  }
  return run;
}
