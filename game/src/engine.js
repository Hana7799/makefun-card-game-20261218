// TIDEBINDER engine: run state, seeded RNG, battle rules (tide, chain, intents, counters).
import { CARDS, STARTER_DECK, cardById, parseFx } from './cards.js';
import { FOES, ACTS } from './foes.js';
import { RELICS, EVENTS } from './relics.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export const shuffle = (arr, rng) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, act: 1, node: 0, hp: 72, maxHp: 72, gold: 60,
    deck: [...STARTER_DECK], relics: [], potions: 1, kills: 0, turns: 0,
    map: buildMap(rng), screen: 'title', battle: null, reward: null, event: null,
    log: 'The tide is listening.', pearlCount: 0, bellUsed: false, tideLevel: 0,
  };
}
export function buildMap(rng) {
  return ACTS.map(act => {
    const nodes = [];
    const kinds = ['battle','battle','event','battle','shop','elite','rest','battle'];
    for (const kind of kinds) nodes.push({ kind, done: false });
    nodes.push({ kind: 'boss', done: false });
    return { act: act.n, name: act.name, flavor: act.flavor, nodes };
  });
}
export const hasRelic = (run, id) => run.relics.includes(id);
export const floodThreshold = run => hasRelic(run, 'flood_gate') ? 4 : 5;
export const isFlood = (run, tide) => tide >= floodThreshold(run);

