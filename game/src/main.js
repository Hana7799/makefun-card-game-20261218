// TIDEBINDER main: screen flow, input (mouse/touch/keyboard), meta save, screenshot staging.
import { CARDS, cardById } from './cards.js';
import { RELICS, relicById } from './relics.js';
import { foeById } from './foes.js';
import { newRun, startBattle, playCard, endTurn, battleWon, battleLost, rewardChoices,
  goldReward, relicChoices, gainRelic, randomEvent, scoreRun, shuffle, pick } from './engine.js';
import { topBar, titleScreen, mapScreen, battleScreen, rewardScreen, relicScreen,
  eventScreen, shopScreen, restScreen, endScreen, helpModal } from './render.js';
import { sfx, toggleSound } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const meta = JSON.parse(localStorage.getItem('tidebinder-meta') || '{"wins":0,"best":0,"runs":0,"tideLevel":0}');
let run = newRun(Number(params.get('seed')) || (Date.now() % 100000));
let showHelp = false;

function saveMeta(won) {
  meta.runs++; if (won) meta.wins++;
  meta.best = Math.max(meta.best, scoreRun(run) + (won ? 1000 : 0));
  localStorage.setItem('tidebinder-meta', JSON.stringify(meta));
}
function render() {
  const s = run.screen;
  let body = '';
  if (s === 'title') body = titleScreen(run, meta);
  else if (s === 'map') body = mapScreen(run);
  else if (s === 'battle') body = battleScreen(run);
  else if (s === 'reward') body = rewardScreen(run);
  else if (s === 'relic') body = relicScreen(run);
  else if (s === 'event') body = eventScreen(run);
  else if (s === 'shop') body = shopScreen(run);
  else if (s === 'rest') body = restScreen(run);
  else if (s === 'win') body = endScreen(run, true);
  else if (s === 'lose') body = endScreen(run, false);
  app.innerHTML = (s === 'title' ? '' : topBar(run, meta)) + body + (showHelp ? helpModal() : '');
}
function floatText(text, cls = '') {
  const fx = document.getElementById('fx'); const el = document.createElement('div');
  el.className = 'floatnum ' + cls; el.textContent = text;
  el.style.left = (44 + Math.random() * 14) + '%'; el.style.top = '26%';
  fx.appendChild(el); setTimeout(() => el.remove(), 1150);
}
function advanceNode() {
  run.map[run.act - 1].nodes[run.node].done = true;
  run.node++;
  if (run.node >= 9) {
    if (run.act >= 3) { run.screen = 'win'; saveMeta(true); sfx.win(); render(); return; }
    run.act++; run.node = 0; run.hp = Math.min(run.maxHp, run.hp + 18);
    run.log = `Act ${run.act} begins. The water is deeper here.`;
  }
  run.screen = 'map'; render();
}
function afterBattle() {
  run.kills++;
  if (hasRelicHeal()) run.hp = Math.min(run.maxHp, run.hp + 2);
  const kind = run.battle.kind;
  const gold = goldReward(run); run.gold += gold;
  if (kind === 'boss' && run.act >= 3) { advanceNode(); return; }
  if (kind === 'elite' || kind === 'boss') {
    run.reward = { gold, relics: relicChoices(run), thenCards: kind === 'boss' };
    run.screen = 'relic';
  } else {
    run.reward = { gold, cards: rewardChoices(run) };
    run.screen = 'reward';
  }
  sfx.win(); render();
}
function hasRelicHeal() { return run.relics.includes('blood_pearl'); }
function checkBattleEnd() {
  if (battleLost(run)) { run.screen = 'lose'; saveMeta(false); sfx.lose(); render(); return true; }
  if (battleWon(run)) { afterBattle(); return true; }
  return false;
}
function enterNode() {
  const node = run.map[run.act - 1].nodes[run.node];
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startBattle(run, node.kind); run.screen = 'battle';
  } else if (node.kind === 'event') { run.event = randomEvent(run); run.screen = 'event'; }
  else if (node.kind === 'rest') run.screen = 'rest';
  else if (node.kind === 'shop') {
    const cards = shuffle(CARDS, run.rng).slice(0, 3).map(c => c.id);
    const relic = pick(RELICS.filter(r => !run.relics.includes(r.id)), run.rng);
    run.shop = { cards, prices: cards.map(id => cardById(id).rarity === 'mythic' ? 220 : cardById(id).rarity === 'rare' ? 160 : cardById(id).rarity === 'uncommon' ? 110 : 75), relic };
    run.screen = 'shop';
  }
  render();
}
function applyEventFx(fx) {
  for (const part of (fx || '').split(',').filter(Boolean)) {
    const m = part.match(/^([a-z]+)(-?\d+)?$/); if (!m) continue;
    const n = m[2] ? parseInt(m[2]) : 0;
    if (m[1] === 'heal') run.hp = Math.min(run.maxHp, run.hp + n);
    if (m[1] === 'hurt') run.hp -= n;
    if (m[1] === 'gold') run.gold = Math.max(0, run.gold + n);
    if (m[1] === 'maxhp') { run.maxHp += n; run.hp = Math.min(run.maxHp, run.hp + Math.max(0, n)); }
    if (m[1] === 'card') run.deck.push(pick(CARDS.filter(c => c.rarity !== 'common'), run.rng).id);
    if (m[1] === 'relic') { const r = pick(RELICS.filter(x => !run.relics.includes(x.id)), run.rng); if (r) gainRelic(run, r.id); }
    if (m[1] === 'upgrade') { run.maxHp += 4; run.hp += 4; }
  }
}
const actions = {
  start() { run = newRun(Date.now() % 100000); run.tideLevel = meta.tideLevel || 0; run.screen = 'map'; sfx.flood(); render(); },
  tideLevel(el) { meta.tideLevel = Number(el.dataset.i); localStorage.setItem('tidebinder-meta', JSON.stringify(meta)); sfx.click(); render(); },
  daily() { const d = new Date(); const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    run = newRun(seed); run.tideLevel = meta.tideLevel || 0; run.screen = 'map'; run.log = 'Daily Tide: same sea for everyone today.'; render(); },
  restart() { actions.start(); },
  help() { showHelp = true; render(); },
  closeHelp() { showHelp = false; render(); },
  sound() { toggleSound(); sfx.click(); },
  node() { sfx.click(); enterNode(); },
  play(el) {
    const res = playCard(run, Number(el.dataset.i));
    if (res) { res.flood ? sfx.flood() : sfx.play();
      for (const e of res.events) { if (e.t === 'dmg' && e.v) floatText('-' + e.v); if (e.t === 'heal') floatText('+' + e.v + ' HP', 'good'); if (e.t === 'block') floatText('🛡️ +' + e.v, 'gold'); if (e.t === 'surge') floatText('🌊 SURGE! draw ' + e.v, 'gold'); if (e.t === 'overflow') floatText('💥 OVERFLOW -8'); }
      document.getElementById('foebox')?.classList.add('shake');
    }
    if (!checkBattleEnd()) render();
  },
  end() { const ev = endTurn(run); sfx.hit();
    for (const e of ev) if (e.t === 'foeHit' && e.v) floatText('-' + e.v + ' HP');
    if (!checkBattleEnd()) render(); },
  potion() { if (run.potions > 0) { run.potions--; run.hp = Math.min(run.maxHp, run.hp + 12); sfx.heal(); run.log = '🧪 Potion: +12 HP. It tastes of rain.'; render(); } },
  reward(el) { run.deck.push(run.reward.cards[Number(el.dataset.i)]); sfx.heal(); advanceNode(); },
  skipReward() { run.gold += 15; advanceNode(); },
  relic(el) { const r = run.reward.relics[Number(el.dataset.i)]; gainRelic(run, r.id); sfx.flood();
    if (run.reward.thenCards) { run.reward = { gold: run.reward.gold, cards: rewardChoices(run) }; run.screen = 'reward'; render(); }
    else advanceNode(); },
  event(el) { const choice = Number(el.dataset.i) === 0 ? run.event.a : run.event.b;
    applyEventFx(choice[2]); run.log = `${run.event.glyph} ${choice[0]} — ${choice[1]}`;
    if (battleLost(run)) { run.screen = 'lose'; saveMeta(false); render(); return; }
    advanceNode(); },
  buyCard(el) { const i = Number(el.dataset.i); const price = run.shop.prices[i];
    if (run.gold >= price) { run.gold -= price; run.deck.push(run.shop.cards[i]); run.shop.cards.splice(i, 1); run.shop.prices.splice(i, 1); sfx.heal(); render(); } },
  buyRelic() { if (run.gold >= 150 && run.shop.relic) { run.gold -= 150; gainRelic(run, run.shop.relic.id); run.shop.relic = null; sfx.flood(); render(); } },
  buyHeal() { if (run.gold >= 60) { run.gold -= 60; run.hp = Math.min(run.maxHp, run.hp + 20); sfx.heal(); render(); } },
  leave() { advanceNode(); },
  restHeal() { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx.heal(); advanceNode(); },
  restUpgrade() { run.maxHp += 6; run.hp += 6; sfx.flood(); advanceNode(); },
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = actions[el.dataset.act]; if (fn) fn(el);
});
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'h') { showHelp = !showHelp; render(); return; }
  if (k === 'm') { toggleSound(); return; }
  if (run.screen === 'title' && (k === 'enter' || k === ' ')) { actions.start(); return; }
  if (run.screen !== 'battle') return;
  if (k >= '1' && k <= '9') { const i = Number(k) - 1; if (run.battle.hand[i]) actions.play({ dataset: { i } }); }
  if (k === 'e') actions.end();
  if (k === 'p') actions.potion();
});

