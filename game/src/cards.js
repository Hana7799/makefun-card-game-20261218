// TIDEBINDER card pool: 60 cards (incl. 4 mythics), 4 suits, every card has an EBB face and a FLOOD face.
// The tide decides which face you play. Same-suit plays in a row build the CHAIN multiplier.
export const SUITS = {
  shell: { name: 'Shell', glyph: '🐚', color: '#ff8fa3', job: 'Strike & bleed' },
  kelp:  { name: 'Kelp',  glyph: '🌿', color: '#3ddc97', job: 'Block & grow' },
  pearl: { name: 'Pearl', glyph: '🦪', color: '#f4f1de', job: 'Draw & mend' },
  storm: { name: 'Storm', glyph: '🌩️', color: '#7cc7ff', job: 'Shock & interrupt' },
};
// fx keys: dmg block draw energy heal poison weak vuln strength tide exhaust gold
const C = (id, name, suit, cost, glyph, ebbText, ebb, floodText, flood, rarity = 'common') =>
  ({ id, name, suit, cost, glyph, ebbText, ebb, floodText, flood, rarity });

export const CARDS = [
  // ---- SHELL: strikes that open wounds ----
  C('shell_strike','Shell Strike','shell',1,'🐚','Deal <b>7</b> damage.','dmg7','Deal <b>11</b>, apply <b>2 Poison</b>.','dmg11,poison2'),
  C('razor_clam','Razor Clam','shell',1,'🦀','Deal <b>5</b> twice.','dmg5x2','Deal <b>6</b> three times.','dmg6x3'),
  C('barnacle_bite','Barnacle Bite','shell',0,'🦐','Deal <b>4</b>. Gain <b>1 Chain</b>.','dmg4,chain1','Deal <b>7</b>. Draw 1.','dmg7,draw1'),
  C('conch_blast','Conch Blast','shell',2,'📣','Deal <b>13</b>.','dmg13','Deal <b>18</b>, foe <b>Weak</b>.','dmg18,weak1'),
  C('spiral_spear','Spiral Spear','shell',2,'🗡️','Deal <b>10</b>, <b>3 Poison</b>.','dmg10,poison3','Deal <b>14</b>, <b>5 Poison</b>.','dmg14,poison5','uncommon'),
  C('crab_pincer','Crab Pincer','shell',1,'🦀','Deal <b>6</b>, gain <b>5 Block</b>.','dmg6,block5','Deal <b>9</b>, gain <b>9 Block</b>.','dmg9,block9'),
  C('shard_rain','Shard Rain','shell',2,'💠','Deal <b>4</b> four times.','dmg4x4','Deal <b>5</b> five times.','dmg5x5','uncommon'),
  C('blood_tide','Blood Tide','shell',1,'🩸','Deal <b>8</b>. Lose 2 HP.','dmg8,self2','Deal <b>15</b>. Lose 2 HP, heal 4.','dmg15,self2,heal4','uncommon'),
  C('oyster_knife','Oyster Knife','shell',1,'🔪','Deal <b>6</b>. If foe Poisoned, +6.','dmg6,poisonBonus6','Deal <b>10</b>. If Poisoned, +10.','dmg10,poisonBonus10'),
  C('sawtooth','Sawtooth Reef','shell',3,'🦈','Deal <b>22</b>.','dmg22','Deal <b>30</b>, gain <b>1 Strength</b>.','dmg30,strength1','rare'),
  C('echo_shell','Echo Shell','shell',1,'🔁','Repeat last Shell: deal <b>6</b>.','dmg6,chain2','Deal <b>9</b>, gain <b>2 Chain</b>.','dmg9,chain2','uncommon'),
  C('leviathan_fang','Leviathan Fang','shell',3,'🐋','Deal <b>18</b>, <b>4 Poison</b>. Exhaust.','dmg18,poison4,exhaust','Deal <b>28</b>, <b>8 Poison</b>. Exhaust.','dmg28,poison8,exhaust','rare'),
  // ---- KELP: block that grows teeth ----
  C('kelp_wall','Kelp Wall','kelp',1,'🌿','Gain <b>9 Block</b>.','block9','Gain <b>14 Block</b>, draw 1.','block14,draw1'),
  C('rooted','Rooted in Silt','kelp',1,'🪸','Gain <b>7 Block</b>, <b>1 Strength</b>.','block7,strength1','Gain <b>11 Block</b>, <b>2 Strength</b>.','block11,strength2'),
  C('photosynth','Photosynthesis','kelp',0,'☀️','Gain <b>4 Block</b>, <b>+2 Tide</b>.','block4,tide2','Gain <b>8 Block</b>, heal 3.','block8,heal3'),
  C('thorn_hedge','Thorn Hedge','kelp',2,'🌵','Gain <b>12 Block</b>, foe <b>3 Poison</b>.','block12,poison3','Gain <b>18 Block</b>, foe <b>6 Poison</b>.','block18,poison6','uncommon'),
  C('driftwood','Driftwood Aegis','kelp',2,'🪵','Gain <b>15 Block</b>.','block15','Gain <b>22 Block</b>, <b>+1 Energy</b>.','block22,energy1'),
  C('mangrove','Mangrove Heart','kelp',2,'🌳','Heal <b>7</b>, gain <b>6 Block</b>.','heal7,block6','Heal <b>12</b>, gain <b>10 Block</b>.','heal12,block10','uncommon'),
  C('spore_cloud','Spore Cloud','kelp',1,'🍄','Foe <b>Weak</b> + <b>Vulnerable</b>.','weak1,vuln1','Foe <b>Weak 2</b> + <b>Vulnerable 2</b>.','weak2,vuln2'),
  C('canopy','Canopy of Fronds','kelp',3,'🍃','Gain <b>24 Block</b>. Exhaust.','block24,exhaust','Gain <b>34 Block</b>, draw 2. Exhaust.','block34,draw2,exhaust','rare'),
  C('seed_bomb','Seed Bomb','kelp',1,'🌱','Deal <b>5</b>, gain <b>6 Block</b>.','dmg5,block6','Deal <b>8</b>, gain <b>10 Block</b>, <b>2 Poison</b>.','dmg8,block10,poison2'),
  C('tangle','Tangle Nets','kelp',1,'🕸️','Foe <b>Weak</b>, gain <b>5 Block</b>.','weak1,block5','Foe <b>Weak 2</b>, gain <b>9 Block</b>.','weak2,block9'),
  C('forest_floor','Forest Floor','kelp',2,'🍂','Gain <b>8 Block</b>, heal 4, draw 1.','block8,heal4,draw1','Gain <b>13 Block</b>, heal 7, draw 2.','block13,heal7,draw2','uncommon'),
  C('world_root','World-Root','kelp',3,'🌍','Gain <b>2 Strength</b>, <b>14 Block</b>. Exhaust.','strength2,block14,exhaust','Gain <b>3 Strength</b>, <b>20 Block</b>, heal 8. Exhaust.','strength3,block20,heal8,exhaust','rare'),
  // ---- PEARL: draw, mend, transmute ----
  C('pearl_gaze','Pearl Gaze','pearl',1,'🦪','Draw <b>2</b>.','draw2','Draw <b>3</b>, gain <b>4 Block</b>.','draw3,block4'),
  C('moonpool','Moonpool','pearl',1,'🌕','Heal <b>6</b>.','heal6','Heal <b>10</b>, draw 1.','heal10,draw1'),
  C('oyster_prayer','Oyster Prayer','pearl',0,'🙏','Gain <b>1 Energy</b>. Exhaust.','energy1,exhaust','Gain <b>2 Energy</b>, draw 1. Exhaust.','energy2,draw1,exhaust','uncommon'),
  C('lustre','Lustre Veil','pearl',1,'✨','Gain <b>8 Block</b>, draw 1.','block8,draw1','Gain <b>12 Block</b>, draw 2.','block12,draw2'),
  C('nacre_blade','Nacre Blade','pearl',1,'🗡️','Deal <b>8</b>, draw 1.','dmg8,draw1','Deal <b>12</b>, draw 2.','dmg12,draw2'),
  C('tide_pearl','Tide Pearl','pearl',1,'🔮','<b>+4 Tide</b>, draw 1.','tide4,draw1','Deal <b>10</b>, draw 2, <b>+2 Tide</b>.','dmg10,draw2,tide2','uncommon'),
  C('still_water','Still Water','pearl',2,'🪞','Heal <b>9</b>, gain <b>8 Block</b>.','heal9,block8','Heal <b>14</b>, gain <b>13 Block</b>, draw 1.','heal14,block13,draw1'),
  C('fortune','Sunken Fortune','pearl',1,'🪙','Gain <b>18 gold</b>, draw 1. Exhaust.','gold18,draw1,exhaust','Gain <b>30 gold</b>, draw 2. Exhaust.','gold30,draw2,exhaust','uncommon'),
  C('dream_diver','Dream Diver','pearl',2,'🤿','Draw <b>3</b>, gain <b>1 Energy</b>.','draw3,energy1','Draw <b>4</b>, gain <b>2 Energy</b>.','draw4,energy2','rare'),
  C('siren_song','Siren Song','pearl',2,'🧜','Foe <b>Weak 2</b>, heal 5.','weak2,heal5','Foe <b>Weak 2</b> + <b>Vulnerable</b>, heal 9.','weak2,vuln1,heal9','uncommon'),
  C('perfect_pearl','The Perfect Pearl','pearl',3,'⚪','Heal <b>16</b>, draw 2. Exhaust.','heal16,draw2,exhaust','Heal <b>24</b>, draw 3, <b>2 Strength</b>. Exhaust.','heal24,draw3,strength2,exhaust','rare'),
  C('mirror_shell','Mirror Shell','pearl',1,'🪩','Gain Block = foe intent ÷ 2.','mirrorBlock','Gain Block = foe intent.','mirrorBlockFull','uncommon'),
  // ---- STORM: shock, interrupt, chain lightning ----
  C('storm_lash','Storm Lash','storm',1,'🌩️','Deal <b>8</b>. <b>+2 Tide</b>.','dmg8,tide2','Deal <b>13</b>. Foe <b>Vulnerable</b>.','dmg13,vuln1'),
  C('static_snap','Static Snap','storm',0,'⚡','Deal <b>3</b>. Gain <b>1 Chain</b>.','dmg3,chain1','Deal <b>6</b>. Gain <b>2 Chain</b>.','dmg6,chain2'),
  C('gale_push','Gale Push','storm',1,'🌬️','Deal <b>6</b>, foe <b>Weak</b>.','dmg6,weak1','Deal <b>10</b>, foe <b>Weak 2</b>.','dmg10,weak2'),
  C('interrupt','Break the Chant','storm',1,'🔇','Deal <b>5</b>. <b>Interrupt</b>: intent −40%.','dmg5,interrupt','Deal <b>9</b>. <b>Interrupt</b>: intent −70%.','dmg9,interruptBig','uncommon'),
  C('chain_arc','Chain Arc','storm',2,'⛓️','Deal <b>6</b> + <b>3 per Chain</b>.','dmg6,chainDmg3','Deal <b>9</b> + <b>4 per Chain</b>.','dmg9,chainDmg4','uncommon'),
  C('hail_teeth','Hail Teeth','storm',2,'🧊','Deal <b>3</b> five times.','dmg3x5','Deal <b>4</b> six times.','dmg4x6'),
  C('eye_wall','Eyewall','storm',2,'🌀','Gain <b>11 Block</b>, deal <b>7</b>.','block11,dmg7','Gain <b>16 Block</b>, deal <b>11</b>.','block16,dmg11'),
  C('thunderhead','Thunderhead','storm',3,'⛈️','Deal <b>20</b>, foe <b>Vulnerable 2</b>.','dmg20,vuln2','Deal <b>28</b>, foe <b>Vulnerable 2</b> + <b>Weak</b>.','dmg28,vuln2,weak1','rare'),
  C('ball_lightning','Ball Lightning','storm',1,'🔵','Deal <b>7</b>, gain <b>1 Energy</b>. Exhaust.','dmg7,energy1,exhaust','Deal <b>11</b>, gain <b>2 Energy</b>. Exhaust.','dmg11,energy2,exhaust','uncommon'),
  C('undertow','Undertow','storm',1,'🌊','Deal <b>6</b>. <b>−4 Tide</b> (drain the sea).','dmg6,tide-4','Deal <b>12</b>. <b>−4 Tide</b>, draw 1.','dmg12,tide-4,draw1'),
  C('squall','Squall Line','storm',2,'🌧️','Deal <b>9</b>, draw 2.','dmg9,draw2','Deal <b>14</b>, draw 3.','dmg14,draw3'),
  C('heart_of_storm','Heart of the Storm','storm',3,'💙','Deal <b>16</b>, gain <b>2 Chain</b>. Exhaust.','dmg16,chain2,exhaust','Deal <b>24</b>, gain <b>3 Chain</b>, <b>1 Strength</b>. Exhaust.','dmg24,chain3,strength1,exhaust','rare'),
  // ---- v2 additions: 12 more cards, one MYTHIC per suit ----
  C('tidepool_ambush','Tidepool Ambush','shell',1,'🪣','Deal <b>5</b>, draw 1.','dmg5,draw1','Deal <b>9</b>, draw 1, gain <b>1 Chain</b>.','dmg9,draw1,chain1'),
  C('coral_lance','Coral Lance','shell',2,'🪸','Deal <b>12</b>, foe <b>Vulnerable</b>.','dmg12,vuln1','Deal <b>17</b>, foe <b>Vulnerable 2</b>.','dmg17,vuln2','uncommon'),
  C('moonlit_glaive','Moonlit Glaive','shell',3,'🌙','Deal <b>16</b>, <b>4 Poison</b>.','dmg16,poison4','Deal <b>26</b>, <b>8 Poison</b>, foe <b>Weak</b>.','dmg26,poison8,weak1','mythic'),
  C('silt_skin','Silt Skin','kelp',1,'🟤','Gain <b>7 Block</b>.','block7','Gain <b>11 Block</b>, draw 1.','block11,draw1'),
  C('bramble_crown','Bramble Crown','kelp',2,'👑','Gain <b>10 Block</b>, foe <b>4 Poison</b>.','block10,poison4','Gain <b>15 Block</b>, foe <b>7 Poison</b>.','block15,poison7','uncommon'),
  C('mother_forests','Mother of Forests','kelp',3,'🌲','Gain <b>18 Block</b>, <b>2 Strength</b>. Exhaust.','block18,strength2,exhaust','Gain <b>26 Block</b>, <b>3 Strength</b>, heal 8. Exhaust.','block26,strength3,heal8,exhaust','mythic'),
  C('salt_mirror','Salt Mirror','pearl',1,'🧂','Block = foe intent ÷ 2, draw 1.','mirrorBlock,draw1','Block = foe intent, draw 1.','mirrorBlockFull,draw1','uncommon'),
  C('lullaby','Salt Lullaby','pearl',1,'🎵','Foe <b>Weak</b>, heal 4.','weak1,heal4','Foe <b>Weak 2</b>, heal 7.','weak2,heal7'),
  C('ninth_pearl','The Ninth Pearl','pearl',2,'🔱','Draw <b>3</b>, heal 8, <b>+1 Energy</b>. Exhaust.','draw3,heal8,energy1,exhaust','Draw <b>4</b>, heal 14, <b>+2 Energy</b>, <b>1 Strength</b>. Exhaust.','draw4,heal14,energy2,strength1,exhaust','mythic'),
  C('friction','Friction','storm',0,'✨','Deal <b>2</b>. <b>+2 Tide</b>.','dmg2,tide2','Deal <b>5</b>. Gain <b>1 Chain</b>.','dmg5,chain1'),
  C('tempest_waltz','Tempest Waltz','storm',2,'💃','Deal <b>8</b>, draw 2, gain <b>1 Chain</b>.','dmg8,draw2,chain1','Deal <b>13</b>, draw 2, gain <b>2 Chain</b>.','dmg13,draw2,chain2','uncommon'),
  C('godstorm','GODSTORM','storm',3,'🌪️','Deal <b>18</b>, gain <b>2 Chain</b>. Exhaust.','dmg18,chain2,exhaust','Deal <b>30</b>, <b>3 Chain</b>, <b>Vuln 2</b>. Exhaust.','dmg30,chain3,vuln2,exhaust','mythic'),
];
export const cardById = id => CARDS.find(c => c.id === id);
export const STARTER_DECK = ['shell_strike','shell_strike','shell_strike','razor_clam','kelp_wall','kelp_wall','kelp_wall','seed_bomb','pearl_gaze','storm_lash'];
export function parseFx(fx) {
  const out = {};
  for (const part of fx.split(',')) {
    const m = part.match(/^([a-zA-Z]+)(-?\d+)?(?:x(\d+))?$/);
    if (m) out[m[1]] = { n: m[2] ? parseInt(m[2]) : 1, hits: m[3] ? parseInt(m[3]) : 1 };
  }
  return out;
}
