// TIDEBINDER foes: 21 creatures + 6 two-phase bosses across 3 acts.
// Every foe carries a face-up hand of 3 intent cards — you read it, then counter it.
const F = (id, name, title, glyph, act, hp, hand, boss = false) => ({ id, name, title, glyph, act, hp, hand, boss });
// intent card: [glyph, name, kind, amount]  kind: hit block buff poison drain chant
export const FOES = [
  F('crab','Pinchgut Crab','Tidepool Bully','🦀',1,42,[['🦀','Snap Claw','hit',8],['🛡️','Shell Up','block',9],['🦀','Double Snap','hit',11]]),
  F('jelly','Lantern Jelly','Drifting Sting','🪼',1,38,[['⚡','Sting','hit',7],['☠️','Venom Drift','poison',3],['⚡','Pulse Shock','hit',10]]),
  F('gull','Knife Gull','Harbour Thief','🐦',1,36,[['🗡️','Dive Peck','hit',9],['🪙','Steal Shine','drain',0],['🗡️','Dive Peck','hit',9]]),
  F('eel','Copper Eel','Wreckwire','🐍',1,48,[['⚡','Arc Bite','hit',10],['💪','Coil Charge','buff',2],['⚡','Arc Bite','hit',12]]),
  F('urchin','Crown Urchin','Spine Throne','🦔',1,52,[['🛡️','Spine Wall','block',12],['🦔','Spine Volley','hit',9],['☠️','Spine Venom','poison',2]]),
  F('squid','Ink Squire','Page of the Deep','🦑',2,64,[['🦑','Tentacle Lash','hit',12],['🌫️','Ink Veil','block',14],['🦑','Crush Grip','hit',15]]),
  F('angler','Angler Abbess','She Lights the Way Down','🐡',2,70,[['🔦','False Light','chant',0],['🐡','Lantern Bite','hit',14],['☠️','Sermon of Spores','poison',4]]),
  F('ray','Manta Magistrate','Judge of Currents','🦇',2,76,[['🌊','Wing Slam','hit',13],['🛡️','Current Shield','block',16],['🌊','Wing Slam','hit',16]]),
  F('barnacle','Barnacle Choir','They Sing in Clusters','🐚',2,82,[['🎵','Cluster Hymn','buff',3],['🐚','Shell Shards','hit',12],['🛡️','Cluster Wall','block',18]]),
  F('shark','Ledger Shark','It Collects','🦈',2,88,[['🦈','Debt Bite','hit',16],['🩸','Blood Price','drain',0],['🦈','Frenzy','hit',19]]),
  F('kraken_y','Young Kraken','Eight Small Arguments','🐙',3,104,[['🐙','Arm Sweep','hit',17],['🐙','Double Crush','hit',21],['🛡️','Ink Fortress','block',20]]),
  F('siren','Siren of the Ninth Bell','Her Song Counts Down','🧜',3,96,[['🎶','Ninth Bell','chant',0],['🧜','Siren Rend','hit',18],['☠️','Salt in the Wound','poison',5]]),
  F('turtle','Cathedral Turtle','A Church That Swims','🐢',3,128,[['🛡️','Dome Shell','block',24],['🐢','Bell Toll Slam','hit',18],['🎵','Choir Below','buff',3]]),
  F('leviathan_y','Pale Leviathan','The Map Ends Here','🐋',3,118,[['🐋','Tail Cataclysm','hit',22],['🌊','Breath of Depths','hit',18],['🛡️','Pale Aegis','block',22]]),
  F('drowned_king','Drowned Herald','He Announces the Sea','👑',3,110,[['👑','Royal Decree','chant',0],['⚔️','Trident Verdict','hit',20],['☠️','Drowning Edict','poison',5]]),
  F('shrimp','Pistol Shrimp','It Snaps Louder Than Thunder','🦐',1,40,[['💥','Snap Shock','hit',9],['🛡️','Burrow','block',8],['💥','Snap Shock','hit',12]]),
  F('sea_hare','Velvet Sea Hare','Slow, Purple, Poisonous','🐌',1,44,[['☠️','Ink of Sleep','poison',3],['🐌','Velvet Ram','hit',8],['💪','Gathering Velvet','buff',2]]),
  F('oarfish','Oarfish Herald','It Announces Earthquakes','🐟',2,78,[['📯','Omen of Shaking','chant',0],['🐟','Silver Lash','hit',15],['🐟','Silver Lash','hit',17]]),
  F('crown_jelly','Crown Jelly','Royalty, Translucent','🪼',2,72,[['☠️','Coronation Sting','poison',4],['🛡️','Veil of State','block',16],['⚡','Royal Pulse','hit',14]]),
  F('moon_whale','Moon Whale','It Swims Through the Sky-Sea','🐳',3,122,[['🌕','Moonfall Breach','hit',20],['🎵','Song of Gravity','buff',3],['🐳','Tidal Body-Slam','hit',23]]),
  F('bell_wraith','Bell Wraith','It Rings Itself','👻',3,108,[['🔔','Wraith Toll','chant',0],['☠️','Cold Bronze Venom','poison',6],['👻','Hollow Strike','hit',21]]),
  // ---- bosses: phase 2 at half HP swaps the hand and adds Strength ----
  F('boss_crab','MOTHER OF PINCHERS','Act I Boss · She Has Read Your Hand','🦞',1,96,[['🦞','Crush of Ages','hit',15],['🛡️','Matriarch Shell','block',16],['🦞','Crush of Ages','hit',17]],true),
  F('boss_squid','THE INK ARCHIVIST','Act I Boss · Every Card You Played, Filed','🦑',1,92,[['📚','Catalogue of Pain','hit',14],['🌫️','Redaction','block',18],['🦑','Binding Tentacles','hit',18]],true),
  F('boss_shark','ADMIRAL LEDGER','Act II Boss · Interest Compounds','🦈',2,138,[['🦈','Compound Bite','hit',20],['🩸','Collect Everything','drain',0],['🦈','Compound Bite','hit',23]],true),
  F('boss_angler','SAINT LANTERN','Act II Boss · Follow the Light Down','🏮',2,130,[['🏮','Guiding Light','chant',0],['🐡','Saintly Maw','hit',21],['☠️','Blessing of Spores','poison',6]],true),
  F('boss_kraken','THE TIDE ITSELF','Act III Boss · It Is Not Angry. It Is Rising.','🌊',3,185,[['🌊','Ninth Wave','hit',26],['🌊','Undertow of Years','hit',22],['🛡️','Wall of Water','block',28]],true),
  F('boss_bell','KEEPER OF THE LAST BELL','Act III Boss · When It Rings, Hands Empty','🔔',3,175,[['🔔','First Toll','chant',0],['⚔️','Bellmetal Blade','hit',25],['☠️','Tolling Venom','poison',7]],true),
];
export const foeById = id => FOES.find(f => f.id === id);
export const ACTS = [
  { n: 1, name: 'ACT I — THE TIDE POOLS', flavor: 'Warm shallows. Everything here bites politely.' },
  { n: 2, name: 'ACT II — THE SUNKEN LEDGER', flavor: 'Debts, ink and lantern-light. The water remembers.' },
  { n: 3, name: 'ACT III — THE NINTH WAVE', flavor: 'No shore behind you. The sea stands up.' },
];