// ---- screenshot staging: real states of the real game, seeded (shots.json) ----
function stageShot(name) {
  run = newRun(20261218);
  if (name === 'title') { run.screen = 'title'; return; }
  run.act = 3; run.node = 8; run.hp = 41; run.maxHp = 84; run.gold = 187; run.kills = 17; run.turns = 63;
  run.deck = ['shell_strike','razor_clam','kelp_wall','seed_bomb','pearl_gaze','storm_lash','sawtooth','canopy','dream_diver','thunderhead','mirror_shell','interrupt','chain_arc','mangrove','echo_shell','undertow','siren_song','thorn_hedge'];
  run.relics = ['brass_compass','chain_oil','tide_ledger','storm_rod','iron_lung','last_bell'];
  if (name === 'win') { run.hp = 29; run.kills = 18; run.tideLevel = 2; run.screen = 'win'; return; }
  if (name === 'lose') { run.hp = 0; run.act = 2; run.kills = 11; run.screen = 'lose'; return; }
  if (name === 'map') {
    run.act = 2; run.node = 5; run.hp = 58; run.maxHp = 84; run.gold = 214; run.kills = 9; run.tideLevel = 1;
    run.map[1].nodes.forEach((n, i) => { n.done = i < 5; });
    run.screen = 'map'; return;
  }
  // cover: Act III boss, phase II, flood tide, chain live, counter visible
  startBattle(run, 'boss');
  const b = run.battle;
  b.foe = { ...foeById('boss_bell') }; b.foeHp = 74; b.foeMaxHp = 185; b.phase = 2; b.foeStrength = 3;
  b.foePoison = 6; b.foeVuln = 2; b.foeBlock = 0; b.block = 14; b.strength = 2;
  b.tide = 8; b.chain = 3; b.lastSuit = 'storm'; b.energy = 3; b.turn = 7; b.surgeUsed = true;
  b.hand = ['interrupt','chain_arc','godstorm','canopy','dream_diver'];
  b.drawPile = run.deck.slice(0, 9); b.discard = run.deck.slice(9, 13);
  b.intent = b.foe.hand[0]; b.interruptPct = 0;
  run.log = '🌊 <b>SURGE!</b> drew 2 (Ledger of Tides). <b>GODSTORM</b>: (30+2) ×1.80 chain ×1.5 vulnerable = <b>87, lethal</b>.';
  run.screen = 'battle';
}
if (params.get('shot')) stageShot(params.get('shot'));
render();
window.__tidebinder = { get run() { return run; }, actions };
