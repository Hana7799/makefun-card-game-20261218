// TIDEBINDER render: every screen as DOM — title, map, battle table, rewards, win, loss.
import { CARDS, SUITS, cardById } from './cards.js';
import { FOES, ACTS } from './foes.js';
import { RELICS, EVENTS, relicById } from './relics.js';
import { isFlood, floodThreshold, intentAmount, counterHint, chainMultiplier, scoreRun, previewDamage } from './engine.js';

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function countsStrip() {
  const bosses = FOES.filter(f => f.boss).length;
  return `<div class="counts">
    <div class="count"><b>${CARDS.length}</b> cards · 2 faces each · <b>4</b> mythics</div>
    <div class="count"><b>4</b> suits 🐚🌿🦪🌩️</div>
    <div class="count"><b>${FOES.length}</b> foes · <b>${bosses}</b> two-phase bosses</div>
    <div class="count"><b>${RELICS.length}</b> relics</div>
    <div class="count"><b>${EVENTS.length}</b> shore events</div>
    <div class="count"><b>3</b> acts · 27 nodes</div>
    <div class="count"><b>4</b> tide levels</div>
    <div class="count"><b>1</b> rising sea</div></div>`;
}
export function topBar(run, meta) {
  const hpPct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  return `<div class="topbar">
    <div class="logo">TIDEBINDER<small>DROWN YOUR HAND · RAISE THE SEA</small></div>
    <div class="pill">❤️ <b>${Math.max(0, run.hp)}/${run.maxHp}</b></div>
    <div class="hpbar"><i style="width:${hpPct}%"></i><span>${Math.max(0, run.hp)} / ${run.maxHp} HP</span></div>
    <div class="pill">🪙 <b>${run.gold}</b> gold</div>
    <div class="pill">🂠 Deck <b>${run.deck.length}</b></div>
    <div class="pill">${ACTS[run.act - 1].name}</div>
    <div class="pill">⭐ Score <b>${scoreRun(run)}</b></div>
    <div class="spacer"></div>
    <button class="iconbtn" data-act="help">? How to play</button>
    <button class="iconbtn" data-act="sound">🔊 Sound</button>
    <button class="iconbtn" data-act="restart">↻ New run</button></div>`;
}
export function cardHtml(run, id, idx, opts = {}) {
  const c = cardById(id); const b = run.battle;
  const flood = b ? isFlood(run, b.tide) : opts.flood;
  const suit = SUITS[c.suit];
  const playable = !b || c.cost <= b.energy;
  const rot = opts.fan ? (idx - (opts.fan - 1) / 2) * 4.5 : 0;
  const lift = opts.fan ? Math.abs(idx - (opts.fan - 1) / 2) * 7 : 0;
  const prev = b && opts.click === 'play' ? previewDamage(run, id) : null;
  return `<div class="card ${c.suit} ${c.rarity} ${flood ? 'floodface' : ''} ${playable ? '' : 'unplayable'}"
    ${opts.click ? `data-act="${opts.click}" data-i="${idx}"` : ''} title="${esc(c.name)}"
    style="transform:rotate(${rot}deg) translateY(${lift}px)">
    <div class="cost">${c.cost}</div>${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="cname">${c.name}</div>
    <div class="suit" style="color:${suit.color === '#f4f1de' ? '#8a7a4d' : suit.color}">${suit.glyph} ${suit.name} · ${c.rarity}</div>
    <div class="art"><span class="artbg">${suit.glyph}</span><span class="artglyph">${c.glyph}</span>${c.rarity === 'mythic' ? '<span class="mythic-tag">★ MYTHIC</span>' : ''}</div>
    ${prev ? `<div class="preview ${prev.lethal ? 'lethal' : ''}">≈ ${prev.hits > 1 ? prev.per + '×' + prev.hits + ' = ' : ''}${prev.total} DMG${prev.lethal ? ' ☠️ LETHAL' : ''}</div>` : ''}
    <div class="text">${flood ? c.floodText : c.ebbText}</div>
    <div class="face"><span>${flood ? '🌊 FLOOD FACE' : '🏖️ EBB FACE'}</span><span>${flood ? 'ebb: weaker' : 'flood: stronger'}</span></div></div>`;
}
function relicPanel(run) {
  return `<div class="panel"><h3>✦ RELICS (${run.relics.length}/${RELICS.length})</h3>
    ${run.relics.length ? `<div class="relicrow">${run.relics.map(id => { const r = relicById(id); return `<div class="relic" title="${esc(r.name)}">${r.glyph}</div>`; }).join('')}</div>
    <ul>${run.relics.slice(-3).map(id => { const r = relicById(id); return `<li>${r.glyph} <b>${r.name}</b></li>`; }).join('')}</ul>`
    : '<p>No relics yet — beat elites & bosses.</p>'}</div>`;
}
function rulesPanel(run) {
  const b = run.battle;
  return `<div class="panel"><h3>🌊 THE ONE RULE</h3>
    <p><b>①</b> Every card you play <b>raises the TIDE</b> by its cost. At Tide <b>${floodThreshold(run)}+</b> every card flips to its stronger <b>🌊 FLOOD face</b> — crossing in triggers <b>SURGE</b> (draw 1), past 10 <b>OVERFLOW</b> crashes for 8. End of turn: ebb −3.</p>
    <p style="margin-top:6px"><b>②</b> Same suit in a row builds <b>CHAIN</b>: +10% damage each link${b ? ` (now <b>×${chainMultiplier(run).toFixed(2)}</b>)` : ''}. Card badges preview exact damage.</p>
    <p style="margin-top:6px"><b>③</b> The foe's hand is <b>face-up</b>. Read it. Counter it.</p></div>`;
}
export function battleScreen(run) {
  const b = run.battle; const foe = b.foe;
  const foePct = Math.max(0, Math.round(100 * b.foeHp / b.foeMaxHp));
  const flood = isFlood(run, b.tide);
  const [ig, iname, ikind] = b.intent; const iamt = intentAmount(run);
  const statuses = [
    b.foePoison ? `<span class="status bad">☠️ Poison ${b.foePoison}</span>` : '',
    b.foeWeak ? `<span class="status good">💤 Weak ${b.foeWeak}</span>` : '',
    b.foeVuln ? `<span class="status good">🎯 Vulnerable ${b.foeVuln}</span>` : '',
    b.foeStrength ? `<span class="status bad">💪 Strength +${b.foeStrength}</span>` : '',
    b.foeBlock ? `<span class="status">🛡️ Block ${b.foeBlock}</span>` : '',
    b.strength ? `<span class="status good">⚔️ Your Strength +${b.strength}</span>` : '',
    b.block ? `<span class="status good">🛡️ Your Block ${b.block}</span>` : '',
  ].join('');
  return `<div class="stage">
    <div class="side">${rulesPanel(run)}${relicPanel(run)}
      <div class="panel"><h3>🗺️ VOYAGE</h3><ul>
        <li>Act <b>${run.act}/3</b> · Node <b>${run.node + 1}/9</b></li>
        <li>Foes drowned <b>${run.kills}</b></li>
        <li>Turn <b>${b.turn}</b> · Seed <b>${run.seed}</b></li>
        <li>🧪 Potion <b>${run.potions}</b> (heal 12)</li></ul></div></div>
    <div class="center">
      <div class="foezone">
        <div class="foe ${b.phase === 2 ? 'phase2' : ''}" id="foebox">
          <div class="body">${foe.glyph}</div>
          <div class="name">${foe.name}${b.phase === 2 ? ' — PHASE II' : ''}</div>
          <div class="title">${foe.title}</div>
          <div class="hpbar foehp"><i style="width:${foePct}%"></i><span>${Math.max(0, b.foeHp)} / ${b.foeMaxHp} HP</span></div>
          <div class="statusrow">${statuses || '<span class="status">no statuses</span>'}</div>
          <div class="intent">${ig} INTENT: ${iname}${ikind === 'hit' || ikind === 'block' || ikind === 'poison' ? ` — ${iamt}` : ''}${b.interruptPct ? ` (interrupted −${Math.round(b.interruptPct * 100)}%)` : ''}
            <small>${ikind === 'hit' ? `Deals ${iamt} damage to you at end of turn.` : ikind === 'chant' ? 'A chant completes at end of turn. Interrupt it!' : ikind === 'drain' ? 'Steals your gold and heals itself.' : ikind === 'buff' ? 'Grows stronger every turn you wait.' : ikind === 'poison' ? 'Poison ignores your Block.' : 'Walls up. Poison and Vulnerable answer it.'}</small></div>
          <div class="counter">🧭 ${counterHint(run)}</div>
          ${ikind === 'hit' && iamt >= run.hp + b.block ? `<div class="lethalwarn">⚠️ LETHAL NEXT TURN — ${iamt} incoming vs ${run.hp} HP + ${b.block} Block. Block, interrupt, or kill it now.</div>` : ''}
        </div>
        <div class="foehand"><h4>③ 👁️ FOE'S HAND — FACE-UP</h4>
          ${foe.hand.map(([g, n, k, a], i) => `<div class="minicard" style="${b.intent[1].startsWith(n) ? 'border-color:#ff5964;box-shadow:0 0 12px rgba(255,89,100,.5)' : ''}"><span class="g">${g}</span>${n}<small>${k}${a ? ' ' + a : ''}</small></div>`).join('')}
          <div class="panel" style="padding:7px 10px"><p>Score math: kills <b>${run.kills}×100</b> + act <b>${run.act}×250</b> + relics <b>${run.relics.length}×120</b> + gold <b>${run.gold}</b> = <b>${scoreRun(run)}</b></p></div>
        </div>
      </div>
      <div class="tidewrap">
        <span class="tidelabel ebb">① 🏖️ EBB</span>
        <div class="tide"><i style="width:${b.tide * 10}%"></i><span>TIDE ${b.tide}/10 — ${flood ? '🌊 FLOOD FACES ACTIVE' : `flood at ${floodThreshold(run)}`}</span></div>
        <span class="tidelabel flood">🌊 FLOOD</span>
        <span class="chain">② ⛓️ CHAIN ${b.chain} · DMG ×${chainMultiplier(run).toFixed(2)}</span>
      </div>
      <div class="log">${run.log}</div>
      <div class="handzone">
        <div class="piles"><div class="pile">DRAW<b>${b.drawPile.length}</b></div>
          <div class="energy"><div><b>${b.energy}</b><br><small>⚡ ENERGY</small></div></div></div>
        <div class="hand">${b.hand.map((id, i) => cardHtml(run, id, i, { click: 'play', key: i + 1, fan: b.hand.length })).join('') || '<p style="font-size:20px">Hand empty — end the turn, let the sea deal.</p>'}</div>
        <div class="piles"><div class="pile">DISCARD<b>${b.discard.length}</b></div>
          <button class="endturn" data-act="end">END TURN ▶<br><small style="font-size:11px">key E · tide ebbs −3</small></button>
          ${run.potions ? `<button class="iconbtn" data-act="potion">🧪 Potion +12 HP</button>` : ''}</div>
      </div>
    </div>
    <div class="side right">
      <div class="panel"><h3>🃏 SUITS — SHAPE + COLOUR</h3><ul>
        ${Object.values(SUITS).map(s => `<li><span style="color:${s.color}">${s.glyph} <b>${s.name}</b></span> — ${s.job}</li>`).join('')}</ul></div>
      <div class="panel"><h3>⌨️ CONTROLS</h3><ul>
        <li><b>1–9</b> play card · <b>E</b> end turn</li>
        <li><b>P</b> potion · <b>M</b> sound · <b>H</b> help</li>
        <li>Click / tap cards. Hover to read.</li></ul></div>
      <div class="panel"><h3>🏆 WIN / LOSE</h3>
        <p>Drown the Act III boss to win the run. Hit 0 HP and the sea keeps your deck.</p></div>
    </div></div>`;
}
export function titleScreen(run, meta) {
  const lvl = meta.tideLevel || 0;
  const levels = [['🌤️ CALM SEA','the voyage as written'],['🌦️ ROUGH WATER','foes +12% HP, +1 Strength · +250 score'],['⛈️ STORM TIDE','foes +24% HP, +2 Strength · +500 score'],['🌊 NINTH WAVE','foes +36% HP, +3 Strength · +750 score']];
  return `<div class="screen">
    <div style="font-size:40px">🌊 🐚 🌩️ 🦪 🌿 🌊</div>
    <div class="bigtitle">TIDEBINDER</div>
    <div class="tagline">Drown your hand to raise the sea — every card you play floods the table,<br>and at high tide every card flips to its stronger face.</div>
    ${countsStrip()}
    <div class="demorow">
      <div class="democard">${cardHtml(run, 'storm_lash', 0, { flood: false })}</div>
      <div class="demoarrow">play cards<br>⇢ TIDE rises ⇢<br><b>Tide ${floodThreshold(run)}+ = SURGE</b><br>every card flips</div>
      <div class="democard">${cardHtml(run, 'storm_lash', 0, { flood: true })}</div>
      <div class="demoarrow">same suit ⇢<br><b>⛓️ CHAIN ×damage</b><br>tide past 10 ⇢<br><b>💥 OVERFLOW 8</b></div>
      <div class="democard">${cardHtml(run, 'godstorm', 0, { flood: true })}</div>
    </div>
    <div class="tidelevels"><span>TIDE LEVEL:</span>${levels.map(([n, d], i) => `<button class="lvlbtn ${i === lvl ? 'on' : ''}" data-act="tideLevel" data-i="${i}" title="${d}">${n}</button>`).join('')}<span class="lvldesc">${levels[lvl][1]}</span></div>
    <div class="btnrow">
      <button class="bigbtn" data-act="start">▶ SET SAIL — NEW RUN</button>
      <button class="bigbtn alt" data-act="daily">📅 DAILY TIDE (seeded)</button>
      <button class="bigbtn alt" data-act="help">? HOW TO PLAY</button>
    </div>
    <p style="color:var(--dim);font-size:15px">Runs won: <b>${meta.wins}</b> · Best score: <b>${meta.best}</b> · Seed ${run.seed} · Keyboard + mouse + touch · Sound on M</p>
  </div>`;
}
export function mapScreen(run) {
  const act = run.map[run.act - 1];
  const icons = { battle: ['⚔️', 'Battle', 'Drown a foe, draft a card'], elite: ['💀', 'Elite', 'Harder foe, relic reward'], event: ['🌀', 'Shore Event', 'A strange choice'], shop: ['🛶', 'Floating Market', 'Buy cards & relics'], rest: ['🏕️', 'Dry Rock', 'Heal or upgrade'], boss: ['👑', 'BOSS', 'Two phases. No mercy.'] };
  return `<div class="screen">
    <h2 style="font-size:44px;color:var(--gold);letter-spacing:3px">${act.name}</h2>
    <p class="tagline" style="font-size:20px">${act.flavor}</p>
    <div class="mapnodes">${act.nodes.map((n, i) => {
      const [g, name, sub] = icons[n.kind];
      const current = i === run.node;
      return `<div class="node ${n.done ? 'done' : ''} ${n.kind === 'boss' ? 'boss' : ''}" ${current ? `data-act="node" data-i="${i}"` : ''} style="${current ? 'border-color:var(--gold);box-shadow:0 0 22px rgba(255,209,102,.5)' : ''}">
        <div class="g">${n.done ? '✔️' : g}</div><b>${name}</b><small>${current ? '▶ ' + sub : sub}</small></div>`;
    }).join('')}</div>
    <p style="color:var(--dim)">Node ${run.node + 1} of 9 · HP ${run.hp}/${run.maxHp} · 🪙 ${run.gold} · Deck ${run.deck.length} · Relics ${run.relics.length}/${RELICS.length} · Foes drowned ${run.kills}</p>
    <div class="counts">
      <div class="count">${run.act > 1 ? '✔️' : '▶'} <b>ACT I</b> THE TIDE POOLS</div>
      <div class="count">${run.act > 2 ? '✔️' : run.act === 2 ? '▶' : '·'} <b>ACT II</b> THE SUNKEN LEDGER</div>
      <div class="count">${run.act === 3 ? '▶' : '👑'} <b>ACT III</b> THE NINTH WAVE</div>
      <div class="count">🌊 tide level <b>${run.tideLevel || 0}</b></div>
    </div>
    ${countsStrip()}
  </div>`;
}
export function rewardScreen(run) {
  const r = run.reward;
  return `<div class="screen">
    <h2 style="font-size:46px;color:var(--gold)">🏆 FOE DROWNED!</h2>
    <p class="tagline" style="font-size:21px">+${r.gold} gold · Choose 1 card for your deck (or skip for +15 gold)</p>
    <div class="choices">${r.cards.map((id, i) => `<div>${cardHtml(run, id, i, { click: 'reward', flood: true })}</div>`).join('')}</div>
    <button class="bigbtn alt" data-act="skipReward">Skip card · +15 🪙</button>
  </div>`;
}
export function relicScreen(run) {
  return `<div class="screen">
    <h2 style="font-size:46px;color:var(--gold)">✦ CHOOSE A RELIC</h2>
    <p class="tagline" style="font-size:20px">Relics bend the rules for the whole run. ${run.relics.length}/${RELICS.length} collected.</p>
    <div class="choices">${run.reward.relics.map((r, i) => `<div class="choice" data-act="relic" data-i="${i}"><div class="g">${r.glyph}</div><h3>${r.name}</h3><p>${r.text}</p></div>`).join('')}</div>
  </div>`;
}
export function eventScreen(run) {
  const e = run.event;
  return `<div class="screen">
    <div style="font-size:84px">${e.glyph}</div>
    <h2 style="font-size:44px;color:var(--gold)">${e.name}</h2>
    <p class="tagline" style="font-size:21px;max-width:760px">${e.text}</p>
    <div class="choices">
      <div class="choice" data-act="event" data-i="0"><h3>${e.a[0]}</h3><p>${e.a[1]}</p></div>
      <div class="choice" data-act="event" data-i="1"><h3>${e.b[0]}</h3><p>${e.b[1]}</p></div>
    </div></div>`;
}
export function shopScreen(run) {
  const s = run.shop;
  return `<div class="screen">
    <h2 style="font-size:44px;color:var(--gold)">🛶 FLOATING MARKET</h2>
    <p class="tagline" style="font-size:20px">You have 🪙 ${run.gold}. The boat is also for sale. You cannot afford the boat.</p>
    <div class="choices">${s.cards.map((id, i) => `<div style="text-align:center">${cardHtml(run, id, i, { click: 'buyCard', flood: true })}<div class="pill" style="margin-top:8px">🪙 ${s.prices[i]}</div></div>`).join('')}
      ${s.relic ? `<div class="choice" data-act="buyRelic"><div class="g">${s.relic.glyph}</div><h3>${s.relic.name}</h3><p>${s.relic.text}</p><div class="pill" style="margin-top:8px">🪙 150</div></div>` : ''}
      <div class="choice" data-act="buyHeal"><div class="g">🧪</div><h3>Seawater Tonic</h3><p>Heal 20 HP now.</p><div class="pill" style="margin-top:8px">🪙 60</div></div>
    </div>
    <button class="bigbtn" data-act="leave">SAIL ON ▶</button>
  </div>`;
}
export function restScreen(run) {
  return `<div class="screen">
    <div style="font-size:84px">🏕️</div>
    <h2 style="font-size:44px;color:var(--gold)">DRY ROCK</h2>
    <p class="tagline" style="font-size:21px">One dry rock in the whole sea. It is yours, briefly. HP ${run.hp}/${run.maxHp}</p>
    <div class="choices">
      <div class="choice" data-act="restHeal"><div class="g">💤</div><h3>Sleep</h3><p>Heal 30% of max HP (${Math.round(run.maxHp * 0.3)} HP).</p></div>
      <div class="choice" data-act="restUpgrade"><div class="g">🔨</div><h3>Sharpen Shells</h3><p>+6 Max HP and heal 6. The rock approves.</p></div>
    </div></div>`;
}
export function endScreen(run, won) {
  const score = scoreRun(run) + (won ? 1000 : 0);
  return `<div class="screen">
    <div style="font-size:96px">${won ? '👑🌊🏆' : '💀🌊🂠'}</div>
    <div class="bigtitle" style="font-size:76px">${won ? 'THE SEA OBEYS' : 'THE SEA KEEPS YOU'}</div>
    <p class="tagline">${won ? 'You drowned the Ninth Wave itself. Every tide now asks your permission.' : 'Your deck drifts down, still shuffled. The tide will deal it to someone else.'}</p>
    <div class="scoremath">SCORE MATH: kills <b>${run.kills}×100</b> + act <b>${run.act}×250</b> + deck <b>${run.deck.length}×15</b> + relics <b>${run.relics.length}×120</b> + gold <b>${run.gold}</b> + HP <b>${Math.max(0, run.hp)}×2</b>${run.tideLevel ? ` + tide level <b>${run.tideLevel}×250</b>` : ''}${won ? ' + victory <b>1000</b>' : ''} = <b>${score}</b></div>
    ${countsStrip()}
    <div class="btnrow"><button class="bigbtn" data-act="restart">▶ NEW RUN</button>
    <button class="bigbtn alt" data-act="daily">📅 DAILY TIDE</button></div>
    <p style="color:var(--dim)">Reached Act ${run.act} · ${run.kills} foes drowned · ${run.turns} turns · seed ${run.seed}</p>
  </div>`;
}
export function helpModal() {
  return `<div class="modal" data-act="closeHelp"><div class="box">
    <h2>🌊 HOW TO PLAY TIDEBINDER</h2>
    <p>You are the last Tidebinder. Cross <b>3 acts</b>, drown <b>${FOES.length} foes</b> and <b>6 two-phase bosses</b>, and make the sea obey.</p>
    <ul>
      <li><b>The twist:</b> every card you play raises the <b>TIDE</b> by its cost. At Tide 5+ all cards flip to their stronger <b>🌊 FLOOD face</b>. Ending your turn ebbs the tide −3 — so sequence cheap cards to flood, then spend the flood on your biggest card.</li>
      <li><b>Chain:</b> playing the same suit back-to-back builds CHAIN, +10% damage per link. Break the chain only when the flood is worth it. Hand badges preview exact damage, LETHAL included.</li>
      <li><b>Surge & Overflow:</b> crossing into flood mid-turn triggers SURGE (draw 1, once per turn); pushing tide past 10 triggers OVERFLOW (8 damage, once per turn). Sequence cheap cards to surge, then spend the flood.</li>
      <li><b>Tide levels:</b> 4 difficulties on the title screen — rougher seas, stronger foes, +250 score per level. Draft 1 of 3 after battles; 4 MYTHIC cards hide in the pool.</li>
      <li><b>Read the foe:</b> its 3-card hand and next intent are face-up, with a counter hint. Block the hit, interrupt the chant, poison the wall.</li>
      <li><b>Suits:</b> 🐚 Shell strikes & poison · 🌿 Kelp block & growth · 🦪 Pearl draw & mend · 🌩️ Storm shock & interrupt. Told apart by shape and colour, never text alone.</li>
      <li><b>Build:</b> draft 1 of 3 cards after battles, take relics from elites/bosses, gamble at ${EVENTS.length} shore events, shop, rest, upgrade.</li>
      <li><b>Controls:</b> click/tap or keys 1–9 to play, E end turn, P potion, M sound, H help.</li>
    </ul>
    <button class="bigbtn" data-act="closeHelp">BACK TO THE SEA</button></div></div>`;
}
