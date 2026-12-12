// SUNPETAL GREENHOUSE — DOM renderer + input. The engine owns the truth;
// this file only paints it and forwards clicks/keys.
import {
  GARDENERS, ROOM_META, cardText, canPlay, needsTarget, playCard, endTurn,
  enterNode, reachable, nodeById, resolveEvent, restHeal, score, intentDamage, gainRelic,
} from './engine.js';
import { pestArt, gardenerArt, cardArt, greenhouseBg } from './art.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class UI {
  constructor(root, hooks) {
    this.root = root; this.hooks = hooks;
    this.run = null; this.selCard = null; this.overlay = null; this.toast = '';
    this.gardenerIdx = 0; this.seedText = hooks.seedText;
    window.addEventListener('keydown', (e) => this.key(e));
  }
  show(run) { this.run = run; this.selCard = null; this.render(); }
  flash(msg) { this.toast = msg; this.render(); setTimeout(() => { this.toast = ''; this.render(); }, 1600); }

  // ------------------------------------------------------------ pieces
  hud() {
    const r = this.run;
    const floor = r.at ? nodeById(r, r.at).floor + 1 : 0;
    return `<div class="hud">
      <div class="logo">☀ SUN<b>PETAL</b> GREENHOUSE</div>
      <div class="pill hp">♥ ${r.hp}/${r.maxHp}</div>
      <div class="pill pollen">✿ ${r.pollen} Pollen</div>
      <div class="pill deck">🂠 Deck ${r.deck.length}</div>
      <div class="pill">Terrace ${floor}/12</div>
      <div class="relics">${r.relics.map(x => `<div class="relic" title="${esc(x.name)} — ${esc(x.text)}">${x.icon}</div>`).join('') || '<div class="pill" style="font-size:14px">no relic seeds yet</div>'}</div>
      <button class="hbtn" data-act="deck">Deck (D)</button>
      <button class="hbtn" data-act="help">Help (H)</button>
      <button class="hbtn" data-act="mute">${isMuted() ? '🔇' : '🔊'} (M)</button>
    </div>${this.strip()}`;
  }
  strip() {
    const r = this.run;
    const cur = r.at ? nodeById(r, r.at).floor : -1;
    let out = '<div class="strip"><span>TERRACES</span>';
    r.floors.forEach((floor, i) => {
      const visited = floor.some(n => n.visited);
      const type = i === cur && r.at ? nodeById(r, r.at).type : floor[0].type;
      out += `${i ? '<div class="link"></div>' : ''}<div class="dot ${i === cur ? 'now' : visited ? 'done' : ''}" title="Terrace ${i + 1}">${ROOM_META[type].icon}</div>`;
    });
    return out + '<span>♛ Frost King waits at the top</span></div>';
  }
  cardHtml(card, opts = {}) {
    const r = this.run;
    const playable = !opts.static && r.combat && canPlay(r, card);
    const rot = opts.fan ? (opts.i - (opts.n - 1) / 2) * 3.2 : 0;
    const lift = opts.fan ? Math.abs(opts.i - (opts.n - 1) / 2) * 7 : 0;
    return `<div class="card r-${card.def.rarity} ${opts.big ? 'big' : ''} ${this.selCard === card.uid ? 'sel' : ''} ${!opts.static && !playable ? 'unplayable' : ''}"
      style="transform: rotate(${rot}deg) translateY(${lift}px)" data-card="${card.uid}" ${opts.act ? `data-act="${opts.act}"` : ''}>
      <div class="cost">${card.def.cost}</div>
      ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
      <div class="cname">${esc(card.def.name)}${card.up ? '+' : ''}</div>
      ${cardArt(card)}
      <div class="ctype">${card.def.type.toUpperCase()}</div>
      <div class="ctext">${esc(cardText(card))}</div>
      <div class="rar">${card.def.rarity.toUpperCase()}</div>
    </div>`;
  }
  chips(e, isPlayer = false) {
    const c = [];
    if (e.block > 0) c.push(`<span class="chip block">🛡 Block ${e.block}</span>`);
    if (e.poison > 0) c.push(`<span class="chip poison">☠ Poison ${e.poison}</span>`);
    if (e.vuln > 0) c.push(`<span class="chip vuln">◎ Vulnerable ${e.vuln}</span>`);
    if (e.weak > 0) c.push(`<span class="chip weak">◌ Weak ${e.weak}</span>`);
    if (e.str > 0) c.push(`<span class="chip str">⚔ Strength +${e.str}</span>`);
    if (isPlayer && this.run.combat.powers.turnSun) c.push(`<span class="chip str">☀ +${this.run.combat.powers.turnSun}/turn</span>`);
    if (isPlayer && this.run.combat.powers.poisonAmp) c.push(`<span class="chip poison">☠ ticks +${this.run.combat.powers.poisonAmp}</span>`);
    return `<div class="chips">${c.join('') || '<span class="chip" style="opacity:.55">no status</span>'}</div>`;
  }
  hpbar(hp, max) {
    const pct = Math.max(0, Math.min(100, hp / max * 100));
    return `<div class="hpbar ${pct < 32 ? 'low' : ''}"><div class="fill" style="width:${pct}%"></div><div class="txt">♥ ${Math.max(0, hp)} / ${max}</div></div>`;
  }

  // ------------------------------------------------------------ screens
  title() {
    return `<div class="screen">${greenhouseBg()}
      <div class="title-wrap">
        <div class="wordmark"><span class="sun">SUN</span>PETAL</div>
        <div class="subtitle">G R E E N H O U S E</div>
        <div class="tagline">A roguelike deckbuilder — prune the pests, melt the Frost King ♛</div>
        <div class="scope"><span>12 terraces</span><span>30 cards</span><span>9 pests + boss</span><span>8 relic seeds</span><span>2 gardeners</span></div>
        <div class="gardeners">${GARDENERS.map((g, i) => `
          <div class="gardener ${this.gardenerIdx === i ? 'sel' : ''}" data-gardener="${i}">
            ${gardenerArt(g.id)}<h3>${g.name}</h3><div class="gt">${g.title} · ♥ ${g.hp}</div><p>${g.blurb}</p>
          </div>`).join('')}
        </div>
        <div class="title-btns">
          <button class="btn green" data-act="start">▶ START RUN</button>
          <button class="btn" data-act="help">HOW TO PLAY</button>
        </div>
        <div class="seedline">seed “${esc(this.seedText)}” · click a gardener · Enter = start · H = help · M = mute</div>
      </div></div>`;
  }

  map() {
    const r = this.run, open = reachable(r);
    const W = 100, H = 100;
    const pos = (n) => [8 + n.x * 84, 94 - n.floor * (88 / 11)];
    let paths = '';
    for (const floor of r.floors) for (const n of floor) for (const t of n.next) {
      const m = nodeById(r, t), [x1, y1] = pos(n), [x2, y2] = pos(m);
      const hot = n.visited && m.visited;
      paths += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? '#e4572e' : '#ffffff'}" stroke-opacity="${hot ? 1 : .65}" stroke-width="${hot ? .9 : .55}" stroke-dasharray="${hot ? '' : '1.6 1.4'}"/>`;
    }
    const nodes = r.floors.flat().map(n => {
      const [x, y] = pos(n), meta = ROOM_META[n.type];
      const cls = n.visited ? 'visited' : open.includes(n.id) ? 'open' : 'locked';
      return `<div class="node ${cls} ${n.type === 'boss' ? 'boss' : ''}" style="left:${x}%;top:${y}%;background:${meta.color}"
        ${open.includes(n.id) ? `data-node="${n.id}"` : ''} title="${meta.label}">
        <div class="ni">${n.visited ? '✓' : meta.icon}</div><div class="nl">${n.type.toUpperCase()}</div></div>`;
    }).join('');
    const labels = r.floors.map((f, i) => `<div class="floorlab" style="top:${94 - i * (88 / 11)}%">T${i + 1}</div>`).join('');
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="mapwrap">
        <div class="panel side">
          <h2>🌿 Terrace Map</h2>
          <p style="font-weight:800">Pick a glowing room. Every path ends at the Frost King on Terrace 12.</p>
          <div class="legend">${Object.entries(ROOM_META).map(([k, m]) =>
            `<div><span class="ic" style="background:${m.color}">${m.icon}</span>${m.label}</div>`).join('')}</div>
          <h2 style="font-size:20px">Relic seeds</h2>
          <p style="font-weight:700">${r.relics.length ? r.relics.map(x => `${x.icon} <b>${esc(x.name)}</b> — ${esc(x.text)}`).join('<br>') : 'None yet — elites, treasure rooms and the shop carry them.'}</p>
          <h2 style="font-size:20px">Run log</h2>
          <div class="log">${r.log.slice(0, 9).map(esc).join('<br>') || 'The greenhouse is quiet… too quiet.'}</div>
        </div>
        <div class="mapfield panel" style="background:rgba(255,248,225,.55)">
          <svg class="paths" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${paths}</svg>${labels}${nodes}
        </div>
      </div></div>`;
  }

  combat() {
    const r = this.run, c = r.combat;
    const sel = c.hand.find(x => x.uid === this.selCard);
    const targeting = sel && needsTarget(sel);
    const intentHtml = (e) => {
      const it = e.intent;
      if (it.kind === 'attack') return `<div class="intent">⚔ ${intentDamage(r, e)} <small>intends to hit</small></div>`;
      if (it.kind === 'block') return `<div class="intent blockI">🛡 ${it.val} <small>shelling up</small></div>`;
      if (it.kind === 'buff') return `<div class="intent buff">▲ +${it.val} <small>growing bolder</small></div>`;
      return `<div class="intent buff">☁ <small>spore spray</small></div>`;
    };
    const enemies = c.enemies.map((e, i) => e.hp <= 0
      ? `<div class="fighter enemy" style="opacity:.35"><div class="art">${pestArt(e.id)}</div><div class="nameplate"><div class="nm">✿ composted</div></div></div>`
      : `<div class="fighter enemy ${e.id === 'frost' ? 'boss' : ''} ${targeting ? 'targetable' : ''}" data-enemy="${i}">
          ${intentHtml(e)}<div class="art">${pestArt(e.id)}</div><div class="shadow"></div>
          <div class="nameplate"><div class="nm">${esc(e.name)}</div>${this.hpbar(e.hp, e.maxHp)}${this.chips(e)}</div>
        </div>`).join('');
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="banner">${targeting ? `🎯 Choose a pest for ${esc(sel.def.name)} — or press Esc` : esc(c.banner)}</div>
      <div class="stage">
        <div class="fighter player">
          <div class="art">${gardenerArt(r.gardener.id)}</div><div class="shadow"></div>
          <div class="nameplate"><div class="nm">${r.gardener.name} · Turn ${c.turn}</div>${this.hpbar(r.hp, r.maxHp)}${this.chips(c, true)}</div>
        </div>
        <div class="vs">✂ vs ⚔</div>
        ${enemies}
      </div>
      <div class="handbar">
        <div class="sunorb"><div class="n">☀${c.sun}</div><div class="l">SUNLIGHT</div></div>
        <div class="piles"><div class="pile">🂠 Draw ${c.drawPile.length}</div><div class="pile">♻ Discard ${c.discard.length}</div></div>
        <div class="hand">${c.hand.map((card, i) => this.cardHtml(card, { fan: true, i, n: c.hand.length, key: i + 1 })).join('') || '<div class="pill">hand empty — end the turn</div>'}</div>
        <div class="endturn">
          <button class="btn" data-act="endturn">END TURN ▶</button>
          <div class="hint">Space / E · click card, then pest</div>
        </div>
      </div></div>`;
  }

  reward() {
    const r = this.run, rw = r.reward;
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="center">
        <h1>✿ PESTS PRUNED!</h1>
        <div class="sub">+${rw.pollen} Pollen${rw.relic ? ` · Relic seed: <b>${rw.relic.icon} ${esc(rw.relic.name)}</b> — ${esc(rw.relic.text)}` : ''}<br>
        Choose <b>1 card</b> for your deck (${r.deck.length} cards) — or skip and stay lean.</div>
        <div class="row">${rw.cards.map(card => this.cardHtml(card, { big: true, static: true, act: 'reward' })).join('')}</div>
        <button class="btn small" data-act="skip">Skip — keep the deck lean</button>
      </div></div>`;
  }

  rest() {
    const r = this.run;
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="center"><h1>💧 WATERING REST</h1>
        <div class="sub">Sunbeams, birdsong, a full watering can. Choose one:</div>
        <div class="row">
          <div class="panel choice"><h2>💧 Water &amp; rest</h2><p>Heal 30% of max HP (${r.hp} → ${Math.min(r.maxHp, r.hp + Math.round(r.maxHp * .3))}).</p>
            <button class="btn green" data-act="rest-heal">REST</button></div>
          <div class="panel choice"><h2>✂ Prune &amp; upgrade</h2><p>Upgrade one card in your deck — it gains a <b>+</b> and stronger numbers, forever.</p>
            <button class="btn" data-act="rest-upgrade">UPGRADE A CARD</button></div>
        </div></div></div>`;
  }

  shop() {
    const r = this.run, s = r.shop;
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="center"><h1>✿ POLLEN SHOP</h1>
        <div class="sub">You carry <b>✿ ${r.pollen} Pollen</b>. The bee shopkeeper accepts exact change and compliments.</div>
        <div class="row">${s.cards.map((item, i) => `<div>${this.cardHtml(item.card, { big: true, static: true, act: item.sold ? '' : 'buy' })}
          <div class="price">${item.sold ? 'SOLD' : `✿ ${item.price}`}</div></div>`).join('')}
          ${s.relic ? `<div class="panel choice" style="width:248px"><h2>${s.relic.icon} ${esc(s.relic.name)}</h2><p>${esc(s.relic.text)}</p>
            <button class="btn small" data-act="buy-relic" ${s.relicSold || r.pollen < s.relicPrice ? 'disabled' : ''}>${s.relicSold ? 'SOLD' : `Buy ✿ ${s.relicPrice}`}</button></div>` : ''}
        </div>
        <div class="row">
          <button class="btn small" data-act="shop-remove" ${s.removed || r.pollen < s.removePrice ? 'disabled' : ''}>Compost a card (remove) ✿ ${s.removePrice}</button>
          <button class="btn green" data-act="leave">LEAVE SHOP ▶</button>
        </div></div></div>`;
  }

  event() {
    const r = this.run, ev = r.event;
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="center"><h1>?</h1>
        <div class="panel choice" style="width:640px"><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p>
        ${ev.done ? `<p><b>Done.</b> The greenhouse approves.</p><button class="btn green" data-act="leave">CONTINUE ▶</button>`
          : `<div class="row" style="justify-content:flex-start">
               <button class="btn small green" data-act="event-a">${esc(ev.a)}</button>
               <button class="btn small" data-act="event-b">${esc(ev.b)}</button></div>`}
        </div></div></div>`;
  }

  treasure() {
    const r = this.run, rw = r.reward;
    return `<div class="screen">${greenhouseBg()}${this.hud()}
      <div class="center"><h1>◆ RELIC SEED</h1>
        <div class="sub">${rw.relic ? `You found <b>${rw.relic.icon} ${esc(rw.relic.name)}</b> — ${esc(rw.relic.text)}` : 'The chest held 40 Pollen and a kind note.'}</div>
        <button class="btn green" data-act="leave">CONTINUE ▶</button>
      </div></div>`;
  }

  end() {
    const r = this.run, win = r.over === 'victory';
    return `<div class="screen">${greenhouseBg()}
      <div class="center">
        <h1 class="${win ? '' : 'bad'}">${win ? '☀ SPRING WINS!' : '❄ WINTER TAKES THE GLASSHOUSE'}</h1>
        <div class="sub">${win
          ? 'The Frost King melts into a very embarrassed puddle. Every terrace blooms at once.'
          : `${r.gardener.name} is compost for next season. The seeds remember, though — run it again.`}</div>
        <div class="row" style="align-items:center">
          <div style="width:220px">${win ? gardenerArt(r.gardener.id) : pestArt('frost')}</div>
          <div class="statgrid">
            <div class="stat"><div class="v">${r.stats.rooms}</div><div class="k">TERRACES</div></div>
            <div class="stat"><div class="v">${r.stats.kills}</div><div class="k">PESTS PRUNED</div></div>
            <div class="stat"><div class="v">${r.stats.played}</div><div class="k">CARDS PLAYED</div></div>
            <div class="stat"><div class="v">${r.deck.length}</div><div class="k">DECK SIZE</div></div>
            <div class="stat"><div class="v">${r.relics.length}</div><div class="k">RELIC SEEDS</div></div>
            <div class="stat"><div class="v">${score(r)}</div><div class="k">SCORE</div></div>
          </div>
        </div>
        <div class="seedline">seed “${esc(r.seedText)}” · ${r.gardener.name} · ♥ ${r.hp}/${r.maxHp} · ✿ ${r.pollen}</div>
        <button class="btn green" data-act="newrun">▶ NEW RUN</button>
      </div></div>`;
  }

  overlayHtml() {
    if (!this.overlay) return '';
    if (this.overlay === 'help') return `<div class="overlay"><div class="sheet">
      <h2>☀ How to play SUNPETAL</h2>
      <ul>
        <li><b>Goal:</b> climb 12 terraces on the map and defeat <b>THE FROST KING ♛</b> at the top. Lose all ♥ and the run ends.</li>
        <li><b>Combat:</b> each turn you draw 5 cards and get <b>☀ 3 Sunlight</b>. Click a card (or press 1–9), then click a pest if it needs a target. <b>Space/E</b> ends the turn.</li>
        <li><b>Intents:</b> the badge over each pest shows its next move — ⚔ damage, 🛡 block, ▲ buff, ☁ debuff. Block only lasts one turn.</li>
        <li><b>Status:</b> ☠ Poison ticks every pest turn · ◎ Vulnerable = +50% damage taken · ◌ Weak = −25% damage dealt · ⚔ Strength adds to every hit.</li>
        <li><b>Grow:</b> after battles pick 1 of 3 cards. Elites ★ and ◆ rooms grant relic seeds. 💧 rests heal or upgrade a card (+). ✿ Pollen buys cards at the shop.</li>
        <li><b>Keys:</b> 1–9 play card · Space/E end turn · D deck · H help · M mute · Esc cancel/close.</li>
      </ul>
      <p style="margin-top:14px"><button class="btn green" data-act="close">GOT IT ▶</button></p></div></div>`;
    if (this.overlay === 'deck' || this.overlay === 'upgrade' || this.overlay === 'remove') {
      const r = this.run;
      const title = this.overlay === 'deck' ? `🂠 Your deck (${r.deck.length})`
        : this.overlay === 'upgrade' ? '✂ Choose a card to upgrade (+)' : '♻ Choose a card to compost (remove)';
      const cards = [...r.deck].sort((a, b) => a.def.cost - b.def.cost || a.def.name.localeCompare(b.def.name));
      return `<div class="overlay"><div class="sheet" style="max-width:1180px"><h2>${title}</h2>
        <div class="deckgrid">${cards.map(card => this.cardHtml(card, {
          static: true, act: this.overlay === 'deck' ? '' : this.overlay,
        })).join('')}</div>
        <p style="text-align:center;margin-top:10px"><button class="btn small" data-act="close">CLOSE (Esc)</button></p></div></div>`;
    }
    return '';
  }

  render() {
    const r = this.run;
    let html;
    if (!r) html = this.title();
    else html = this[r.screen] ? this[r.screen]() : this.map();
    this.root.innerHTML = html + this.overlayHtml() + (this.toast ? `<div class="toast">${esc(this.toast)}</div>` : '');
    this.root.querySelectorAll('[data-act]').forEach(el =>
      el.addEventListener('click', () => this.action(el.dataset.act, el)));
    this.root.querySelectorAll('[data-gardener]').forEach(el =>
      el.addEventListener('click', () => { this.gardenerIdx = +el.dataset.gardener; sfx.play(); this.render(); }));
    this.root.querySelectorAll('[data-node]').forEach(el =>
      el.addEventListener('click', () => { enterNode(this.run, el.dataset.node); sfx.turn(); this.render(); }));
    this.root.querySelectorAll('[data-enemy]').forEach(el =>
      el.addEventListener('click', () => this.clickEnemy(+el.dataset.enemy)));
    this.root.querySelectorAll('.hand .card').forEach(el =>
      el.addEventListener('click', () => this.clickCard(+el.dataset.card)));
  }

  clickCard(uid) {
    const r = this.run, card = r.combat.hand.find(x => x.uid === uid);
    if (!card || !canPlay(r, card)) { this.flash('Not enough Sunlight ☀'); return; }
    if (needsTarget(card) && r.combat.enemies.filter(e => e.hp > 0).length > 1) {
      this.selCard = this.selCard === uid ? null : uid; sfx.play(); this.render(); return;
    }
    const target = r.combat.enemies.findIndex(e => e.hp > 0);
    this.play(uid, target);
  }
  clickEnemy(i) {
    if (this.selCard) this.play(this.selCard, i);
  }
  play(uid, target) {
    const before = this.run.hp;
    if (playCard(this.run, uid, target)) {
      sfx.hit(); this.selCard = null;
      if (this.run.screen === 'reward') sfx.coin();
      if (this.run.screen === 'end') (this.run.over === 'victory' ? sfx.win : sfx.lose)();
      this.render();
    }
    return before;
  }

  action(act, el) {
    const r = this.run;
    const cardUid = el?.closest('[data-card]')?.dataset.card;
    switch (act) {
      case 'start': this.hooks.start(this.gardenerIdx); break;
      case 'newrun': this.run = null; this.render(); break;
      case 'help': this.overlay = 'help'; this.render(); break;
      case 'deck': if (r) { this.overlay = 'deck'; this.render(); } break;
      case 'close': this.overlay = null; this.render(); break;
      case 'mute': toggleMute(); this.render(); break;
      case 'endturn': {
        const hpBefore = r.hp;
        endTurn(r); this.selCard = null;
        if (r.hp < hpBefore) sfx.hurt(); else sfx.turn();
        if (r.screen === 'end') sfx.lose();
        this.render(); break;
      }
      case 'reward': {
        const card = r.reward.cards.find(x => x.uid === +cardUid);
        if (card) { r.deck.push(card); sfx.coin(); this.flash(`Added ${card.def.name} to your deck`); }
        r.screen = 'map'; this.render(); break;
      }
      case 'skip': r.screen = 'map'; this.render(); break;
      case 'leave': r.screen = 'map'; this.render(); break;
      case 'rest-heal': restHeal(r); sfx.coin(); r.screen = 'map'; this.render(); break;
      case 'rest-upgrade': this.overlay = 'upgrade'; this.render(); break;
      case 'upgrade': {
        const card = r.deck.find(x => x.uid === +cardUid);
        if (card && !card.up) card.up = true;
        this.overlay = null; sfx.coin(); r.screen = 'map'; this.render(); break;
      }
      case 'shop-remove': this.overlay = 'remove'; this.render(); break;
      case 'remove': {
        const i = r.deck.findIndex(x => x.uid === +cardUid);
        if (i >= 0 && r.pollen >= r.shop.removePrice) {
          r.pollen -= r.shop.removePrice; r.deck.splice(i, 1); r.shop.removed = true;
        }
        this.overlay = null; this.render(); break;
      }
      case 'buy': {
        const item = r.shop.cards.find(x => x.card.uid === +cardUid);
        if (item && !item.sold && r.pollen >= item.price) {
          r.pollen -= item.price; item.sold = true; r.deck.push(item.card); sfx.coin();
        } else this.flash('Not enough Pollen ✿');
        this.render(); break;
      }
      case 'buy-relic': {
        if (r.shop.relic && !r.shop.relicSold && r.pollen >= r.shop.relicPrice) {
          r.pollen -= r.shop.relicPrice; r.shop.relicSold = true;
          gainRelic(r, r.shop.relic); sfx.coin();
        }
        this.render(); break;
      }
      case 'event-a': resolveEvent(r, 'a'); sfx.coin(); this.render(); break;
      case 'event-b': resolveEvent(r, 'b'); sfx.coin(); this.render(); break;
    }
  }

  key(e) {
    const r = this.run;
    if (e.key === 'Escape') { this.overlay = null; this.selCard = null; this.render(); return; }
    if (e.key === 'm' || e.key === 'M') { toggleMute(); this.render(); return; }
    if (e.key === 'h' || e.key === 'H') { this.overlay = this.overlay === 'help' ? null : 'help'; this.render(); return; }
    if (!r) {
      if (e.key === 'Enter') this.hooks.start(this.gardenerIdx);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { this.gardenerIdx = 1 - this.gardenerIdx; this.render(); }
      return;
    }
    if (e.key === 'd' || e.key === 'D') { this.overlay = this.overlay === 'deck' ? null : 'deck'; this.render(); return; }
    if (r.screen === 'combat' && !this.overlay) {
      if (e.key === ' ' || e.key === 'e' || e.key === 'E') { e.preventDefault(); this.action('endturn'); }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= r.combat.hand.length) this.clickCard(r.combat.hand[n - 1].uid);
    }
    if (r.screen === 'end' && e.key === 'Enter') { this.run = null; this.render(); }
  }
}