export function startBattle(run, kind) {
  const pool = FOES.filter(f => f.act === run.act && (kind === 'boss' ? f.boss : !f.boss));
  const foe = { ...pick(pool, run.rng) };
  const scale = (kind === 'elite' ? 1.45 : 1) * (1 + 0.12 * (run.tideLevel || 0));
  const b = {
    kind, foe, foeHp: Math.round(foe.hp * scale), foeMaxHp: Math.round(foe.hp * scale),
    foeBlock: 0, foePoison: 0, foeWeak: 0, foeVuln: 0, foeStrength: (kind === 'elite' ? 2 : 0) + (run.tideLevel || 0),
    phase: 1, intentIdx: 0, intent: null, interruptPct: 0,
    energy: 3 + (hasRelic(run, 'tide_clock') ? 1 : 0), maxEnergy: 3,
    block: 0, strength: (kind !== 'battle' && hasRelic(run, 'salt_crown')) ? 2 : 0, surgeUsed: false, overflowUsed: false, tide: hasRelic(run, 'brass_compass') ? 3 : 2,
    chain: 0, lastSuit: null, turn: 1,
    drawPile: shuffle(run.deck, run.rng), hand: [], discard: [], exhaust: [],
  };
  run.battle = b;
  drawCards(run, 5 + (hasRelic(run, 'deep_pockets') ? 1 : 0));
  rollIntent(run);
  run.log = `${foe.glyph} <b>${foe.name}</b> surfaces. Read its hand — then drown it.`;
  return b;
}
export function rollIntent(run) {
  const b = run.battle;
  const hand = b.phase === 2 ? b.foe.hand.map(([g, n, k, a]) => [g, n + ' II', k, Math.round(a * 1.3)]) : b.foe.hand;
  b.intent = hand[b.intentIdx % hand.length];
  b.intentIdx++;
  b.interruptPct = 0;
}
export function intentAmount(run) {
  const b = run.battle; if (!b || !b.intent) return 0;
  let amt = b.intent[3];
  if (b.intent[2] === 'hit') amt += b.foeStrength;
  if (b.foeWeak > 0 && b.intent[2] === 'hit') amt = Math.floor(amt * 0.75);
  amt = Math.floor(amt * (1 - b.interruptPct));
  return amt;
}
export function counterHint(run) {
  const b = run.battle; const [g, name, kind] = b.intent; const amt = intentAmount(run);
  if (kind === 'hit') return `COUNTER: Block ≥ ${amt}, play 🌩️ Break the Chant, or kill it first.`;
  if (kind === 'block') return `COUNTER: Poison & Vulnerable ignore Block. Burst before it walls up.`;
  if (kind === 'buff') return `COUNTER: Weak it now — every buffed hit after this hurts more.`;
  if (kind === 'poison') return `COUNTER: End the fight fast; Poison ticks through Block.`;
  if (kind === 'drain') return `COUNTER: It steals gold/HP. Burst it down this turn.`;
  if (kind === 'chant') return `COUNTER: 🌩️ Interrupt cards halve the chant. Or race it.`;
  return '';
}
export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (!b.drawPile.length) { b.drawPile = shuffle(b.discard, run.rng); b.discard = []; }
    if (b.drawPile.length && b.hand.length < 10) b.hand.push(b.drawPile.pop());
  }
}
export function chainMultiplier(run) {
  const per = hasRelic(run, 'chain_oil') ? 0.20 : 0.10;
  return 1 + Math.min(run.battle.chain, 8) * per;
}
export function playCard(run, handIdx) {
  const b = run.battle; const id = b.hand[handIdx]; if (!id) return null;
  const card = cardById(id);
  if (card.cost > b.energy) { run.log = `Not enough ⚡ Energy for <b>${card.name}</b>.`; return null; }
  const flood = isFlood(run, b.tide);
  const fx = parseFx(flood ? card.flood : card.ebb);
  b.energy -= card.cost;
  b.hand.splice(handIdx, 1);
  if (b.lastSuit === card.suit) b.chain++; else b.chain = 0;
  b.lastSuit = card.suit;
  const events = [];
  const suitBonus = (card.suit === 'shell' && hasRelic(run, 'shell_charm')) || (card.suit === 'storm' && hasRelic(run, 'glass_eel')) ? 2 : 0;
  const kelpBonus = card.suit === 'kelp' && hasRelic(run, 'kelp_crown') ? 3 : 0;
  if (fx.dmg) {
    let per = fx.dmg.n + b.strength + suitBonus;
    if (fx.poisonBonus && b.foePoison > 0) per += fx.poisonBonus.n;
    if (fx.chainDmg) per += fx.chainDmg.n * b.chain;
    per = Math.round(per * chainMultiplier(run));
    if (b.foeVuln > 0) per = Math.round(per * 1.5);
    for (let h = 0; h < fx.dmg.hits; h++) events.push(...damageFoe(run, per));
  }
  if (fx.block) { const v = fx.block.n + kelpBonus; b.block += v; events.push({ t: 'block', v }); }
  if (fx.mirrorBlock) { const v = Math.ceil(intentAmount(run) / 2); b.block += v; events.push({ t: 'block', v }); }
  if (fx.mirrorBlockFull) { const v = intentAmount(run); b.block += v; events.push({ t: 'block', v }); }
  if (fx.draw) { let n = fx.draw.n; if (card.suit === 'pearl' && hasRelic(run, 'pearl_lens')) { run.pearlCount++; if (run.pearlCount % 3 === 0) n++; } drawCards(run, n); }
  if (fx.energy) b.energy += fx.energy.n;
  if (fx.heal) { const v = fx.heal.n + (card.suit === 'pearl' && hasRelic(run, 'moon_moth') ? 3 : 0); run.hp = Math.min(run.maxHp, run.hp + v); events.push({ t: 'heal', v }); }
  if (fx.poison) { b.foePoison += fx.poison.n; events.push({ t: 'poison', v: fx.poison.n }); }
  if (fx.weak) b.foeWeak += fx.weak.n;
  if (fx.vuln) b.foeVuln += fx.vuln.n + (card.suit === 'storm' && hasRelic(run, 'storm_rod') ? 1 : 0);
  if (fx.strength) b.strength += fx.strength.n;
  if (fx.chain) b.chain += fx.chain.n;
  if (fx.gold) run.gold += fx.gold.n;
  if (fx.self) run.hp -= fx.self.n;
  if (fx.interrupt) b.interruptPct = Math.max(b.interruptPct, 0.4);
  if (fx.interruptBig) b.interruptPct = Math.max(b.interruptPct, 0.7);
  const rawTide = b.tide + (fx.tide ? fx.tide.n : card.cost);
  b.tide = Math.max(0, Math.min(10, rawTide));
  let surgeNote = '';
  if (!flood && isFlood(run, b.tide) && !b.surgeUsed) {
    b.surgeUsed = true;
    const extra = hasRelic(run, 'tide_ledger');
    drawCards(run, extra ? 2 : 1);
    if (extra) b.energy += 1;
    events.push({ t: 'surge', v: extra ? 2 : 1 });
    surgeNote = ` 🌊 <b>SURGE!</b> The sea crosses into flood — draw ${extra ? 2 : 1}${extra ? ', +1 Energy' : ''}.`;
  }
  if (rawTide > 10 && !b.overflowUsed && b.foeHp > 0) {
    b.overflowUsed = true;
    events.push({ t: 'overflow', v: 8 }, ...damageFoe(run, 8));
    surgeNote += ' 💥 <b>OVERFLOW!</b> Tide past 10 crashes for 8.';
  }
  if (fx.exhaust) b.exhaust.push(id); else b.discard.push(id);
  run.log = `${card.glyph} <b>${card.name}</b> (${flood ? '🌊 FLOOD' : '🏖️ EBB'} face) — Chain ×${chainMultiplier(run).toFixed(2)}, Tide ${b.tide}/10.${surgeNote}`;
  checkBossPhase(run);
  return { card, flood, events };
}
export function damageFoe(run, amount) {
  const b = run.battle; const blocked = Math.min(b.foeBlock, amount);
  b.foeBlock -= blocked; const dealt = amount - blocked; b.foeHp -= dealt;
  return [{ t: 'dmg', v: dealt, blocked }];
}
export function checkBossPhase(run) {
  const b = run.battle;
  if (b.foe.boss && b.phase === 1 && b.foeHp <= b.foeMaxHp / 2 && b.foeHp > 0) {
    b.phase = 2; b.foeStrength += 3; b.foeBlock += 15;
    run.log = `⚠️ <b>${b.foe.name}</b> enters PHASE II — its hand hardens, +3 Strength!`;
    return true;
  }
  return false;
}
export function endTurn(run) {
  const b = run.battle; const events = [];
  b.discard.push(...b.hand); b.hand = [];
  if (b.foePoison > 0) { b.foeHp -= b.foePoison; events.push({ t: 'poisonTick', v: b.foePoison }); b.foePoison = Math.max(0, b.foePoison - 1); }
  if (b.foeHp > 0) events.push(...foeAct(run));
  b.foeWeak = Math.max(0, b.foeWeak - 1); b.foeVuln = Math.max(0, b.foeVuln - 1);
  b.block = hasRelic(run, 'iron_lung') ? Math.floor(b.block / 2) : 0;
  b.tide = Math.max(0, b.tide - (hasRelic(run, 'ebb_anchor') ? 1 : 3));
  b.chain = 0; b.lastSuit = null; b.surgeUsed = false; b.overflowUsed = false; b.turn++; run.turns++;
  b.energy = b.maxEnergy;
  drawCards(run, 5);
  rollIntent(run);
  return events;
}
export function foeAct(run) {
  const b = run.battle; const [g, name, kind] = b.intent; const amt = intentAmount(run); const events = [];
  if (kind === 'hit') {
    const blocked = Math.min(b.block, amt); b.block -= blocked;
    const dealt = amt - blocked; run.hp -= dealt;
    events.push({ t: 'foeHit', v: dealt, blocked, name });
    run.log = `${g} <b>${name}</b> hits for ${amt} — ${blocked} blocked, <b>${dealt} through</b>.`;
  } else if (kind === 'block') { b.foeBlock += amt; run.log = `${g} <b>${name}</b>: +${amt} Block. Poison ignores it.`; }
  else if (kind === 'buff') { b.foeStrength += amt; run.log = `${g} <b>${name}</b>: +${amt} Strength. Weak it, fast.`; }
  else if (kind === 'poison') { run.hp -= amt; events.push({ t: 'foeHit', v: amt, blocked: 0, name }); run.log = `${g} <b>${name}</b>: ${amt} Poison damage through Block.`; }
  else if (kind === 'drain') { const steal = Math.min(run.gold, 25); run.gold -= steal; b.foeHp = Math.min(b.foeMaxHp, b.foeHp + 8); run.log = `${g} <b>${name}</b>: stole ${steal} gold, healed 8.`; }
  else if (kind === 'chant') {
    const pct = hasRelic(run, 'siren_ear') ? 0.5 : 1;
    const dmg = Math.round((10 + b.turn * 2) * (1 - b.interruptPct) * pct);
    const blocked = Math.min(b.block, dmg); b.block -= blocked; run.hp -= (dmg - blocked);
    events.push({ t: 'foeHit', v: dmg - blocked, blocked, name });
    run.log = `${g} <b>${name}</b> completes: ${dmg} chant damage${b.interruptPct ? ' (interrupted!)' : ''}.`;
  }
  if (run.hp <= 0 && hasRelic(run, 'last_bell') && !run.bellUsed) { run.hp = 1; run.bellUsed = true; run.log += ' 🔔 Pocket Bell rings — you survive at 1 HP!'; }
  return events;
}
export function battleWon(run) { return run.battle && run.battle.foeHp <= 0; }
export function battleLost(run) { return run.hp <= 0; }
export function rewardChoices(run) {
  const pool = CARDS.filter(c => c.rarity === 'mythic' ? run.rng() < 0.16 : c.rarity !== 'rare' || run.rng() < 0.35);
  return shuffle(pool, run.rng).slice(0, 3).map(c => c.id);
}
export function goldReward(run) {
  const base = run.battle.kind === 'boss' ? 120 : run.battle.kind === 'elite' ? 75 : 38;
  return Math.round((base + Math.floor(run.rng() * 20)) * (hasRelic(run, 'gilded_net') ? 1.4 : 1));
}
export function relicChoices(run) {
  return shuffle(RELICS.filter(r => !run.relics.includes(r.id)), run.rng).slice(0, 3);
}
export function gainRelic(run, id) {
  run.relics.push(id);
  if (id === 'second_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
export function randomEvent(run) { return pick(EVENTS, run.rng); }
export function scoreRun(run) {
  return run.kills * 100 + run.act * 250 + run.deck.length * 15 + run.relics.length * 120 + run.gold + Math.max(0, run.hp) * 2 + (run.tideLevel || 0) * 250;
}

export function previewDamage(run, id) {
  const b = run.battle; if (!b) return null;
  const card = cardById(id);
  const fx = parseFx(isFlood(run, b.tide) ? card.flood : card.ebb);
  if (!fx.dmg) return null;
  const chainAfter = b.lastSuit === card.suit ? b.chain + 1 : 0;
  const per = hasRelic(run, 'chain_oil') ? 0.20 : 0.10;
  const mult = 1 + Math.min(chainAfter, 8) * per;
  let n = fx.dmg.n + b.strength
    + ((card.suit === 'shell' && hasRelic(run, 'shell_charm')) || (card.suit === 'storm' && hasRelic(run, 'glass_eel')) ? 2 : 0);
  if (fx.poisonBonus && b.foePoison > 0) n += fx.poisonBonus.n;
  if (fx.chainDmg) n += fx.chainDmg.n * chainAfter;
  n = Math.round(n * mult);
  if (b.foeVuln > 0) n = Math.round(n * 1.5);
  return { per: n, hits: fx.dmg.hits, total: n * fx.dmg.hits, lethal: n * fx.dmg.hits >= b.foeHp + b.foeBlock };
}
