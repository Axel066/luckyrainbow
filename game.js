/* ═══════════════════════════════════════════════════════════════════
   RAINBOW'S END — FIGHTER  v4.0  ULTIMATE EDITION
   12-Stage Adventure · Cinematic Backgrounds · Real McGregor
   Atmospheric Music · Articulated Fighters · 5000+ Lines
   ═══════════════════════════════════════════════════════════════════ */
'use strict';

// ── Canvas ────────────────────────────────────────────────────────
const CVS = document.getElementById('c');
let CTX = CVS.getContext('2d');
let W = 0, H = 0, GY = 0, DPR = 1;

function resize() {
  const cap = (typeof QUAL === 'function') ? QUAL().dprCap : 1.5;
  DPR = Math.min(window.devicePixelRatio || 1, cap);
  W = window.innerWidth; H = window.innerHeight;
  CVS.width  = Math.round(W * DPR);
  CVS.height = Math.round(H * DPR);
  CVS.style.width  = W + 'px';
  CVS.style.height = H + 'px';
  CTX.setTransform(DPR, 0, 0, DPR, 0, 0);
  GY = H * 0.80;
  if (typeof BGC !== 'undefined') {
    BGC.width = CVS.width; BGC.height = CVS.height;
    BGX.setTransform(DPR, 0, 0, DPR, 0, 0);
    _bgStageId = null;
  }
}
window.addEventListener('resize', resize);

// ── Physics Constants ─────────────────────────────────────────────
const GRAVITY  = 1480;
const DASH_SPD = 580;
const DASH_DUR = 0.17;
const KNOCK_V  = -330;
const FLOOR_Y  = () => GY;
const HIT_STRS = ['SMASH!','CRACK!','BREAK!','SLAM!','BLAST!','CRUNCH!','WRECK!','SAVAGE!','BRUTAL!','LETHAL!'];

// ── Chain-cancel table: which moves can cancel into which on hit/block ──
const CHAINS = {
  lp:['mp','mk','sp','sp2'], lk:['mp','mk','sp','sp2'],
  mp:['hp','hk','sp','sp2'], mk:['hp','hk','sp','sp2'],
  hp:['sp','sp2','super'],   hk:['sp','sp2','super'],
  sp:['super'],              sp2:['super'],
};
const BUFFER_T = 0.16;   // input buffer window (s)
const GRAB_RANGE = 78, GRAB_DMG = 26;

// ════════════════════════════════════════════════════════════════════
//  COMPLETE FIGHTER ROSTER — 13 fighters (1 player + 12 bosses)
// ════════════════════════════════════════════════════════════════════
const ROSTER = {

  // ══ PLAYER: Paddy O'Fists — Muscular Leprechaun ══════════════════
  paddy: {
    name:"PADDY O'FISTS", title:"The Mightiest Leprechaun in All of Ireland",
    lore:"Built like a barrel, red-bearded and unstoppable. Blessed by St. Patrick himself, Paddy O'Fists has never lost a fight in four thousand years.",
    color:'#22aa00', dark:'#0d4400', skin:'#f5a058', accent:'#ffd700',
    hp:240, sp:110, superGauge:220, walkSpd:300, jumpV:-740, scale:1.0,
    moves:{
      lp:  {name:"Jig Jab",            dmg:13,kb:32, stun:10,startup:2, active:3,recover:6, range:90, height:'mid'},
      mp:  {name:"Shillelagh Smash",   dmg:24,kb:80, stun:20,startup:5, active:4,recover:11,range:108,height:'mid'},
      hp:  {name:"Pot O' Gold Haymaker",dmg:38,kb:150,stun:34,startup:9, active:5,recover:17,range:118,height:'mid'},
      lk:  {name:"Buckle Boot",        dmg:12,kb:35, stun:11,startup:3, active:3,recover:7, range:92, height:'low'},
      mk:  {name:"Jig Kick",           dmg:22,kb:88, stun:19,startup:6, active:4,recover:12,range:105,height:'mid'},
      hk:  {name:"Rainbow Roundhouse", dmg:38,kb:165,stun:35,startup:11,active:5,recover:19,range:130,height:'high'},
      sp:  {name:"Shamrock Fireball",  dmg:22,kb:70, stun:24,startup:7, active:8,recover:19,range:999,height:'mid',projectile:true},
      sp2: {name:"Lucky Lunge",        dmg:32,kb:112,stun:28,startup:4, active:7,recover:14,range:145,height:'mid',overhead:true},
      super:{name:"RAINBOW'S END",     dmg:95,kb:220,stun:70,startup:5, active:24,recover:26,range:180,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 1: Bad Clover ═══════════════════════════════════════════
  badClover:{
    name:'BAD CLOVER', title:'The Cursed Four-Leaf Abomination',
    lore:"A once-lucky shamrock twisted by dark magic into a hulking plant-monster. Its four leaves each carry a different curse.",
    color:'#004400',dark:'#002200',skin:'#006600',accent:'#00aa00',
    hp:310,sp:85,superGauge:170,walkSpd:210,jumpV:-580,scale:1.18,
    moves:{
      lp:  {name:"Leaf Slap",       dmg:17,kb:48, stun:15,startup:4, active:3,recover:9, range:96, height:'mid'},
      mp:  {name:"Stem Whip",       dmg:28,kb:90, stun:22,startup:7, active:4,recover:13,range:112,height:'mid'},
      hp:  {name:"Four-Leaf Crush", dmg:42,kb:162,stun:36,startup:12,active:5,recover:21,range:120,height:'mid'},
      lk:  {name:"Root Stomp",      dmg:15,kb:44, stun:12,startup:5, active:3,recover:9, range:100,height:'low'},
      mk:  {name:"Vine Tangle",     dmg:27,kb:95, stun:20,startup:8, active:5,recover:15,range:158,height:'mid',charge:true},
      hk:  {name:"Spore Kick",      dmg:44,kb:170,stun:39,startup:13,active:6,recover:23,range:122,height:'low'},
      sp:  {name:"Toxic Spore",     dmg:20,kb:68, stun:22,startup:10,active:9,recover:21,range:999,height:'mid',projectile:true},
      sp2: {name:"Leaf Lash",       dmg:35,kb:118,stun:30,startup:4, active:7,recover:17,range:128,height:'mid'},
      super:{name:"DARK BLOOM",     dmg:108,kb:248,stun:74,startup:8,active:25,recover:35,range:188,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 2: Seamus Darkhat ════════════════════════════════════════
  darkLep:{
    name:'SEAMUS DARKHAT', title:'The Black Leprechaun — Thief of the Gold',
    lore:"A corrupt leprechaun who traded his soul for dark magic. He fights dirty, teleports behind you, and aims for the pot.",
    color:'#222222',dark:'#111111',skin:'#f08840',accent:'#6600aa',
    hp:295,sp:125,superGauge:250,walkSpd:360,jumpV:-810,scale:0.98,
    moves:{
      lp:  {name:"Dirty Jab",        dmg:13,kb:30, stun:14,startup:2,active:3,recover:6, range:86, height:'mid'},
      mp:  {name:"Black Shillelagh", dmg:25,kb:82, stun:22,startup:5,active:4,recover:10,range:110,height:'mid'},
      hp:  {name:"Curse Strike",     dmg:35,kb:130,stun:31,startup:8,active:5,recover:16,range:138,height:'mid'},
      lk:  {name:"Sneaky Kick",      dmg:11,kb:30, stun:11,startup:3,active:3,recover:6, range:90, height:'low'},
      mk:  {name:"Shadow Step",      dmg:22,kb:90, stun:20,startup:6,active:5,recover:13,range:115,height:'mid'},
      hk:  {name:"Black Rainbow",    dmg:37,kb:168,stun:35,startup:10,active:6,recover:19,range:148,height:'high'},
      sp:  {name:"Dark Bolt",        dmg:26,kb:72, stun:27,startup:6, active:10,recover:17,range:999,height:'mid',projectile:true},
      sp2: {name:"Shadow Blink",     dmg:36,kb:118,stun:29,startup:3, active:8, recover:13,range:999,height:'mid',teleport:true},
      super:{name:"CURSE OF THE BLACK POT",dmg:98,kb:228,stun:70,startup:5,active:24,recover:27,range:188,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 3: The Banshee ═══════════════════════════════════════════
  banshee:{
    name:'THE BANSHEE', title:"Ireland's Wailing Death Spirit",
    lore:"She appears before the death of great warriors. She has come for Paddy. Her scream can shatter bones — and souls.",
    color:'#aaccff',dark:'#334488',skin:'#ddeeff',accent:'#ffffff',
    hp:275,sp:140,superGauge:280,walkSpd:380,jumpV:-850,scale:0.92,
    moves:{
      lp:  {name:"Claw Swipe",     dmg:12,kb:28,stun:13,startup:2,active:3,recover:5, range:84, height:'mid'},
      mp:  {name:"Wail Slap",      dmg:22,kb:76,stun:21,startup:5,active:4,recover:10,range:106,height:'mid'},
      hp:  {name:"Soul Rend",      dmg:33,kb:128,stun:30,startup:9,active:5,recover:16,range:132,height:'mid'},
      lk:  {name:"Ghostly Kick",   dmg:10,kb:28,stun:10,startup:3,active:3,recover:6, range:88, height:'low'},
      mk:  {name:"Banshee Wail",   dmg:20,kb:86,stun:19,startup:6,active:5,recover:13,range:110,height:'mid'},
      hk:  {name:"Shriek Dive",    dmg:35,kb:162,stun:33,startup:10,active:6,recover:19,range:142,height:'high'},
      sp:  {name:"Soul Bolt",      dmg:24,kb:66,stun:25,startup:6, active:10,recover:17,range:999,height:'mid',projectile:true},
      sp2: {name:"Phase Shift",    dmg:33,kb:112,stun:27,startup:3, active:8, recover:12,range:999,height:'mid',teleport:true},
      super:{name:"DEATH WAIL",    dmg:92,kb:222,stun:68,startup:5,active:23,recover:26,range:185,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 4: The Pooka ═════════════════════════════════════════════
  pooka:{
    name:'THE POOKA', title:'The Shapeshifting Beast of the Bog',
    lore:"A monstrous shapeshifter that takes the form of a huge black horse. Tramples everything in its path.",
    color:'#111122',dark:'#080810',skin:'#223344',accent:'#4466aa',
    hp:370,sp:90,superGauge:185,walkSpd:195,jumpV:-560,scale:1.22,
    moves:{
      lp:  {name:"Hoof Jab",       dmg:19,kb:55,stun:17,startup:4,active:3,recover:9, range:98, height:'mid'},
      mp:  {name:"Mane Whip",      dmg:30,kb:95,stun:23,startup:7,active:4,recover:14,range:110,height:'mid'},
      hp:  {name:"Bog Stomp",      dmg:46,kb:172,stun:38,startup:12,active:5,recover:22,range:120,height:'low'},
      lk:  {name:"Kick",           dmg:16,kb:48,stun:13,startup:5,active:3,recover:9, range:102,height:'low'},
      mk:  {name:"Charge",         dmg:28,kb:98, stun:21,startup:8,active:5,recover:16,range:165,height:'mid',charge:true},
      hk:  {name:"Wild Kick",      dmg:48,kb:178,stun:41,startup:14,active:6,recover:24,range:125,height:'mid'},
      sp:  {name:"Mud Blast",      dmg:22,kb:72, stun:23,startup:10,active:9,recover:22,range:180,height:'mid',projectile:true},
      sp2: {name:"Rampage",        dmg:38,kb:128,stun:32,startup:4, active:7, recover:18,range:128,height:'mid'},
      super:{name:"WILD STAMPEDE", dmg:112,kb:255,stun:76,startup:8,active:26,recover:36,range:190,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 5: The Redcap ════════════════════════════════════════════
  redcap:{
    name:'REDCAP', title:'The Blood-Soaked Goblin of the Border',
    lore:"A murderous fairy that dyes its cap red with the blood of its victims. Faster and more vicious than anything Paddy has faced.",
    color:'#cc0000',dark:'#660000',skin:'#d48060',accent:'#ff4400',
    hp:305,sp:115,superGauge:230,walkSpd:345,jumpV:-790,scale:0.96,
    moves:{
      lp:  {name:"Talon Jab",       dmg:14,kb:32, stun:13,startup:2,active:3,recover:6, range:88, height:'mid'},
      mp:  {name:"Cleaver Slash",   dmg:26,kb:84, stun:22,startup:5,active:4,recover:11,range:110,height:'mid'},
      hp:  {name:"Cap Smash",       dmg:38,kb:140,stun:32,startup:9,active:5,recover:17,range:120,height:'mid'},
      lk:  {name:"Goblin Kick",     dmg:13,kb:34, stun:12,startup:3,active:3,recover:7, range:92, height:'low'},
      mk:  {name:"Iron Boot",       dmg:24,kb:90, stun:20,startup:6,active:4,recover:13,range:108,height:'mid'},
      hk:  {name:"Fury Strike",     dmg:40,kb:170,stun:36,startup:11,active:5,recover:20,range:135,height:'high'},
      sp:  {name:"Blood Bolt",      dmg:23,kb:68, stun:24,startup:7, active:9, recover:18,range:999,height:'mid',projectile:true},
      sp2: {name:"Frenzy",          dmg:34,kb:116,stun:28,startup:4, active:7, recover:15,range:140,height:'mid',overhead:true},
      super:{name:"BLOODBATH",      dmg:100,kb:240,stun:72,startup:6,active:24,recover:30,range:185,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 6: Cú Chulainn ═══════════════════════════════════════════
  cuChulainn:{
    name:"CÚ CHULAINN", title:"The Hound of Ulster — Ancient Warrior Hero",
    lore:"The greatest warrior in Irish mythology, awakened by the disturbance at Rainbow's End. He wields the Gáe Bulg spear and fights with legendary fury.",
    color:'#884400',dark:'#441800',skin:'#c87840',accent:'#ff8800',
    hp:350,sp:100,superGauge:210,walkSpd:260,jumpV:-680,scale:1.08,
    moves:{
      lp:  {name:"Spear Jab",       dmg:18,kb:46, stun:16,startup:3,active:3,recover:7, range:100,height:'mid'},
      mp:  {name:"Shield Bash",     dmg:29,kb:92, stun:23,startup:6,active:4,recover:12,range:108,height:'mid'},
      hp:  {name:"Gáe Bulg Thrust", dmg:48,kb:180,stun:40,startup:9,active:5,recover:19,range:140,height:'mid'},
      lk:  {name:"War Step",        dmg:16,kb:42, stun:14,startup:4,active:3,recover:8, range:98, height:'low'},
      mk:  {name:"Chariot Kick",    dmg:27,kb:94, stun:22,startup:7,active:4,recover:14,range:115,height:'mid'},
      hk:  {name:"Warp Spasm",      dmg:50,kb:195,stun:44,startup:12,active:5,recover:21,range:130,height:'high'},
      sp:  {name:"Spear Throw",     dmg:28,kb:82, stun:28,startup:8, active:12,recover:20,range:999,height:'mid',projectile:true},
      sp2: {name:"Battle Dash",     dmg:38,kb:125,stun:32,startup:4, active:8, recover:16,range:160,height:'mid',charge:true},
      super:{name:"WARP SPASM FURY",dmg:118,kb:260,stun:78,startup:6,active:26,recover:32,range:200,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 7: The River Witch ══════════════════════════════════════
  riverWitch:{
    name:'MORAG THE RIVER WITCH', title:"The Old Hag of the Shannon — Water Sorceress",
    lore:"Ancient water sorceress who commands the rivers of Ireland. She lures travellers to watery graves and has guarded this stretch of the rainbow for centuries.",
    color:'#006688',dark:'#003344',skin:'#80b8c8',accent:'#00ccff',
    hp:285,sp:135,superGauge:270,walkSpd:330,jumpV:-820,scale:0.94,
    moves:{
      lp:  {name:"Water Slap",      dmg:12,kb:30, stun:14,startup:2,active:3,recover:6, range:86, height:'mid'},
      mp:  {name:"Wave Crash",      dmg:23,kb:80, stun:22,startup:5,active:4,recover:10,range:108,height:'mid'},
      hp:  {name:"Torrent Strike",  dmg:34,kb:130,stun:30,startup:8,active:5,recover:16,range:132,height:'mid'},
      lk:  {name:"Ripple Kick",     dmg:11,kb:28, stun:11,startup:3,active:3,recover:6, range:90, height:'low'},
      mk:  {name:"Current Spiral",  dmg:22,kb:88, stun:20,startup:6,active:5,recover:13,range:112,height:'mid'},
      hk:  {name:"Flood Kick",      dmg:36,kb:164,stun:34,startup:10,active:6,recover:19,range:145,height:'high'},
      sp:  {name:"Water Bolt",      dmg:24,kb:68, stun:25,startup:6, active:10,recover:17,range:999,height:'mid',projectile:true},
      sp2: {name:"River Step",      dmg:34,kb:115,stun:27,startup:3, active:8, recover:13,range:999,height:'mid',teleport:true},
      super:{name:"GREAT FLOOD",    dmg:96,kb:228,stun:70,startup:5,active:24,recover:27,range:188,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 8: Fionn MacCool ════════════════════════════════════════
  fionnMacCool:{
    name:"FIONN MAC COOL", title:"The Giant of Causeway — Master of the Fianna",
    lore:"The legendary giant who built the Giant's Causeway. He dwarfs every other fighter on this island and fights with the fury of the ancient Fianna warriors.",
    color:'#885522',dark:'#442200',skin:'#c88850',accent:'#ffaa44',
    hp:440,sp:88,superGauge:175,walkSpd:185,jumpV:-540,scale:1.35,
    moves:{
      lp:  {name:"Giant Jab",      dmg:22,kb:62, stun:19,startup:4, active:3,recover:10,range:108,height:'mid'},
      mp:  {name:"Boulder Punch",  dmg:34,kb:105,stun:26,startup:7, active:4,recover:15,range:120,height:'mid'},
      hp:  {name:"Causeway Smash", dmg:52,kb:198,stun:44,startup:13,active:5,recover:23,range:132,height:'mid'},
      lk:  {name:"Giant Boot",     dmg:18,kb:52, stun:15,startup:5, active:3,recover:10,range:110,height:'low'},
      mk:  {name:"Earthquake Kick",dmg:30,kb:102,stun:23,startup:9, active:5,recover:17,range:168,height:'mid',charge:true},
      hk:  {name:"Titan Stomp",    dmg:54,kb:205,stun:46,startup:15,active:6,recover:26,range:130,height:'low'},
      sp:  {name:"Rock Throw",     dmg:26,kb:80, stun:28,startup:11,active:10,recover:24,range:999,height:'mid',projectile:true},
      sp2: {name:"Ground Slam",    dmg:44,kb:148,stun:38,startup:5, active:9, recover:20,range:140,height:'mid'},
      super:{name:"GIANT'S WRATH", dmg:125,kb:268,stun:82,startup:9,active:27,recover:38,range:195,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 9: The Leprechaun Queen ══════════════════════════════════
  lepQueen:{
    name:"QUEEN AOIFE", title:"The Leprechaun Queen — Keeper of All Gold",
    lore:"Ruler of the leprechaun realm. Every piece of gold in Ireland answers to her. She is beautiful, deadly, and absolutely furious that Paddy has made it this far.",
    color:'#cc8800',dark:'#664400',skin:'#f0b870',accent:'#ffd700',
    hp:360,sp:120,superGauge:240,walkSpd:295,jumpV:-720,scale:1.05,
    moves:{
      lp:  {name:"Gold Strike",     dmg:18,kb:50, stun:17,startup:3,active:3,recover:7, range:95, height:'mid'},
      mp:  {name:"Coin Barrage",    dmg:28,kb:88, stun:22,startup:6,active:4,recover:12,range:108,height:'mid'},
      hp:  {name:"Scepter Crush",   dmg:44,kb:175,stun:38,startup:10,active:5,recover:19,range:122,height:'mid'},
      lk:  {name:"Jewel Kick",      dmg:15,kb:40, stun:13,startup:3,active:3,recover:7, range:96, height:'low'},
      mk:  {name:"Royal Sweep",     dmg:26,kb:96, stun:22,startup:6,active:4,recover:13,range:110,height:'mid'},
      hk:  {name:"Crown Kick",      dmg:46,kb:185,stun:41,startup:11,active:5,recover:20,range:132,height:'high'},
      sp:  {name:"Gold Beam",       dmg:26,kb:78, stun:27,startup:7, active:12,recover:19,range:999,height:'mid',projectile:true},
      sp2: {name:"Royal Warp",      dmg:38,kb:122,stun:30,startup:4, active:8, recover:15,range:999,height:'mid',teleport:true},
      super:{name:"GOLDEN FURY",    dmg:108,kb:250,stun:75,startup:6,active:25,recover:30,range:192,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 10: Conor McGregor ═══════════════════════════════════════
  mcgregor:{
    name:'CONOR McGREGOR', title:'The Notorious — Former UFC Champion',
    lore:"The most famous fighter on the planet stepped off his yacht in Dublin Harbour. Shirtless, tattooed, completely unafraid of a four-foot leprechaun. His left hand has never missed.",
    color:'#ff8800',dark:'#882200',skin:'#d4956a',accent:'#ff4400',
    hp:400,sp:100,superGauge:200,walkSpd:268,jumpV:-648,scale:1.12,
    isMcg:true,
    moves:{
      lp:  {name:'Notorious Jab',       dmg:19,kb:46, stun:16,startup:2,active:3,recover:7, range:96, height:'mid'},
      mp:  {name:'Southpaw Cross',      dmg:32,kb:96, stun:24,startup:5,active:4,recover:12,range:110,height:'mid'},
      hp:  {name:'Left Hand of God',    dmg:56,kb:192,stun:44,startup:9,active:5,recover:20,range:120,height:'mid'},
      lk:  {name:'MMA Low Kick',        dmg:17,kb:44, stun:15,startup:4,active:3,recover:8, range:102,height:'low'},
      mk:  {name:'Body Kick',           dmg:30,kb:100,stun:24,startup:7,active:4,recover:14,range:118,height:'mid'},
      hk:  {name:'Head Kick Haymaker',  dmg:54,kb:202,stun:48,startup:12,active:5,recover:22,range:135,height:'high'},
      sp:  {name:'Gorilla Charge',      dmg:38,kb:136,stun:34,startup:6,active:8, recover:18,range:185,height:'mid',charge:true},
      sp2: {name:'Double Leg Takedown', dmg:45,kb:148,stun:39,startup:4,active:9, recover:16,range:132,height:'low'},
      super:{name:'NOTORIOUS FINISH',   dmg:138,kb:312,stun:95,startup:5,active:28,recover:32,range:208,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 11: The Dullahan ════════════════════════════════════════
  dullahan:{
    name:'THE DULLAHAN', title:"The Headless Horseman — Harbinger of Death",
    lore:"Ireland's most feared supernatural entity. He rides a black horse, carries his own severed head, and calls out your name when you are about to die. He has called Paddy's name.",
    color:'#330000',dark:'#110000',skin:'#442222',accent:'#cc0000',
    hp:430,sp:110,superGauge:220,walkSpd:255,jumpV:-630,scale:1.20,
    moves:{
      lp:  {name:'Skull Toss',       dmg:20,kb:55, stun:18,startup:3,active:3,recover:8, range:100,height:'mid'},
      mp:  {name:'Death Whip',       dmg:32,kb:98, stun:25,startup:6,active:4,recover:13,range:115,height:'mid'},
      hp:  {name:'Headless Strike',  dmg:50,kb:190,stun:43,startup:10,active:5,recover:20,range:128,height:'mid'},
      lk:  {name:'Horse Kick',       dmg:18,kb:50, stun:16,startup:4,active:3,recover:9, range:105,height:'low'},
      mk:  {name:'Dark Charge',      dmg:30,kb:102,stun:24,startup:8,active:5,recover:16,range:162,height:'mid',charge:true},
      hk:  {name:'Death Ride',       dmg:52,kb:198,stun:46,startup:13,active:6,recover:23,range:128,height:'high'},
      sp:  {name:'Skull Fire',       dmg:28,kb:80, stun:30,startup:9, active:11,recover:21,range:999,height:'mid',projectile:true},
      sp2: {name:'Shadow Gallop',    dmg:42,kb:138,stun:36,startup:4, active:8, recover:17,range:175,height:'mid',charge:true},
      super:{name:'DEATH INCARNATE', dmg:130,kb:275,stun:85,startup:7,active:27,recover:35,range:200,height:'mid',isSuper:true},
    }
  },

  // ══ BOSS 12: King Fionn Mór (Final) ═══════════════════════════════
  lepKing:{
    name:"KING FIONN MÓR", title:"The Ancient Leprechaun God — Lord of All Rainbows",
    lore:"The immortal king of all leprechauns. Ten thousand years old. Commands the rainbow itself as a weapon. No one has ever survived fighting him. Until now.",
    color:'#ffd700',dark:'#886600',skin:'#e8b870',accent:'#ffee44',
    hp:500,sp:165,superGauge:340,walkSpd:325,jumpV:-755,scale:1.30,
    moves:{
      lp:  {name:'Gold Jab',               dmg:26,kb:68, stun:23,startup:3,active:3,recover:8, range:108,height:'mid'},
      mp:  {name:'Ancient Scepter',        dmg:40,kb:116,stun:30,startup:5,active:4,recover:12,range:125,height:'mid'},
      hp:  {name:'Crown Obliterator',      dmg:58,kb:205,stun:48,startup:10,active:5,recover:20,range:138,height:'mid'},
      lk:  {name:'Coin Shower',            dmg:19,kb:46, stun:17,startup:3,active:4,recover:8, range:108,height:'low'},
      mk:  {name:'Rainbow Slam',           dmg:34,kb:106,stun:26,startup:6,active:5,recover:14,range:150,height:'mid'},
      hk:  {name:'Pot of Doom',            dmg:64,kb:228,stun:52,startup:12,active:6,recover:22,range:158,height:'mid'},
      sp:  {name:'Golden Beam',            dmg:36,kb:102,stun:36,startup:8,active:14,recover:20,range:999,height:'mid',projectile:true},
      sp2: {name:'Rainbow Warp',           dmg:50,kb:164,stun:42,startup:4,active:9, recover:16,range:999,height:'mid',teleport:true},
      super:{name:'ETERNAL RAINBOW JUDGEMENT',dmg:170,kb:350,stun:115,startup:5,active:30,recover:35,range:235,height:'mid',isSuper:true},
    }
  },
};

// ════════════════════════════════════════════════════════════════════
//  CHARACTER CUSTOMIZATION — Palettes & Costumes for Paddy O'Fists
// ════════════════════════════════════════════════════════════════════
const PALETTES = [
  {name:'CLASSIC',    color:'#1a7010',dark:'#0d5008',skin:'#f5a058',beard:'#cc3300',shoe:'#6b3a1a',belt:'#5a2a00',vest:'#cc9900'},
  {name:'GOLDEN',     color:'#b8860b',dark:'#7a5800',skin:'#f0c090',beard:'#8b5e08',shoe:'#5a3010',belt:'#3a1c00',vest:'#ffd700'},
  {name:'SHADOW',     color:'#1e1e2e',dark:'#0d0d1e',skin:'#888898',beard:'#222234',shoe:'#0d0d12',belt:'#111120',vest:'#2a2a4a'},
  {name:'BLOOD',      color:'#8b0000',dark:'#5a0000',skin:'#e07050',beard:'#cc2200',shoe:'#3a0000',belt:'#220000',vest:'#cc2200'},
  {name:'ROYAL',      color:'#44009a',dark:'#220055',skin:'#e8c0a8',beard:'#aaaacc',shoe:'#180030',belt:'#200045',vest:'#7700cc'},
  {name:'ICE',        color:'#80c0e8',dark:'#4088b0',skin:'#e8f4ff',beard:'#c0d8f0',shoe:'#305060',belt:'#203040',vest:'#a0d8f8'},
  {name:'TOXIC',      color:'#39ff14',dark:'#18880a',skin:'#b8f060',beard:'#00cc44',shoe:'#005518',belt:'#003010',vest:'#88ff22'},
  {name:'OUTLAW',     color:'#8b5a1e',dark:'#5a3410',skin:'#d4906a',beard:'#cc6a1a',shoe:'#3a1e08',belt:'#251000',vest:'#c88040'},
  {name:'NEON',       color:'#ff00cc',dark:'#990077',skin:'#ffd0f0',beard:'#00ffee',shoe:'#220033',belt:'#110022',vest:'#00ffaa'},
  {name:'MIDNIGHT',   color:'#102040',dark:'#081020',skin:'#a8b8d0',beard:'#3050a0',shoe:'#050a18',belt:'#0a1428',vest:'#2244aa'},
  {name:'CELTIC',     color:'#00897b',dark:'#00564e',skin:'#e8c8a0',beard:'#d4a017',shoe:'#2a1a08',belt:'#1a3a30',vest:'#26a69a'},
  {name:'BRONZE',     color:'#7a4a12',dark:'#4a2c08',skin:'#caa078',beard:'#5a3a18',shoe:'#2a1808',belt:'#1a0e04',vest:'#b87333'},
  {name:'GHOST',      color:'#d8e8f0',dark:'#90a8b8',skin:'#f0f8ff',beard:'#c0d0e0',shoe:'#788898',belt:'#607080',vest:'#ffffff'},
  {name:'INFERNO',    color:'#ff4400',dark:'#992200',skin:'#ffb080',beard:'#ffdd00',shoe:'#331100',belt:'#220a00',vest:'#ff8800'},
];

const COSTUMES = [
  {name:'STANDARD', cape:false, crown:false},
  {name:'CAPE',     cape:true,  crown:false},
  {name:'CROWNED',  cape:false, crown:true},
  {name:'KING',     cape:true,  crown:true},
];

// ════════════════════════════════════════════════════════════════════
//  12 STAGES — each bigger and harder
// ════════════════════════════════════════════════════════════════════
const STAGES = [
  {id:'field',   name:'THE CURSED SHAMROCK FIELD',   sub:'Wicklow, Ireland — St. Patrick\'s Eve',        enemy:'badClover',   difficulty:1,  groundColor:'#0d2a08',groundTile:'#0a1e06',floorAccent:'#00cc44'},
  {id:'forest',  name:'THE DARK LEPRECHAUN\'S LAIR', sub:'The Black Forest — Midnight',                  enemy:'darkLep',     difficulty:2,  groundColor:'#111111',groundTile:'#1a1a1a',floorAccent:'#444444'},
  {id:'cliffs',  name:'THE SCREAMING CLIFFS',        sub:'Moher, Ireland — The Banshee\'s Domain',       enemy:'banshee',     difficulty:3,  groundColor:'#223344',groundTile:'#1a2830',floorAccent:'#4488cc'},
  {id:'bog',     name:'THE HAUNTED BOG',             sub:'The Midlands, Ireland — Midnight',             enemy:'pooka',       difficulty:4,  groundColor:'#1a1a08',groundTile:'#141408',floorAccent:'#445522'},
  {id:'castle',  name:'THE BLOOD-SOAKED KEEP',       sub:'Kilkenny Castle Ruins — Dusk',                 enemy:'redcap',      difficulty:5,  groundColor:'#2a0808',groundTile:'#200606',floorAccent:'#aa2200'},
  {id:'ulster',  name:'THE PLAIN OF ULSTER',         sub:'Ancient Ireland — The Warrior\'s Ground',      enemy:'cuChulainn',  difficulty:6,  groundColor:'#3d2208',groundTile:'#2e1a06',floorAccent:'#cc6600'},
  {id:'river',   name:'THE SHANNON RIVER BRIDGE',    sub:'River Shannon — Haunted Midnight',             enemy:'riverWitch',  difficulty:7,  groundColor:'#0a1e28',groundTile:'#081820',floorAccent:'#0066aa'},
  {id:'causeway',name:'THE GIANT\'S CAUSEWAY',       sub:'County Antrim — Giant\'s Domain',              enemy:'fionnMacCool',difficulty:8,  groundColor:'#2a1808',groundTile:'#201206',floorAccent:'#886633'},
  {id:'palace',  name:'THE GOLD PALACE',             sub:'Leprechaun Kingdom — Deep Underground',        enemy:'lepQueen',    difficulty:9,  groundColor:'#2a1a00',groundTile:'#1e1400',floorAccent:'#cc8800'},
  {id:'dublin',  name:'DUBLIN OCTAGON',              sub:'3Arena, Dublin — The Notorious Fight Night',   enemy:'mcgregor',    difficulty:10, groundColor:'#1a1008',groundTile:'#252015',floorAccent:'#ff8800'},
  {id:'nightmare',name:'THE NIGHTMARE ROAD',         sub:'The Road to Rainbow\'s End — The Ride of Death',enemy:'dullahan',   difficulty:11, groundColor:'#110000',groundTile:'#0e0000',floorAccent:'#cc0000'},
  {id:'rainbow', name:'RAINBOW\'S END — FINAL CLASH',sub:'Above All of Ireland — Dawn of Reckoning',    enemy:'lepKing',     difficulty:12, groundColor:'#e8d090',groundTile:'#d4b870',floorAccent:'#ffd700'},
];

// ════════════════════════════════════════════════════════════════════
//  GAME STATE
// ════════════════════════════════════════════════════════════════════
let G = {
  state:'title', stageIdx:0, roundIdx:0,
  p1Wins:0, p2Wins:0, score:0, hiCombo:0,
  timer:99, timerAcc:0, paused:false,
  palette:0, costume:0, bossEntered2:false,
};

// ════════════════════════════════════════════════════════════════════
//  SETTINGS — Difficulty / Graphics Quality / Aura (persisted)
// ════════════════════════════════════════════════════════════════════
const DIFFICULTIES = [
  {name:'EASY',      icon:'🌱', react:1.55, aggro:0.60, block:0.55, dmgOut:0.70, dmgIn:1.25, combo:0.20, smart:0.20, desc:'Relaxed brawl'},
  {name:'NORMAL',    icon:'⚔️', react:1.00, aggro:1.00, block:1.00, dmgOut:1.00, dmgIn:1.00, combo:0.50, smart:0.55, desc:'The classic fight'},
  {name:'HARD',      icon:'🔥', react:0.68, aggro:1.35, block:1.50, dmgOut:1.18, dmgIn:0.92, combo:0.78, smart:0.82, desc:'Punishing AI'},
  {name:'NIGHTMARE', icon:'💀', react:0.45, aggro:1.75, block:1.95, dmgOut:1.35, dmgIn:0.85, combo:0.94, smart:1.00, desc:'Reads your soul'},
];
const QUALITIES = [
  {name:'LOW',    icon:'🔋', bgSkip:3, partMul:0.45, glow:false, postFX:false, dprCap:1.0,  desc:'Battery saver'},
  {name:'MEDIUM', icon:'⚡', bgSkip:2, partMul:0.75, glow:true,  postFX:false, dprCap:1.25, desc:'Balanced'},
  {name:'HIGH',   icon:'💎', bgSkip:1, partMul:1.00, glow:true,  postFX:true,  dprCap:1.5,  desc:'Cinematic'},
];
const AURAS = [
  {name:'NONE',    c:null},      {name:'EMERALD', c:'#00ff66'},
  {name:'GOLD',    c:'#ffd700'}, {name:'AZURE',   c:'#33aaff'},
  {name:'CRIMSON', c:'#ff3322'}, {name:'VIOLET',  c:'#bb44ff'},
  {name:'RAINBOW', c:'rainbow'},
];
// NaN-safe index loader — corrupt/stale localStorage can no longer crash the game
function loadIdx(key, len, def=0){
  const v = parseInt(localStorage.getItem(key) ?? def, 10);
  return (Number.isFinite(v) && v >= 0 && v < len) ? v : def;
}
const SET = {
  diff:    loadIdx('rbf_diff',    DIFFICULTIES.length, 1),
  quality: loadIdx('rbf_quality', QUALITIES.length,    2),
  aura:    loadIdx('rbf_aura',    AURAS.length,        0),
  cb:      localStorage.getItem('rbf_cb')==='1',
};
function saveSettings(){
  try{
    localStorage.setItem('rbf_diff', SET.diff);
    localStorage.setItem('rbf_quality', SET.quality);
    localStorage.setItem('rbf_aura', SET.aura);
    localStorage.setItem('rbf_pal', G.palette);
    localStorage.setItem('rbf_cos', G.costume);
    localStorage.setItem('rbf_cb', SET.cb?'1':'0');
  }catch(e){}
}
const DIFF = () => DIFFICULTIES[SET.diff];
const QUAL = () => QUALITIES[SET.quality];

// ── Game modes: story (default) / versus (2P local) / training ──
G.mode='story';
let trainOpts={dummy:0, hitboxes:false}; // dummy: 0=Stand 1=Block All 2=CPU
const DUMMY_MODES=['STAND','BLOCK ALL','CPU'];
let crowdHype=0; // stage crowds react to supers & KOs

// ── Unlockable roster: beat a boss → playable in Versus & Training ──
let UNLOCKED;
try{ UNLOCKED=new Set(JSON.parse(localStorage.getItem('rbf_unlocked')||'["paddy"]')); }
catch(e){ UNLOCKED=new Set(['paddy']); }
function unlockFighter(id){
  if(UNLOCKED.has(id)) return false;
  UNLOCKED.add(id);
  try{localStorage.setItem('rbf_unlocked',JSON.stringify([...UNLOCKED]));}catch(_){}
  return true;
}

// ── Continue system: story progress survives page refresh ──
function saveContinue(){
  try{localStorage.setItem('rbf_continue',JSON.stringify({
    stage:G.stageIdx+1, score:G.score, hiCombo:G.hiCombo,
    elapsed:performance.now()-AH.sessionStart, logged:AH.scoreLog.reduce((a,e)=>a+e.pts,0),
  }));}catch(_){}
}
function getContinue(){
  try{const c=JSON.parse(localStorage.getItem('rbf_continue')||'null');
    if(c&&c.stage>0&&c.stage<STAGES.length) return c;}catch(_){}
  return null;
}
function clearContinue(){try{localStorage.removeItem('rbf_continue');}catch(_){}}
G.palette = loadIdx('rbf_pal', PALETTES.length, 0);
G.costume = loadIdx('rbf_cos', COSTUMES.length, 0);

// ── Cinematic state: hit-stop, slow-mo, dynamic camera ──
let hitStop = 0, timeScale = 1, slowMoT = 0, _koTimer = -1;
let koFlash = 0;            // white impact frame on KO / brutal finish
G.finishHim = false;        // MK-style finisher window active
let cam = { zoom:1, tz:1, mx:0 };
function addHitStop(t){ hitStop = Math.max(hitStop, t); }

function makeFighter(rosterId, isPlayer, stageIdx) {
  const R = ROSTER[rosterId];
  const diff = STAGES[stageIdx].difficulty;
  const hpScale = isPlayer ? 1 : (0.85 + diff * 0.14);
  const sc = R.scale || 1;
  return {
    id:rosterId, roster:R, isPlayer,
    x: isPlayer ? W*0.25 : W*0.75,
    y: FLOOR_Y(),
    vx:0, vy:0,
    facing: isPlayer ? 1 : -1,
    hp:   Math.round(R.hp*(isPlayer?1:hpScale)),
    maxHp:Math.round(R.hp*(isPlayer?1:hpScale)),
    sp:0, maxSp:R.sp,
    superMeter:0, maxSuper:R.superGauge,
    stun:0, maxStun:80+diff*16,
    stunned:false, stunTimer:0,
    onGround:true,
    state:'idle', stateTimer:0,
    attackBox:null, currentMove:null,
    invincible:0, blockStun:0, hitstun:0,
    combo:0, juggle:0,
    aiTimer:0.5, aiPatience:0,
    hurtFlash:0, blockFlash:0, superFlash:0,
    hpGhost:Math.round(R.hp*(isPlayer?1:hpScale)), hpGhostTimer:0,
    projectiles:[],
    walkSpd:Math.round(R.walkSpd*(isPlayer?1:Math.min(1+diff*0.08,1.45))),
    bodyScale:sc*(isPlayer?1:Math.min(1+diff*0.07,1.40)),
    animT:0,
    lastDirTime:{left:0, right:0},
    // ── Rage Mode ──
    raging:false, rageFlash:0,
    // ── Parry System ──
    parryTimer:0, parryCooldown:0, lastBlockState:false,
    // ── Combat v2: input buffer, chain cancels, throws, combo scaling ──
    buf:null, moveLanded:false, blockHeld:false,
    _comboTaken:0, _grabT:0, _comboNext:0,
    isHuman2:false,
  };
}

let P1=null, P2=null;
let floaters=[], hitFX=[], particles=[];
let bgAnim=0, lastTS=0, shakeAmt=0;

// ════════════════════════════════════════════════════════════════════
//  INPUT
// ════════════════════════════════════════════════════════════════════
const KEYS={}, PRESSED={}, RELEASED={};

// ── Remappable P1 controls (persisted) ──
const DEFAULT_KEYS={
  left:'ArrowLeft', right:'ArrowRight', up:'ArrowUp', down:'ArrowDown',
  lp:'KeyZ', mp:'KeyX', hp:'KeyC', lk:'KeyA', mk:'KeyS', hk:'KeyD',
  sp:'KeyQ', sp2:'KeyW', superA:'KeyE', block:'KeyR', grab:'KeyF', taunt:'KeyT',
};
let KEYMAP={...DEFAULT_KEYS};
try{ KEYMAP={...DEFAULT_KEYS, ...JSON.parse(localStorage.getItem('rbf_keys')||'{}')}; }catch(e){}
const KEY_LABELS={left:'◀ Left',right:'▶ Right',up:'▲ Jump',down:'▼ Crouch',lp:'Light Punch',mp:'Med Punch',hp:'Heavy Punch',lk:'Light Kick',mk:'Med Kick',hk:'Heavy Kick',sp:'Special 1',sp2:'Special 2',superA:'Super',block:'Block/Parry',grab:'Grab',taunt:'Taunt'};
let _rebind=null;
function prettyKey(code){return (code||'').replace('Key','').replace('Arrow','').replace('Digit','');}

// ── Fixed P2 keyboard cluster for local Versus ──
const P2KEYS={
  left:'KeyJ', right:'KeyL', up:'KeyI', down:'KeyK',
  lp:'KeyB', mp:'KeyN', hp:'KeyM',
  lk:'KeyT', mk:'KeyY', hk:'KeyU',
  sp:'KeyG', sp2:'KeyH', superA:'KeyV', block:'KeyO', grab:'Comma',
};

document.addEventListener('keydown',e=>{
  // Key-remap capture mode
  if(_rebind){
    if(e.code!=='Escape'){
      KEYMAP[_rebind]=e.code;
      try{localStorage.setItem('rbf_keys',JSON.stringify(KEYMAP));}catch(_){}
    }
    _rebind=null;
    if(G.state==='customize') _renderCustOverlay();
    e.preventDefault(); return;
  }
  if(!KEYS[e.code]) PRESSED[e.code]=true;
  KEYS[e.code]=true;
  if(e.code==='Escape') handleEscape();
  if(e.code==='KeyM'&&G.mode!=='versus')   toggleMute();
  if(e.code==='KeyP')   togglePause();
  if(e.code==='KeyT'&&G.mode==='training'&&G.state==='fight') trainingReset();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup',e=>{ KEYS[e.code]=false; RELEASED[e.code]=true; });
function clearFrameInputs(){for(const k in PRESSED)delete PRESSED[k];for(const k in RELEASED)delete RELEASED[k];}
function handleEscape(){if(G.state==='fight'){G.paused?resumeGame():pauseGame();}}

// ════════════════════════════════════════════════════════════════════
//  GAMEPAD SUPPORT — pad 0 → P1, pad 1 → P2
//  Square/Tri/R1 = punches • Cross/Circle/R2 = kicks
//  L1/L2 = specials • Hold L2... no: L1=SP1 R3=SP2 • L2 hold=Block
//  Select=Super • L3=Grab • Start=Pause • D-pad/stick = move
// ════════════════════════════════════════════════════════════════════
const _padPrev=[{},{}], _padPausePrev=[false,false];
function padInput(idx){
  let gp=null;
  try{ gp=(navigator.getGamepads&&navigator.getGamepads()[idx])||null; }catch(e){}
  if(!gp||!gp.connected) return null;
  const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);
  const prev=_padPrev[idx]||{};
  const edge=(name,now)=>{const was=prev[name];prev[name]=now;return now&&!was;};
  const ax=gp.axes[0]||0, ay=gp.axes[1]||0;
  const out={
    left:  b(14)||ax<-0.4,
    right: b(15)||ax>0.4,
    up:    b(12)||ay<-0.55,
    down:  b(13)||ay>0.55,
    lp:edge('lp',b(2)),  mp:edge('mp',b(3)),  hp:edge('hp',b(5)),
    lk:edge('lk',b(0)),  mk:edge('mk',b(1)),  hk:edge('hk',b(7)),
    sp:edge('sp',b(4)),  sp2:edge('sp2',b(11)),
    superA:edge('superA',b(8)),
    grab:edge('grab',b(10)),
    block:b(6),
    pause:b(9),
    dashL:false, dashR:false,
  };
  _padPrev[idx]=prev;
  // Pause edge handled globally
  if(out.pause&&!_padPausePrev[idx]&&G.state==='fight') togglePause();
  _padPausePrev[idx]=out.pause;
  return out;
}
function mergeInput(a,b){
  if(!b) return a;
  const out={...a};
  for(const k in b) out[k]=out[k]||b[k];
  return out;
}
function getP1Input(){
  const K=KEYMAP;
  const kb={
    left:KEYS[K.left],right:KEYS[K.right],
    up:KEYS[K.up],down:KEYS[K.down],
    lp:PRESSED[K.lp],mp:PRESSED[K.mp],hp:PRESSED[K.hp],
    lk:PRESSED[K.lk],mk:PRESSED[K.mk],hk:PRESSED[K.hk],
    sp:PRESSED[K.sp],sp2:PRESSED[K.sp2],superA:PRESSED[K.superA],
    block:KEYS[K.block],
    grab:PRESSED[K.grab]||(PRESSED[K.lp]&&PRESSED[K.lk]), // LP+LK = throw, classic
    taunt:PRESSED[K.taunt],
    leftEdge:PRESSED[K.left],rightEdge:PRESSED[K.right],
    dashL:false,dashR:false,
  };
  return mergeInput(kb,padInput(0));
}
function getP2Input(){
  const K=P2KEYS;
  const kb={
    left:KEYS[K.left],right:KEYS[K.right],
    up:KEYS[K.up],down:KEYS[K.down],
    lp:PRESSED[K.lp],mp:PRESSED[K.mp],hp:PRESSED[K.hp],
    lk:PRESSED[K.lk],mk:PRESSED[K.mk],hk:PRESSED[K.hk],
    sp:PRESSED[K.sp],sp2:PRESSED[K.sp2],superA:PRESSED[K.superA],
    block:KEYS[K.block],
    grab:PRESSED[K.grab]||(PRESSED[K.lp]&&PRESSED[K.lk]),
    leftEdge:PRESSED[K.left],rightEdge:PRESSED[K.right],
    dashL:false,dashR:false,
  };
  return mergeInput(kb,padInput(1));
}

// ════════════════════════════════════════════════════════════════════
//  MUSIC ENGINE — Atmospheric, stage-matched, never annoying
// ════════════════════════════════════════════════════════════════════
let AC=null, musicNodes=[], musicOn=true, curTrack=null;
function getAC(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();return AC;}
function getMasterGain(){
  if(!AC)return null;
  if(!AC._master){
    AC._master=AC.createGain();
    AC._master.gain.value=0.42; // slightly quieter overall
    AC._master.connect(AC.destination);
  }
  return AC._master;
}

// Note frequencies
const N={
  B2:123.47,C3:130.81,D3:146.83,Eb3:155.56,E3:164.81,F3:174.61,Gb3:185.00,G3:196,Ab3:207.65,A3:220,Bb3:233.08,B3:246.94,
  C4:261.63,Db4:277.18,D4:293.66,Eb4:311.13,E4:329.63,F4:349.23,Gb4:369.99,G4:392,Ab4:415.30,A4:440,Bb4:466.16,B4:493.88,
  C5:523.25,D5:587.33,Eb5:622.25,E5:659.25,F5:698.46,G5:783.99,A5:880,
};

function makeOsc(type,freq,gain,startT,dur,ac,dest){
  const o=ac.createOscillator(),g=ac.createGain();
  o.type=type; o.frequency.value=freq;
  o.connect(g); g.connect(dest);
  g.gain.setValueAtTime(0,startT);
  g.gain.linearRampToValueAtTime(gain,startT+0.02);
  g.gain.setValueAtTime(gain,startT+dur*0.65);
  g.gain.linearRampToValueAtTime(0,startT+dur);
  o.start(startT); o.stop(startT+dur+0.02);
  musicNodes.push(o);
}

function makeNoise(gain,startT,dur,ac,dest,freq=2200){
  const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const src=ac.createBufferSource();
  const flt=ac.createBiquadFilter(); flt.type='bandpass'; flt.frequency.value=freq; flt.Q.value=0.9;
  const g=ac.createGain();
  src.buffer=buf; src.connect(flt); flt.connect(g); g.connect(dest);
  g.gain.setValueAtTime(gain,startT);
  g.gain.exponentialRampToValueAtTime(0.001,startT+dur);
  src.start(startT); src.stop(startT+dur+0.01);
  musicNodes.push(src);
}

// ── MUSIC TRACKS — each stage has its own atmosphere ─────────────
// BPM guide: title=90 (mellow), field=105 (Irish folk), forest=95 (dark),
//            cliffs=100 (haunting), bog=88 (slow horror), castle=110 (battle),
//            ulster=120 (heroic), river=96 (mystical), causeway=108 (epic),
//            palace=102 (regal), dublin=130 (intense MMA), nightmare=95 (terror),
//            rainbow=118 (triumphant), victory=82 (celebration)

const TRACKS={
  title:{
    bpm:90,
    melody:[
      [N.G4,.5,.28],[N.A4,.25,.28],[N.B4,.25,.32],[N.D5,.75,.38],[N.B4,.25,.28],
      [N.A4,.5,.28],[N.G4,.5,.28],[N.E4,.25,.26],[N.D4,1,.28],
      [N.G4,.25,.26],[N.A4,.25,.28],[N.B4,.5,.32],[N.A4,.25,.28],[N.G4,.25,.26],
      [N.A4,.5,.28],[N.D4,1.5,.28],
    ],
    bass:[[N.G3,.5,.12],[N.G3,.5,.1],[N.D3,.5,.12],[N.D3,.5,.1],[N.E3,.5,.12],[N.E3,.5,.1],[N.A3,.5,.12],[N.A3,.5,.1]],
    chord:[[N.B4,.75,.05],[N.D5,.75,.05],[N.G5,.75,.05],[N.D5,.75,.05],[N.A4,.75,.05],[N.C5,.75,.05],[N.E5,.75,.05],[N.C5,.75,.05]],
  },
  field:{// Irish folk — bright, energetic but not too fast
    bpm:105,
    melody:[
      [N.D4,.125,.4],[N.E4,.125,.36],[N.F4,.25,.4],[N.G4,.125,.38],[N.A4,.125,.36],[N.G4,.25,.4],
      [N.F4,.125,.38],[N.E4,.125,.34],[N.D4,.5,.4],[N.E4,.25,.36],[N.D4,.25,.34],
      [N.A3,.125,.36],[N.B3,.125,.38],[N.C4,.25,.4],[N.D4,.25,.38],[N.E4,.25,.4],[N.F4,.5,.42],
      [N.E4,.125,.4],[N.D4,.125,.36],[N.C4,.25,.38],[N.D4,.5,.4],[N.A3,.75,.36],
    ],
    bass:[[N.D3,.25,.16],[N.D3,.25,.14],[N.A3,.25,.16],[N.A3,.25,.14],[N.G3,.25,.16],[N.G3,.25,.14],[N.D3,.5,.16]],
    chord:[[N.F4,.5,.06],[N.A4,.5,.06],[N.D4,.5,.06],[N.A4,.5,.06]],
    perc:[1,0,0,0.3, 0,0,1,0, 0,0.3,0,0, 1,0,0,0.5],
  },
  forest:{// Dark ambient — slow, ominous, mysterious
    bpm:82,
    melody:[
      [N.D4,.25,.3],[N.Eb4,.25,.28],[N.D4,.5,.3],[N.C4,.25,.28],[N.Bb3,.75,.3],
      [N.A3,.25,.28],[N.Bb3,.25,.3],[N.C4,.5,.28],[N.D4,.25,.3],[N.Eb4,.25,.28],[N.D4,.75,.32],
      [N.F4,.25,.3],[N.Eb4,.25,.28],[N.D4,.5,.3],[N.C4,.25,.28],[N.Bb3,.5,.3],[N.A3,.75,.28],
    ],
    bass:[[N.D3,.5,.14],[N.D3,.5,.12],[N.A3,.5,.14],[N.G3,.5,.12]],
    chord:[[N.F4,1,.05],[N.Eb4,1,.05],[N.D4,1,.05],[N.C4,1,.05]],
    perc:[1,0,0,0, 0,0.2,0,0, 1,0,0,0, 0,0.2,0,0],
  },
  cliffs:{// Haunting, wind-swept, minor key
    bpm:88,
    melody:[
      [N.A3,.5,.28],[N.C4,.25,.3],[N.D4,.25,.28],[N.E4,.75,.32],[N.D4,.25,.3],
      [N.C4,.5,.28],[N.A3,.25,.26],[N.G3,.25,.28],[N.A3,.5,.3],[N.E4,.25,.28],[N.D4,.75,.3],
      [N.F4,.25,.3],[N.E4,.25,.28],[N.D4,.5,.3],[N.C4,.25,.28],[N.A3,.5,.3],[N.G3,.75,.28],
    ],
    bass:[[N.A3,.5,.12],[N.A3,.5,.1],[N.E3,.5,.12],[N.D3,.5,.1]],
    chord:[[N.C4,.75,.06],[N.E4,.75,.06],[N.A4,.75,.06],[N.E4,.75,.06]],
    perc:[1,0,0,0, 0,0,0.5,0, 0,0,0,0, 1,0,0,0],
  },
  bog:{// Slow, heavy, horror-adjacent
    bpm:76,
    melody:[
      [N.D4,.25,.32],[N.Eb4,.5,.3],[N.D4,.25,.28],[N.C4,.75,.32],[N.Bb3,.25,.3],
      [N.A3,.5,.28],[N.G3,.25,.26],[N.A3,.25,.28],[N.Bb3,.5,.3],[N.C4,.25,.28],[N.D4,.75,.32],
      [N.Eb4,.25,.3],[N.D4,.5,.28],[N.C4,.25,.3],[N.Bb3,.5,.28],[N.A3,1,.3],
    ],
    bass:[[N.D3,.5,.16],[N.D3,.5,.14],[N.G3,.5,.16],[N.F3,.5,.14]],
    chord:[[N.F4,.75,.06],[N.Eb4,.75,.06],[N.D4,.75,.06],[N.C4,.75,.06]],
    perc:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0.3,0],
  },
  castle:{// Battle march — strong, punchy
    bpm:115,
    melody:[
      [N.D4,.125,.44],[N.D4,.0625,.38],[N.D4,.0625,.42],[N.D4,.125,.44],[N.E4,.375,.4],
      [N.G4,.125,.44],[N.F4,.125,.4],[N.E4,.125,.44],[N.D4,.375,.44],
      [N.A3,.125,.4],[N.A3,.125,.36],[N.B3,.25,.4],[N.C4,.25,.44],[N.D4,.5,.44],
      [N.E4,.125,.4],[N.F4,.125,.44],[N.G4,.125,.44],[N.A4,.625,.44],
    ],
    bass:[[N.D3,.25,.2],[N.D3,.25,.18],[N.G3,.25,.2],[N.E3,.25,.18]],
    chord:[[N.F4,.25,.08],[N.A4,.25,.08],[N.D4,.25,.08],[N.F4,.25,.08]],
    perc:[1,0,0.5,0.25, 1,0.25,0.5,0, 1,0,0.75,0.25, 1,0.25,0.5,0.25],
  },
  ulster:{// Heroic, ancient, war drums
    bpm:118,
    melody:[
      [N.G4,.25,.4],[N.A4,.25,.38],[N.Bb4,.5,.42],[N.A4,.25,.4],[N.G4,.25,.38],[N.F4,.5,.4],
      [N.G4,.25,.42],[N.Bb4,.25,.4],[N.D5,.5,.44],[N.C5,.25,.4],[N.Bb4,.25,.38],[N.A4,.5,.4],
      [N.G4,.25,.38],[N.F4,.25,.36],[N.Eb4,.5,.38],[N.D4,.25,.4],[N.C4,.25,.38],[N.D4,1,.4],
    ],
    bass:[[N.G3,.25,.2],[N.G3,.25,.18],[N.D3,.25,.2],[N.E3,.25,.18]],
    chord:[[N.Bb4,.5,.07],[N.D5,.5,.07],[N.G5,.5,.07],[N.D5,.5,.07]],
    perc:[1,0,0.5,0, 1,0.5,0.5,0, 1,0,0.75,0, 1,0.25,0.5,0.25],
  },
  river:{// Mystical, water-flowing, pentatonic
    bpm:92,
    melody:[
      [N.E4,.25,.3],[N.G4,.25,.3],[N.A4,.5,.32],[N.G4,.25,.3],[N.E4,.25,.28],[N.D4,.5,.3],
      [N.E4,.25,.32],[N.A4,.25,.3],[N.B4,.5,.34],[N.A4,.25,.3],[N.G4,.25,.3],[N.E4,.75,.32],
      [N.D4,.25,.3],[N.E4,.25,.28],[N.G4,.5,.3],[N.A4,.25,.32],[N.G4,.25,.3],[N.E4,1,.3],
    ],
    bass:[[N.A3,.5,.12],[N.A3,.5,.1],[N.E3,.5,.12],[N.G3,.5,.1]],
    chord:[[N.C5,.75,.05],[N.E5,.75,.05],[N.A5,.75,.05],[N.E5,.75,.05]],
    perc:[1,0,0,0.2, 0,0,0.5,0, 0,0.2,0,0, 1,0,0,0.2],
  },
  causeway:{// Epic, stone, ancient power
    bpm:105,
    melody:[
      [N.C4,.25,.38],[N.D4,.25,.36],[N.E4,.5,.4],[N.G4,.25,.38],[N.A4,.25,.36],[N.G4,.5,.4],
      [N.E4,.25,.38],[N.D4,.25,.36],[N.C4,.5,.4],[N.E4,.25,.38],[N.G4,.25,.36],[N.A4,.75,.42],
      [N.Bb4,.25,.4],[N.A4,.25,.38],[N.G4,.5,.4],[N.F4,.25,.38],[N.E4,.25,.36],[N.D4,.5,.38],[N.C4,.75,.4],
    ],
    bass:[[N.C3,.5,.18],[N.G3,.5,.16],[N.A3,.5,.18],[N.E3,.5,.16]],
    chord:[[N.E4,.5,.07],[N.G4,.5,.07],[N.C5,.5,.07],[N.G4,.5,.07]],
    perc:[1,0,0.5,0.25, 1,0.25,0.5,0, 1,0,0.5,0.25, 1,0.5,0.5,0.25],
  },
  palace:{// Regal, gold-dripping, tense
    bpm:100,
    melody:[
      [N.D4,.25,.36],[N.F4,.25,.34],[N.A4,.5,.38],[N.G4,.25,.36],[N.F4,.25,.34],[N.E4,.5,.36],
      [N.D4,.25,.38],[N.E4,.25,.36],[N.F4,.5,.38],[N.A4,.25,.36],[N.G4,.25,.34],[N.F4,.75,.38],
      [N.Eb4,.25,.36],[N.D4,.5,.38],[N.C4,.25,.36],[N.Bb3,.25,.34],[N.C4,.5,.36],[N.D4,.75,.38],
    ],
    bass:[[N.D3,.5,.16],[N.A3,.5,.14],[N.F3,.5,.16],[N.C3,.5,.14]],
    chord:[[N.F4,.5,.07],[N.A4,.5,.07],[N.D5,.5,.07],[N.A4,.5,.07]],
    perc:[1,0,0.5,0, 1,0.25,0.5,0, 1,0,0.5,0.25, 1,0.25,0.5,0],
  },
  dublin:{// McGregor's music — intense, modern, 130bpm but STILL musical not annoying
    bpm:130,
    melody:[
      [N.D4,.0625,.65],[N.D4,.0625,.65],[N.D4,.125,.7],[N.E4,.0625,.6],[N.F4,.0625,.62],[N.D4,.25,.68],
      [N.D4,.0625,.65],[N.F4,.0625,.62],[N.G4,.125,.68],[N.A4,.25,.72],[N.G4,.25,.65],
      [N.F4,.0625,.62],[N.E4,.0625,.6],[N.D4,.125,.65],[N.E4,.125,.62],[N.F4,.125,.65],[N.G4,.5,.7],
      [N.A4,.0625,.68],[N.A4,.0625,.65],[N.Bb4,.125,.7],[N.A4,.125,.65],[N.G4,.125,.62],[N.F4,.375,.68],
    ],
    bass:[[N.D3,.125,.28],[N.D3,.125,.24],[N.D3,.125,.28],[N.A3,.125,.24],[N.F3,.125,.26],[N.F3,.125,.22],[N.C4,.125,.26],[N.E3,.125,.22]],
    chord:[[N.F4,.25,.1],[N.A4,.25,.1],[N.D5,.25,.1],[N.A4,.25,.1]],
    perc:[1,0.4,0.2,0.4, 1,0.4,0.6,0.2, 1,0.4,0.2,0.6, 1,0.2,0.6,0.4],
    distGuitar:true,
  },
  nightmare:{// Horror ride, slow and terrifying
    bpm:85,
    melody:[
      [N.D4,.25,.34],[N.Eb4,.5,.32],[N.D4,.25,.3],[N.C4,.25,.32],[N.Bb3,.75,.34],
      [N.A3,.25,.32],[N.G3,.5,.3],[N.A3,.25,.32],[N.Bb3,.25,.34],[N.C4,.5,.32],[N.D4,.75,.34],
      [N.Eb4,.25,.32],[N.F4,.5,.34],[N.Eb4,.25,.32],[N.D4,.5,.3],[N.C4,.25,.32],[N.Bb3,1,.34],
    ],
    bass:[[N.D3,.5,.18],[N.D3,.5,.16],[N.Bb3,.5,.18],[N.A3,.5,.16]],
    chord:[[N.F4,1,.06],[N.Eb4,1,.06],[N.D4,1,.06],[N.C4,1,.06]],
    perc:[1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0.4,0],
    distGuitar:true,
  },
  rainbow:{// Final boss — triumphant and epic
    bpm:118,
    melody:[
      [N.D4,.0625,.75],[N.D4,.0625,.72],[N.D4,.125,.78],[N.D4,.0625,.7],[N.E4,.0625,.72],[N.F4,.125,.75],[N.E4,.25,.75],
      [N.D4,.0625,.75],[N.D4,.0625,.7],[N.E4,.125,.75],[N.G4,.25,.78],[N.A4,.5,.82],
      [N.G4,.0625,.75],[N.A4,.0625,.75],[N.B4,.125,.78],[N.A4,.125,.72],[N.G4,.125,.7],[N.F4,.125,.72],[N.E4,.25,.75],
      [N.D4,.125,.75],[N.E4,.125,.75],[N.F4,.25,.78],[N.E4,.125,.72],[N.D4,.375,.75],
    ],
    bass:[[N.D3,.125,.26],[N.D3,.125,.22],[N.D3,.125,.26],[N.A3,.125,.22],[N.C3,.125,.24],[N.C3,.125,.2],[N.G3,.125,.24],[N.E3,.125,.2]],
    chord:[[N.F4,.25,.09],[N.A4,.25,.09],[N.D5,.25,.09],[N.F4,.25,.09]],
    perc:[1,0.4,0.4,0.4, 1,0.4,0.6,0.4, 1,0.4,0.4,0.6, 1,0.4,0.6,0.4],
    distGuitar:true,
  },
  victory:{
    bpm:82,
    melody:[
      [N.D4,.25,.38],[N.F4,.25,.38],[N.A4,.25,.42],[N.D5,.5,.52],[N.C5,.25,.38],[N.A4,.25,.34],
      [N.B4,.5,.42],[N.G4,.25,.34],[N.A4,.75,.42],
      [N.D5,.25,.5],[N.C5,.25,.42],[N.B4,.25,.34],[N.A4,.5,.42],[N.G4,.25,.34],[N.F4,.75,.34],
    ],
    bass:[[N.D3,.5,.14],[N.A3,.5,.12],[N.G3,.5,.14],[N.A3,.5,.12]],
    chord:[[N.F4,.5,.06],[N.A4,.5,.06],[N.D5,.5,.06],[N.A4,.5,.06]],
  },
};

function stopMusic(){
  for(const n of musicNodes){try{n.stop();}catch(e){}}
  musicNodes=[]; curTrack=null;
}

function playTrack(name){
  if(!musicOn) return;
  if(curTrack===name) return;
  stopMusic(); curTrack=name;
  const def=TRACKS[name]; if(!def) return;
  const ac=getAC(), master=getMasterGain(), beat=60/def.bpm;

  function schedPattern(st){
    let melDur=0;
    // Melody — sawtooth through lowpass for warmth
    if(def.melody){
      const flt=ac.createBiquadFilter(); flt.type='lowpass'; flt.frequency.value=1600; flt.Q.value=0.7;
      const rev=ac.createDelay(); rev.delayTime.value=0.12;
      const revG=ac.createGain(); revG.gain.value=0.22;
      flt.connect(master); flt.connect(rev); rev.connect(revG); revG.connect(master);
      let t=st;
      for(const [freq,dur,vol] of def.melody){
        const d=dur*beat;
        makeOsc('square',freq,vol*0.11,t,d,ac,flt);
        if(name!=='title'&&name!=='victory') makeOsc('sine',freq/2,vol*0.04,t,d,ac,master);
        t+=d; melDur=t-st;
      }
    }
    // Bass
    if(def.bass){
      const bLen=def.bass.reduce((s,[,d])=>s+d,0)*beat;
      const loops=Math.ceil((melDur||4)/bLen);
      for(let lp=0;lp<loops;lp++){
        let t=st+lp*bLen;
        for(const [freq,dur,vol] of def.bass){
          const d=dur*beat;
          makeOsc('triangle',freq,vol,t,d,ac,master);
          makeOsc('sine',freq*0.5,vol*0.45,t,d,ac,master);
          t+=d;
        }
      }
    }
    // Chord pads — gentle sine
    if(def.chord){
      const cLen=def.chord.reduce((s,[,d])=>s+d,0)*beat;
      const loops=Math.ceil((melDur||4)/cLen);
      const cFlt=ac.createBiquadFilter(); cFlt.type='lowpass'; cFlt.frequency.value=700; cFlt.connect(master);
      for(let lp=0;lp<loops;lp++){
        let t=st+lp*cLen;
        for(const [freq,dur,vol] of def.chord){
          const d=dur*beat;
          makeOsc('sine',freq,vol,t,d,ac,cFlt);
          makeOsc('sine',freq*1.498,vol*0.45,t,d,ac,cFlt);
          makeOsc('sine',freq*2,vol*0.2,t,d,ac,cFlt);
          t+=d;
        }
      }
    }
    // Percussion
    if(def.perc){
      const pBeat=beat/4;
      for(let i=0;i<def.perc.length;i++){
        const v=def.perc[i]; if(!v) continue;
        const t=st+i*pBeat;
        if(i%4===0){
          const o=ac.createOscillator(),g=ac.createGain();
          o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(38,t+0.14);
          o.connect(g); g.connect(master);
          g.gain.setValueAtTime(v*0.3,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2);
          o.start(t); o.stop(t+0.22); musicNodes.push(o);
        } else if(i%4===2){
          makeNoise(v*0.055,t,0.12,ac,master,2400);
        } else {
          makeNoise(v*0.025,t,0.07,ac,master,3200);
        }
      }
    }
    // Distorted guitar for heavy tracks
    if(def.distGuitar){
      const ws=ac.createWaveShaper();
      const k=180; const curve=new Float32Array(256);
      for(let i=0;i<256;i++){const x=i*2/256-1; curve[i]=(Math.PI+k)*x/(Math.PI+k*Math.abs(x));}
      ws.curve=curve; ws.oversample='4x';
      const gFlt=ac.createBiquadFilter(); gFlt.type='bandpass'; gFlt.frequency.value=850; gFlt.Q.value=1.3;
      const gGain=ac.createGain(); gGain.gain.value=0.045;
      ws.connect(gFlt); gFlt.connect(gGain); gGain.connect(master);
      if(def.bass){
        let t=st;
        for(const [freq,dur] of def.bass){
          const d=dur*beat*2;
          makeOsc('sawtooth',freq,0.25,t,d,ac,ws);
          makeOsc('sawtooth',freq*1.25,0.18,t,d,ac,ws);
          t+=d; if(t>st+melDur) break;
        }
      }
    }
    return melDur||4;
  }

  const now=ac.currentTime+0.12;
  const dur=schedPattern(now);
  for(let r=1;r<=5;r++) schedPattern(now+dur*r);
  let loopRef=name;
  function keepLoop(){
    if(curTrack!==loopRef||!musicOn) return;
    schedPattern(ac.currentTime+dur*3);
    setTimeout(keepLoop,dur*4000);
  }
  setTimeout(keepLoop,dur*4000);
}

function getFightTrack(){
  if(G.state!=='fight') return 'title';
  const stage=STAGES[G.stageIdx];
  return stage.id==='dublin' ? 'dublin'
    : stage.id==='rainbow' ? 'rainbow'
    : stage.id==='nightmare' ? 'nightmare'
    : stage.id==='causeway' ? 'causeway'
    : stage.id==='palace' ? 'palace'
    : stage.id==='ulster' ? 'ulster'
    : stage.id==='river' ? 'river'
    : stage.id==='bog' ? 'bog'
    : stage.id==='cliffs' ? 'cliffs'
    : stage.id==='castle' ? 'castle'
    : stage.id==='forest' ? 'forest'
    : 'field';
}

// Sound FX
function hitSound(freq=480,vol=0.07){try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=freq;o.connect(g);g.connect(mg);const t=ac.currentTime;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.1);o.start(t);o.stop(t+0.12);}catch(e){}}
function blockSound(){try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=180;o.connect(g);g.connect(mg);const t=ac.currentTime;g.gain.setValueAtTime(0.05,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.08);o.start(t);o.stop(t+0.1);}catch(e){}}
function koSound(){try{const ac=getAC(),mg=getMasterGain();[210,155,100,70].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.1;g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.45);o.start(t);o.stop(t+0.5);});}catch(e){}}
function superSound(){try{const ac=getAC(),mg=getMasterGain();[330,440,550,660,880,1100].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.04;g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.22);o.start(t);o.stop(t+0.24);});}catch(e){}}
function punchWhoosh(){try{const ac=getAC(),mg=getMasterGain();const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.07),ac.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(d.length*0.4));const src=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain();flt.type='bandpass';flt.frequency.value=1400;flt.Q.value=1.8;src.buffer=buf;src.connect(flt);flt.connect(g);g.connect(mg);g.gain.setValueAtTime(0.07,ac.currentTime);src.start();src.stop(ac.currentTime+0.09);}catch(e){}}
function parrySound(){try{const ac=getAC(),mg=getMasterGain();[880,1320,1760].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.045;g.gain.setValueAtTime(0.1,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.28);o.start(t);o.stop(t+0.30);});const o2=ac.createOscillator(),g2=ac.createGain();o2.type='square';o2.frequency.value=440;o2.connect(g2);g2.connect(mg);const t0=ac.currentTime;g2.gain.setValueAtTime(0.06,t0);g2.gain.exponentialRampToValueAtTime(0.001,t0+0.18);o2.start(t0);o2.stop(t0+0.2);}catch(e){}}
function tauntSound(){try{const ac=getAC(),mg=getMasterGain();[520,440,370].forEach((f0,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f0;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.11;g.gain.setValueAtTime(0.07,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.10);o.start(t);o.stop(t+0.11);});}catch(e){}}
function coinSound(){try{const ac=getAC(),mg=getMasterGain();[1320,1980].forEach((f0,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f0;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.05;g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);o.start(t);o.stop(t+0.2);});}catch(e){}}
function clangSound(){try{const ac=getAC(),mg=getMasterGain();[660,990,1430].forEach((f0,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f0;o.connect(g);g.connect(mg);const t=ac.currentTime;g.gain.setValueAtTime(0.05/(i+1)*2,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.30);o.start(t);o.stop(t+0.32);});}catch(e){}}
function heartbeat(){try{const ac=getAC(),mg=getMasterGain();[0,0.14].forEach((off,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=i?48:58;o.connect(g);g.connect(mg);const t=ac.currentTime+off;g.gain.setValueAtTime(i?0.10:0.14,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.16);o.start(t);o.stop(t+0.18);});}catch(e){}}
function fightSting(){try{const ac=getAC(),mg=getMasterGain();[70,105,140].forEach((f0,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0*2.2,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f0,ac.currentTime+0.30);o.connect(g);g.connect(mg);const t=ac.currentTime;g.gain.setValueAtTime(0.10,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.5);o.start(t);o.stop(t+0.52);});}catch(e){}}
function rageSound(){try{const ac=getAC(),mg=getMasterGain();[80,100,130,160].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*3,ac.currentTime+i*0.07);o.frequency.exponentialRampToValueAtTime(f,ac.currentTime+i*0.07+0.4);o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.07;g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.45);o.start(t);o.stop(t+0.47);});}catch(e){}}
function hitSoundVaried(moveKey){
  const isLight=['lp','lk'].includes(moveKey),isHeavy=['hp','hk','super'].includes(moveKey);
  const freq=isLight?(300+Math.random()*100):isHeavy?(120+Math.random()*60):(200+Math.random()*100);
  const vol=isLight?0.05:isHeavy?0.11:0.07,dur=isLight?0.08:isHeavy?0.15:0.11;
  try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();
    o.type=isHeavy?'sawtooth':'square';
    o.frequency.setValueAtTime(freq*1.8,ac.currentTime);o.frequency.exponentialRampToValueAtTime(freq*0.35,ac.currentTime+dur);
    o.connect(g);g.connect(mg);g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+dur);
    o.start();o.stop(ac.currentTime+dur+0.01);
    if(isHeavy){const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.04),ac.sampleRate),d=buf.getChannelData(0);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*10);
      const src=ac.createBufferSource(),ng=ac.createGain(),flt=ac.createBiquadFilter();
      flt.type='bandpass';flt.frequency.value=900;flt.Q.value=1.5;src.buffer=buf;
      src.connect(flt);flt.connect(ng);ng.connect(mg);ng.gain.setValueAtTime(0.07,ac.currentTime);
      ng.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.05);src.start();src.stop(ac.currentTime+0.06);
      // sub-bass body thump — the MK "weight" layer
      const sub=ac.createOscillator(),sg=ac.createGain();sub.type='sine';
      sub.frequency.setValueAtTime(62,ac.currentTime);sub.frequency.exponentialRampToValueAtTime(40,ac.currentTime+0.18);
      sub.connect(sg);sg.connect(mg);sg.gain.setValueAtTime(0.16,ac.currentTime);
      sg.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.20);sub.start();sub.stop(ac.currentTime+0.22);}
  }catch(e){}
}
function projectileSound(){try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(680,ac.currentTime);o.frequency.exponentialRampToValueAtTime(180,ac.currentTime+0.2);o.connect(g);g.connect(mg);g.gain.setValueAtTime(0.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.22);o.start();o.stop(ac.currentTime+0.23);}catch(e){}}
function jumpSound(){try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(130,ac.currentTime);o.frequency.exponentialRampToValueAtTime(300,ac.currentTime+0.1);o.connect(g);g.connect(mg);g.gain.setValueAtTime(0.034,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.14);o.start();o.stop(ac.currentTime+0.15);}catch(e){}}
function phase2Sound(){try{const ac=getAC(),mg=getMasterGain();[100,150,220,320,460,660,950].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i%2?'sawtooth':'square';o.frequency.value=f;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.07;g.gain.setValueAtTime(0.09,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.38);o.start(t);o.stop(t+0.4);});}catch(e){}}
function teleportSnd(){try{const ac=getAC(),mg=getMasterGain();[1100,800,500,300,180].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.035;g.gain.setValueAtTime(0.055,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.11);o.start(t);o.stop(t+0.12);});}catch(e){}}
function chargeSound(){try{const ac=getAC(),mg=getMasterGain(),o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(60,ac.currentTime);o.frequency.linearRampToValueAtTime(340,ac.currentTime+0.22);o.connect(g);g.connect(mg);g.gain.setValueAtTime(0.04,ac.currentTime);g.gain.linearRampToValueAtTime(0.09,ac.currentTime+0.15);g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.26);o.start();o.stop(ac.currentTime+0.28);}catch(e){}}
function showParryLabel(){const el=document.getElementById('parry-label');if(!el)return;el.className='';void el.offsetWidth;el.className='show';}
function showRageLabel(txt='RAGE MODE!'){const el=document.getElementById('rage-label');if(!el)return;el.textContent=txt;el.className='';void el.offsetWidth;el.className='show';}

let _muteBtn;
function toggleMute(){
  musicOn=!musicOn;
  if(!_muteBtn) _muteBtn=document.getElementById('mute-btn');
  _muteBtn.textContent=musicOn?'🔊':'🔇';
  if(!musicOn){stopMusic();}else{curTrack=null;playTrack(G.state==='fight'?getFightTrack():'title');}
}

// ════════════════════════════════════════════════════════════════════
//  OVERLAY / SCREENS
// ════════════════════════════════════════════════════════════════════
const OVL=document.getElementById('overlay');

function showTitle(){
  G.state='title'; showHUD(false);
  curTrack=null; playTrack('title');
  OVL.innerHTML=`
  <div class="title-screen">
    <div class="title-shamrock">🍀</div>
    <div class="title-main">RAINBOW'S END</div>
    <div class="title-sub">★ FIGHTER ★</div>
    <div class="story-scroll"><p>
      Ireland's most powerful leprechaun stands against <b>12 legendary bosses</b>.<br>
      From cursed shamrocks to ancient gods — ending with <b>Conor McGregor</b> himself.<br><br>
      You are <b>Paddy O'Fists</b>. Muscular. Red-bearded. Unstoppable.<br>
      Fight through all 12 stages. <b>Claim the pot of gold. Claim your destiny.</b>
    </p></div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
      <button class="btn" onclick="startGame()">🍀 STORY MODE</button>
      ${getContinue()?`<button class="btn gold-btn" onclick="continueGame()">▶ CONTINUE — STAGE ${getContinue().stage+1}</button>`:''}
      <button class="btn" onclick="showModeSelect('versus')">👥 VERSUS</button>
      <button class="btn" onclick="startSurvival()">💀 SURVIVAL</button>
      <button class="btn" onclick="showModeSelect('training')">🥋 TRAINING</button>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
      <button class="btn gold-btn" onclick="showCustomize()">🎨 CUSTOMIZE</button>
      <button class="btn" onclick="showLeaderboard()">🏆 HALL OF GLORY</button>
    </div>
    <div style="font-size:clamp(9px,1vw,11px);color:rgba(255,255,255,.35)">🎮 Gamepads supported — Pad 1 = P1, Pad 2 = P2 • Fighters unlocked: ${UNLOCKED.size}/${Object.keys(ROSTER).length}</div>
  </div>`;
  OVL.style.display='flex';
  document.getElementById('ctrl-hint').style.display='block';
  // Leaving any mode back to title resets to story + cleans training UI
  G.mode='story'; G.paused=false;
  const tb=document.getElementById('train-bar'); if(tb) tb.remove();
}

function showVsScreen(){
  G.state='vsScreen';
  const stage=STAGES[G.stageIdx], enemy=ROSTER[stage.enemy], diff=stage.difficulty;
  const stars='★'.repeat(Math.min(diff,5))+'☆'.repeat(Math.max(0,5-diff));
  const isMcg=stage.enemy==='mcgregor';
  OVL.innerHTML=`
  <div class="screen-bg-dark" style="gap:16px;${isMcg?'background:radial-gradient(ellipse at 50% 40%,#1a0800,#0a0400,#000)':''}">
    <div style="font-family:var(--font-bang);font-size:clamp(11px,1.4vw,16px);color:rgba(255,255,255,.5);letter-spacing:4px">STAGE ${G.stageIdx+1} / ${STAGES.length}</div>
    <div style="font-family:var(--font-bang);font-size:clamp(18px,3vw,42px);color:${isMcg?'#ff8800':'var(--gold)'};text-shadow:0 0 20px ${isMcg?'#ff8800':'var(--gold)'};">${stage.name}</div>
    <div style="font-size:clamp(10px,1.2vw,13px);color:rgba(255,255,255,.4)">${stage.sub}</div>
    <div style="font-size:clamp(11px,1.3vw,14px);color:rgba(255,180,0,.7)">Difficulty: <span style="color:var(--gold)">${stars}</span> &nbsp;•&nbsp; <span style="color:#ff8866">${DIFFICULTIES[SET.diff].icon} ${DIFFICULTIES[SET.diff].name} MODE</span></div>
    <div class="vs-panel">
      <div class="vs-fighter-box">
        <div class="vs-fighter-art" style="border-color:var(--green)">${renderFighterPortrait('paddy',true)}</div>
        <div class="vs-fighter-name" style="color:var(--green)">PADDY</div>
        <div style="font-size:10px;color:rgba(255,255,255,.4)">${ROSTER.paddy.title}</div>
      </div>
      <div class="vs-divider">VS</div>
      <div class="vs-fighter-box">
        <div class="vs-fighter-art" style="border-color:${enemy.color}">${renderFighterPortrait(stage.enemy,false)}</div>
        <div class="vs-fighter-name" style="color:${enemy.color}">${enemy.name.split(' ')[0]}</div>
        <div style="font-size:10px;color:rgba(255,255,255,.4)">${enemy.title}</div>
      </div>
    </div>
    <div class="lore-box">${enemy.lore}</div>
    ${isMcg?`<div style="background:rgba(255,80,0,.12);border:1px solid #ff4400;border-radius:8px;padding:10px 18px;max-width:480px;text-align:center;font-size:clamp(10px,1.2vw,13px);color:rgba(255,200,150,.85)">⚠️ <b style="color:#ff8800">THE NOTORIOUS</b> — Most dangerous fighter in the game. High combo AI. Devastating left hand. Good luck.</div>`:''}
    <button class="btn" onclick="startFight()">⚔ FIGHT!</button>
  </div>`;
  OVL.style.display='flex';
  document.getElementById('ctrl-hint').style.display='none';
}

// ════════════════════════════════════════════════════════════════════
//  MODE SELECT — character & stage pick for Versus / Training
// ════════════════════════════════════════════════════════════════════
let _sel={mode:'versus', p1:'paddy', p2:'paddy', stage:0};

function showModeSelect(mode){
  G.state='modeSelect'; showHUD(false);
  _sel.mode=mode;
  if(!UNLOCKED.has(_sel.p1)) _sel.p1='paddy';
  if(!UNLOCKED.has(_sel.p2)) _sel.p2='paddy';
  _renderModeSelect();
}
function _fighterBtn(id,slot){
  const r=ROSTER[id], unlocked=UNLOCKED.has(id);
  const sel=_sel[slot]===id;
  const stageN=STAGES.findIndex(st=>st.enemy===id)+1;
  return `<button class="cust-cos sel-fighter${sel?' cust-active':''}${unlocked?'':' sel-locked'}"
    ${unlocked?`onclick="window._sf('${slot}','${id}')"`:''}
    style="${sel?`border-color:${r.color};`:''}"
    title="${unlocked?r.title:'Beat Stage '+stageN+' in Story Mode to unlock'}">
    ${unlocked?'':'🔒 '}${r.name.split(' ')[0]}
  </button>`;
}
function _renderModeSelect(){
  const isVs=_sel.mode==='versus';
  const ids=Object.keys(ROSTER);
  OVL.innerHTML=`<div class="screen-bg-dark" style="gap:10px;overflow-y:auto;padding:18px 0">
    <div style="font-family:var(--font-bang);font-size:clamp(22px,4vw,46px);color:var(--gold);text-shadow:0 0 18px rgba(255,215,0,.5)">${isVs?'👥 VERSUS MODE':'🥋 TRAINING MODE'}</div>
    <div style="font-size:clamp(9px,1vw,12px);color:rgba(255,255,255,.45);max-width:560px;text-align:center">
      ${isVs
        ?'P1: your keys / Gamepad 1 &nbsp;•&nbsp; P2: Gamepad 2 or keys — Move <b>I J K L</b>, Punch <b>B N M</b>, Kick <b>T Y U</b>, Spec <b>G H</b>, Super <b>V</b>, Block <b>O</b>, Grab <b>,</b>'
        :'Practice combos on a dummy — infinite HP, frozen timer. Press <b>T</b> to reset positions.'}
    </div>
    <div style="display:flex;gap:22px;flex-wrap:wrap;justify-content:center;max-width:920px">
      <div style="min-width:240px;max-width:360px">
        <div class="cust-label" style="text-align:center">${isVs?'PLAYER 1':'YOUR FIGHTER'}</div>
        <div class="cust-cos-grid" style="grid-template-columns:repeat(2,1fr)">${ids.map(id=>_fighterBtn(id,'p1')).join('')}</div>
      </div>
      <div style="min-width:240px;max-width:360px">
        <div class="cust-label" style="text-align:center">${isVs?'PLAYER 2':'DUMMY'}</div>
        <div class="cust-cos-grid" style="grid-template-columns:repeat(2,1fr)">${ids.map(id=>_fighterBtn(id,'p2')).join('')}</div>
      </div>
    </div>
    <div style="max-width:680px;width:92%">
      <div class="cust-label" style="text-align:center">STAGE</div>
      <div class="cust-cos-grid" style="grid-template-columns:repeat(4,1fr)">
        ${STAGES.map((st,i)=>`<button class="cust-cos${i===_sel.stage?' cust-active':''}" onclick="window._ss(${i})">${i+1}. ${st.id.toUpperCase()}</button>`).join('')}
      </div>
    </div>
    <div style="display:flex;gap:12px">
      <button class="btn gold-btn" onclick="startMode()">⚔ ${isVs?'FIGHT!':'TRAIN!'}</button>
      <button class="btn" onclick="showTitle()">← BACK</button>
    </div>
  </div>`;
  OVL.style.display='flex';
  document.getElementById('ctrl-hint').style.display='none';
}
window._sf=(slot,id)=>{_sel[slot]=id;_renderModeSelect();};
window._ss=i=>{_sel.stage=i;_renderModeSelect();};
window.showModeSelect=showModeSelect;

function startMode(){
  G.mode=_sel.mode;
  G.stageIdx=_sel.stage;
  G.score=0; G.p1Wins=0; G.p2Wins=0; G.roundIdx=0; G.bossEntered2=false;
  updateWinIcons();
  showRoundAnnounce();
}
window.startMode=startMode;

function continueGame(){
  const c=getContinue(); if(!c){showTitle();return;}
  G.mode='story';
  AH.startRun();
  // Restore run state so anti-cheat validation still reconciles
  AH.sessionStart=performance.now()-(c.elapsed||c.stage*60000);
  AH.scoreLog.push({ts:performance.now(),pts:c.logged||c.score,stage:c.stage-1});
  G.stageIdx=c.stage; G.score=c.score; G.hiCombo=c.hiCombo||0;
  G.p1Wins=0;G.p2Wins=0;G.roundIdx=0;
  showVsScreen();
}
window.continueGame=continueGame;

// ── Training utilities ──
function trainingReset(){
  if(!P1||!P2) return;
  P1.x=W*0.25;P2.x=W*0.75;P1.y=P2.y=FLOOR_Y();
  for(const f of [P1,P2]){f.hp=f.maxHp;f.sp=f.maxSp;f.superMeter=f.maxSuper;f.stun=0;f.stunned=false;f.state='idle';f.vx=0;f.vy=0;f.hitstun=0;f._comboTaken=0;f._grabT=0;f.invincible=0;f.projectiles=[];}
  G._trainDmg=0;
  const tde=document.getElementById('train-dmg'); if(tde) tde.textContent='0 dmg';
  updateHUD();
}
function addTrainBar(){
  let tb=document.getElementById('train-bar');
  if(tb) tb.remove();
  tb=document.createElement('div'); tb.id='train-bar';
  tb.innerHTML=`
    <span class="tb-label">TRAINING</span>
    <button class="tb-btn" onclick="window._td()">Dummy: <b id="td-mode">${DUMMY_MODES[trainOpts.dummy]}</b></button>
    <button class="tb-btn" onclick="window._th()">Hitboxes: <b id="th-mode">${trainOpts.hitboxes?'ON':'OFF'}</b></button>
    <button class="tb-btn" onclick="trainingReset()">Reset (T)</button>
    <span class="tb-dmg">Combo: <b id="train-dmg">0 dmg</b></span>`;
  document.body.appendChild(tb);
}
window._td=()=>{trainOpts.dummy=(trainOpts.dummy+1)%DUMMY_MODES.length;const e=document.getElementById('td-mode');if(e)e.textContent=DUMMY_MODES[trainOpts.dummy];};
window._th=()=>{trainOpts.hitboxes=!trainOpts.hitboxes;const e=document.getElementById('th-mode');if(e)e.textContent=trainOpts.hitboxes?'ON':'OFF';};
window.trainingReset=trainingReset;

// ════════════════════════════════════════════════════════════════════
//  CHARACTER CUSTOMIZATION SCREEN
// ════════════════════════════════════════════════════════════════════
let _previewFighter=null;

function showCustomize(){
  G.state='customize'; showHUD(false);
  if(!_previewFighter){
    _previewFighter={id:'paddy',roster:ROSTER.paddy,isPlayer:true,
      x:0,y:0,vx:0,vy:0,facing:1,hp:240,maxHp:240,sp:0,maxSp:110,superMeter:0,maxSuper:220,
      stun:0,maxStun:96,stunned:false,stunTimer:0,onGround:true,state:'idle',stateTimer:0,
      attackBox:null,currentMove:null,invincible:0,blockStun:0,hitstun:0,combo:0,juggle:0,
      aiTimer:0,aiPatience:0,hurtFlash:0,blockFlash:0,superFlash:0,hpGhost:240,hpGhostTimer:0,
      projectiles:[],walkSpd:300,bodyScale:1.3,animT:0,lastDirTime:{left:0,right:0},
      raging:false,rageFlash:0,parryTimer:0,parryCooldown:0,lastBlockState:false};
  }
  _renderCustOverlay();
}

function _renderCustOverlay(){
  const pal=PALETTES[G.palette],cos=COSTUMES[G.costume];
  OVL.innerHTML=`<div class="cust-screen">
    <div class="cust-panel">
      <div class="cust-title-row">
        <div class="cust-main-title">🎨 CUSTOMIZE PADDY</div>
        <div class="cust-sub-title">Choose your style before the battle</div>
      </div>
      <div class="cust-preview-label">← See preview on left →<br><span style="color:var(--gold);font-size:.88em">${pal.name} • ${cos.name}</span></div>

      <div class="cust-section">
        <div class="cust-label">COLOR PALETTE</div>
        <div class="cust-pal-grid">${PALETTES.map((p,i)=>`
          <button class="cust-pal${i===G.palette?' cust-active':''}" style="--pc:${p.color};--pd:${p.dark};--ps:${p.skin}" onclick="window._cp(${i})" title="${p.name}">
            <div class="cust-pal-swatch"></div>
            <div class="cust-pal-nm">${p.name}</div>
          </button>`).join('')}
        </div>
      </div>

      <div class="cust-section">
        <div class="cust-label">COSTUME</div>
        <div class="cust-cos-grid">${COSTUMES.map((c,i)=>`
          <button class="cust-cos${i===G.costume?' cust-active':''}" onclick="window._cc(${i})">
            ${['🎩 Standard','🦸 Cape','👑 Crowned','🤴 King'][i]}
          </button>`).join('')}
        </div>
      </div>

      <div class="cust-section">
        <div class="cust-label">BATTLE AURA</div>
        <div class="cust-cos-grid">${AURAS.map((a,i)=>`
          <button class="cust-cos${i===SET.aura?' cust-active':''}" onclick="window._ca(${i})" ${a.c&&a.c!=='rainbow'?`style="border-color:${a.c}"`:''}>
            ${a.c==='rainbow'?'🌈 ':a.c?'✨ ':'⬜ '}${a.name}
          </button>`).join('')}
        </div>
      </div>

      <div class="cust-section">
        <div class="cust-label">DIFFICULTY</div>
        <div class="cust-cos-grid">${DIFFICULTIES.map((d,i)=>`
          <button class="cust-cos${i===SET.diff?' cust-active':''}" onclick="window._cd(${i})" title="${d.desc}">
            ${d.icon} ${d.name}
          </button>`).join('')}
        </div>
        <div class="cust-hint">${DIFFICULTIES[SET.diff].desc} — AI reactions, aggression, combos &amp; damage all scale</div>
      </div>

      <div class="cust-section">
        <div class="cust-label">CONTROLS — click a key to remap</div>
        <div class="cust-keys-grid">
          ${Object.keys(DEFAULT_KEYS).map(a=>`
            <button class="cust-cos cust-keybtn${_rebind===a?' cust-rebinding':''}" onclick="window._rk('${a}')">
              <span class="ck-action">${KEY_LABELS[a]}</span>
              <span class="ck-key">${_rebind===a?'PRESS KEY…':prettyKey(KEYMAP[a])}</span>
            </button>`).join('')}
        </div>
        <div class="cust-hint">Grab is also LP+LK together. <button class="cust-cos" style="padding:3px 10px" onclick="window._rkReset()">Reset defaults</button></div>
      </div>

      <div class="cust-section">
        <div class="cust-label">ACCESSIBILITY</div>
        <div class="cust-cos-grid">
          <button class="cust-cos${SET.cb?' cust-active':''}" onclick="window._cb()">
            ${SET.cb?'✔':'○'} COLORBLIND HP BARS
          </button>
        </div>
        <div class="cust-hint">Blue vs orange health bars instead of green vs red</div>
      </div>

      <div class="cust-section">
        <div class="cust-label">GRAPHICS QUALITY</div>
        <div class="cust-cos-grid">${QUALITIES.map((q,i)=>`
          <button class="cust-cos${i===SET.quality?' cust-active':''}" onclick="window._cq(${i})" title="${q.desc}">
            ${q.icon} ${q.name}
          </button>`).join('')}
        </div>
        <div class="cust-hint">${QUALITIES[SET.quality].desc} — controls resolution, particles, glow &amp; post-FX</div>
      </div>

      <div class="cust-btns">
        <button class="btn gold-btn" onclick="startGame()">⚔ BATTLE WITH THIS STYLE</button>
        <button class="btn" onclick="showTitle()">← BACK</button>
      </div>
    </div>
  </div>`;
  OVL.style.display='flex';
}

window._cp=i=>{G.palette=i;saveSettings();_renderCustOverlay();};
window._cc=i=>{G.costume=i;saveSettings();_renderCustOverlay();};
window._ca=i=>{SET.aura=i;saveSettings();_renderCustOverlay();};
window._cd=i=>{SET.diff=i;saveSettings();_renderCustOverlay();};
window._cq=i=>{SET.quality=i;saveSettings();resize();_bgStageId=null;_renderCustOverlay();};
window._rk=a=>{_rebind=a;_renderCustOverlay();};
window._rkReset=()=>{KEYMAP={...DEFAULT_KEYS};try{localStorage.setItem('rbf_keys',JSON.stringify(KEYMAP));}catch(_){}_renderCustOverlay();};
window._cb=()=>{SET.cb=!SET.cb;saveSettings();applyCB();_renderCustOverlay();};
function applyCB(){if(document.body&&document.body.classList)document.body.classList.toggle('cb-mode',!!SET.cb);}
window.showCustomize=showCustomize;

function drawCustomizeBG(){
  const t=bgAnim;
  const bg=CTX.createRadialGradient(W/2,H*.6,0,W/2,H*.6,H*.9);
  bg.addColorStop(0,'#0c1e0c');bg.addColorStop(.5,'#050e05');bg.addColorStop(1,'#000');
  CTX.fillStyle=bg;CTX.fillRect(0,0,W,H);
  // Animated grid
  for(let i=0;i<36;i++){
    const gx=(i*167+37)%W,gy=(i*113+21)%(GY*.78);
    CTX.globalAlpha=0.04+Math.abs(Math.sin(t*.6+i))*0.07;
    CTX.fillStyle='#00ff88';CTX.beginPath();CTX.arc(gx,gy,1.2,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Hills
  [['#061206','#081508'],['#091809','#0c1b0c']].forEach(([c1],li)=>{
    const yOff=GY*(.38+li*.18);
    CTX.fillStyle=c1;CTX.beginPath();CTX.moveTo(0,GY);
    for(let x=0;x<=W;x+=W/10) CTX.lineTo(x,yOff+Math.sin(x/W*Math.PI*2+li)*GY*.06);
    CTX.lineTo(W,GY);CTX.closePath();CTX.fill();
  });
  // Ground
  const fl=CTX.createLinearGradient(0,GY,0,H);
  fl.addColorStop(0,'#0d2a10');fl.addColorStop(1,'#000');
  CTX.fillStyle=fl;CTX.fillRect(0,GY,W,H-GY);
  CTX.strokeStyle='rgba(0,255,100,.22)';CTX.lineWidth=2;CTX.beginPath();CTX.moveTo(0,GY);CTX.lineTo(W,GY);CTX.stroke();
  // Spotlight on fighter
  const sl=CTX.createRadialGradient(W/2,GY,0,W/2,GY,H*.48);
  sl.addColorStop(0,'rgba(0,200,80,.15)');sl.addColorStop(.5,'rgba(0,80,30,.06)');sl.addColorStop(1,'transparent');
  CTX.fillStyle=sl;CTX.fillRect(0,0,W,H);
  // Floating shamrocks BG
  for(let i=0;i<6;i++){
    const sx=(i*220+t*16*(i%2?1:-1)+100)%(W+80)-40, sy=GY*(.12+i*.06)+Math.sin(t+i)*12;
    CTX.globalAlpha=.07+Math.abs(Math.sin(t*.7+i))*.09;
    CTX.fillStyle='#00cc44';CTX.font=`${22+i*4}px serif`;CTX.textAlign='center';CTX.fillText('🍀',sx,sy);
  }CTX.globalAlpha=1;CTX.textAlign='left';
  // Palette accent glow from selected
  const pal=PALETTES[G.palette];
  const pg=CTX.createRadialGradient(W/2,GY,0,W/2,GY,W*.3);
  pg.addColorStop(0,pal.color+'22');pg.addColorStop(1,'transparent');
  CTX.fillStyle=pg;CTX.fillRect(0,0,W,H);
  // Draw preview fighter
  if(_previewFighter){
    _previewFighter.x=W/2;_previewFighter.y=GY;_previewFighter.animT=t;
    _previewFighter.facing=1;_previewFighter.state='idle';_previewFighter.bodyScale=1.3;
    drawFighter(_previewFighter);
  }
}

// ── Detailed SVG Portraits for VS screen ─────────────────────────
function renderFighterPortrait(id, isLeft){
  const r=ROSTER[id];
  const flip=isLeft?1:-1;

  if(id==='goblin'||id==='paddy') return `<svg width="100%" height="100%" viewBox="0 0 110 160" style="transform:scaleX(${flip})">
    <ellipse cx="55" cy="155" rx="24" ry="6" fill="rgba(0,0,0,.5)"/>
    <rect x="40" y="115" width="13" height="36" rx="5" fill="#1a7010"/>
    <rect x="57" y="115" width="13" height="36" rx="5" fill="#1a7010"/>
    <rect x="37" y="145" width="18" height="10" rx="3" fill="#6b3a1a"/>
    <rect x="55" y="145" width="18" height="10" rx="3" fill="#6b3a1a"/>
    <rect x="40" y="145" width="8" height="5" rx="1" fill="#ffd700"/>
    <rect x="58" y="145" width="8" height="5" rx="1" fill="#ffd700"/>
    <rect x="33" y="68" width="44" height="54" rx="8" fill="#1a7010"/>
    <rect x="31" y="70" width="44" height="22" rx="6" fill="#0d5008"/>
    <rect x="37" y="70" width="26" height="50" rx="4" fill="#cc9900"/>
    <circle cx="55" cy="84" r="5" fill="#0a2a06"/>
    <circle cx="55" cy="81" r="2" fill="#22cc22"/>
    <circle cx="52.5" cy="83.5" r="2" fill="#22cc22"/>
    <circle cx="57.5" cy="83.5" r="2" fill="#22cc22"/>
    <rect x="33" y="115" width="44" height="8" rx="2" fill="#5a2a00"/>
    <rect x="48" y="115" width="14" height="8" rx="2" fill="#ffd700"/>
    <rect x="12" y="70" width="22" height="14" rx="7" fill="#1a7010"/>
    <rect x="76" y="70" width="22" height="14" rx="7" fill="#1a7010"/>
    <circle cx="11" cy="77" r="9" fill="#f5a058"/>
    <circle cx="99" cy="77" r="9" fill="#f5a058"/>
    <rect x="46" y="52" width="18" height="18" rx="5" fill="#f5a058"/>
    <ellipse cx="55" cy="36" rx="26" ry="24" fill="#f5a058"/>
    <path d="M30 44 Q32 56 55 60 Q78 56 80 44" fill="#cc3300"/>
    <path d="M34 44 Q36 54 55 58 Q74 54 76 44" fill="#dd4400"/>
    <path d="M40 42 Q48 36 40 38" stroke="#cc3300" stroke-width="3" fill="none"/>
    <path d="M70 42 Q62 36 70 38" stroke="#cc3300" stroke-width="3" fill="none"/>
    <ellipse cx="46" cy="30" rx="6" ry="7" fill="#fff"/>
    <ellipse cx="64" cy="30" rx="6" ry="7" fill="#fff"/>
    <ellipse cx="46" cy="31" rx="3.8" ry="4.5" fill="#44aaee"/>
    <ellipse cx="64" cy="31" rx="3.8" ry="4.5" fill="#44aaee"/>
    <ellipse cx="46" cy="31" rx="2" ry="2.5" fill="#111"/>
    <ellipse cx="64" cy="31" rx="2" ry="2.5" fill="#111"/>
    <circle cx="45" cy="29" r="1.2" fill="#fff" opacity=".9"/>
    <circle cx="63" cy="29" r="1.2" fill="#fff" opacity=".9"/>
    <path d="M39 23 Q46 19 53 23" stroke="#cc3300" stroke-width="2.5" fill="none"/>
    <path d="M57 23 Q64 19 71 23" stroke="#cc3300" stroke-width="2.5" fill="none"/>
    <ellipse cx="55" cy="38" rx="5" ry="4" fill="#e8803a"/>
    <circle cx="52" cy="39" r="1.5" fill="#aa4422"/>
    <circle cx="58" cy="39" r="1.5" fill="#aa4422"/>
    <circle cx="41" cy="34" r="4" fill="rgba(255,80,40,.3)"/>
    <circle cx="69" cy="34" r="4" fill="rgba(255,80,40,.3)"/>
    <path d="M47 46 Q55 52 63 46" stroke="#553322" stroke-width="1.8" fill="none"/>
    <rect x="34" y="8" width="42" height="14" rx="3" fill="#0d5008"/>
    <rect x="40" y="-14" width="30" height="24" rx="3" fill="#0d5008"/>
    <rect x="40" y="6" width="30" height="5" rx="1" fill="#ffd700"/>
    <rect x="48" y="3" width="14" height="10" rx="2" fill="#ffd700"/>
    <circle cx="55" cy="-4" r="3.5" fill="#22cc22"/>
    <circle cx="51" cy="-1" r="3" fill="#22cc22"/>
    <circle cx="59" cy="-1" r="3" fill="#22cc22"/>
    <polygon points="32,32 20,16 32,40" fill="#f5a058"/>
    <polygon points="78,32 90,16 78,40" fill="#f5a058"/>
  </svg>`;

  if(id==='mcgregor') return `<svg width="100%" height="100%" viewBox="0 0 110 160" style="transform:scaleX(${flip})">
    <ellipse cx="55" cy="155" rx="24" ry="6" fill="rgba(0,0,0,.5)"/>
    <rect x="38" y="104" width="15" height="42" rx="4" fill="#002266"/>
    <rect x="57" y="104" width="15" height="42" rx="4" fill="#002266"/>
    <rect x="38" y="104" width="15" height="8" rx="3" fill="#ffd700"/>
    <rect x="57" y="104" width="15" height="8" rx="3" fill="#ffd700"/>
    <rect x="36" y="100" width="38" height="9" rx="3" fill="#8B6914"/>
    <rect x="48" y="100" width="14" height="9" rx="2" fill="#ffd700"/>
    <text x="55" y="108" text-anchor="middle" font-size="5" font-weight="bold" fill="#000">UFC</text>
    <rect x="31" y="54" width="48" height="54" rx="9" fill="#d4956a"/>
    <ellipse cx="45" cy="68" rx="10" ry="12" fill="#c8855a"/>
    <ellipse cx="65" cy="68" rx="10" ry="12" fill="#c8855a"/>
    <path d="M36 56 Q44 68 38 78" stroke="#2244aa" stroke-width="1.5" fill="none" opacity=".85"/>
    <path d="M66 54 Q76 64 72 76" stroke="#2244aa" stroke-width="1.5" fill="none" opacity=".85"/>
    <path d="M42 54 Q55 58 68 54 Q62 72 55 76 Q48 72 42 54Z" fill="rgba(40,20,0,.45)"/>
    <text x="55" y="92" text-anchor="middle" font-size="7" font-weight="bold" fill="rgba(30,10,0,.7)" font-family="serif">McGREGOR</text>
    <rect x="10" y="56" width="24" height="16" rx="7" fill="#d4956a"/>
    <rect x="76" y="56" width="24" height="16" rx="7" fill="#d4956a"/>
    <circle cx="9" cy="64" r="11" fill="#cc1100"/>
    <circle cx="101" cy="64" r="11" fill="#cc1100"/>
    <rect x="3" y="60" width="12" height="8" rx="3" fill="#990000"/>
    <rect x="95" y="60" width="12" height="8" rx="3" fill="#990000"/>
    <path d="M16 60 Q20 68 16 74" stroke="#2244aa" stroke-width="1.5" fill="none" opacity=".75"/>
    <rect x="46" y="40" width="18" height="16" rx="5" fill="#d4956a"/>
    <path d="M46 40 L49 46 L55 40" stroke="#2244aa" stroke-width="1.2" fill="none" opacity=".7"/>
    <ellipse cx="55" cy="24" rx="22" ry="22" fill="#d4956a"/>
    <ellipse cx="55" cy="8" rx="21" ry="9" fill="#3a2010"/>
    <path d="M35 30 Q36 44 55 48 Q74 44 75 30" fill="#3a2010"/>
    <path d="M40 28 Q42 36 46 38" stroke="#4a2a14" stroke-width="1.5" fill="none"/>
    <path d="M70 28 Q68 36 64 38" stroke="#4a2a14" stroke-width="1.5" fill="none"/>
    <path d="M46 28 Q55 33 64 28" stroke="#3a2010" stroke-width="2.8" fill="none"/>
    <ellipse cx="44" cy="20" rx="6" ry="6" fill="#fff"/>
    <ellipse cx="66" cy="20" rx="6" ry="6" fill="#fff"/>
    <ellipse cx="44" cy="21" rx="3.8" ry="4.2" fill="#44aaff"/>
    <ellipse cx="66" cy="21" rx="3.8" ry="4.2" fill="#44aaff"/>
    <ellipse cx="44" cy="21" rx="2.2" ry="2.6" fill="#111"/>
    <ellipse cx="66" cy="21" rx="2.2" ry="2.6" fill="#111"/>
    <circle cx="43" cy="19" r="1.2" fill="#fff" opacity=".9"/>
    <circle cx="65" cy="19" r="1.2" fill="#fff" opacity=".9"/>
    <path d="M38 15 Q44 11 50 15" stroke="#2a1208" stroke-width="2.8" fill="none"/>
    <path d="M60 15 Q66 11 72 15" stroke="#2a1208" stroke-width="2.8" fill="none"/>
    <path d="M46 36 Q55 41 64 35" stroke="#553322" stroke-width="1.8" fill="none"/>
    <ellipse cx="33" cy="22" rx="5.5" ry="7.5" fill="#c4855a"/>
    <ellipse cx="77" cy="22" rx="5.5" ry="7.5" fill="#c4855a"/>
  </svg>`;

  if(id==='badClover') return `<svg width="100%" height="100%" viewBox="0 0 110 160" style="transform:scaleX(${flip})">
    <ellipse cx="55" cy="155" rx="26" ry="6" fill="rgba(0,0,0,.5)"/>
    <rect x="38" y="112" width="15" height="40" rx="5" fill="#004400"/>
    <rect x="57" y="112" width="15" height="40" rx="5" fill="#004400"/>
    <rect x="35" y="146" width="22" height="10" rx="3" fill="#006600"/>
    <rect x="53" y="146" width="22" height="10" rx="3" fill="#006600"/>
    <rect x="26" y="48" width="58" height="72" rx="10" fill="#005500"/>
    <rect x="28" y="50" width="54" height="68" rx="8" fill="#004400"/>
    <ellipse cx="42" cy="64" rx="10" ry="12" fill="#006600"/>
    <ellipse cx="68" cy="64" rx="10" ry="12" fill="#006600"/>
    <ellipse cx="42" cy="86" rx="8" ry="10" fill="#006600"/>
    <ellipse cx="68" cy="86" rx="8" ry="10" fill="#006600"/>
    <rect x="8" y="52" width="22" height="14" rx="7" fill="#004400"/>
    <rect x="80" y="52" width="22" height="14" rx="7" fill="#004400"/>
    <ellipse cx="7" cy="59" rx="10" ry="10" fill="#006600"/>
    <ellipse cx="103" cy="59" rx="10" ry="10" fill="#006600"/>
    <ellipse cx="55" cy="32" rx="20" ry="20" fill="rgba(0,0,0,0)"/>
    <ellipse cx="42" cy="26" rx="16" ry="14" fill="#005500"/>
    <ellipse cx="68" cy="26" rx="16" ry="14" fill="#005500"/>
    <ellipse cx="55" cy="16" rx="14" ry="14" fill="#005500"/>
    <ellipse cx="55" cy="36" rx="12" ry="12" fill="#006600"/>
    <ellipse cx="55" cy="26" rx="8" ry="8" fill="#007700"/>
    <ellipse cx="42" cy="26" rx="5" ry="6" fill="#ff3300"/>
    <ellipse cx="68" cy="26" rx="5" ry="6" fill="#ff3300"/>
    <ellipse cx="42" cy="26" rx="3" ry="3.5" fill="#cc0000"/>
    <ellipse cx="68" cy="26" rx="3" ry="3.5" fill="#cc0000"/>
    <path d="M44 38 Q55 44 66 38" stroke="#001100" stroke-width="2" fill="none"/>
  </svg>`;

  if(id==='darkLep') return `<svg width="100%" height="100%" viewBox="0 0 110 160" style="transform:scaleX(${flip})">
    <ellipse cx="55" cy="155" rx="22" ry="6" fill="rgba(0,0,0,.5)"/>
    <rect x="40" y="110" width="13" height="42" rx="5" fill="#111"/>
    <rect x="57" y="110" width="13" height="42" rx="5" fill="#111"/>
    <rect x="37" y="144" width="19" height="10" rx="3" fill="#222"/>
    <rect x="54" y="144" width="19" height="10" rx="3" fill="#222"/>
    <rect x="33" y="66" width="44" height="52" rx="8" fill="#111"/>
    <rect x="31" y="68" width="44" height="20" rx="6" fill="#220033"/>
    <rect x="33" y="112" width="44" height="8" rx="2" fill="#220033"/>
    <rect x="10" y="68" width="22" height="12" rx="6" fill="#111"/>
    <rect x="78" y="68" width="22" height="12" rx="6" fill="#111"/>
    <circle cx="9" cy="74" r="9" fill="#f08840"/>
    <circle cx="101" cy="74" r="9" fill="#f08840"/>
    <rect x="46" y="52" width="18" height="16" rx="5" fill="#f08840"/>
    <ellipse cx="55" cy="36" rx="22" ry="22" fill="#f08840"/>
    <path d="M33 44 Q35 56 55 60 Q75 56 77 44" fill="#111"/>
    <ellipse cx="55" cy="10" rx="20" ry="9" fill="#111"/>
    <ellipse cx="46" cy="30" rx="6" ry="7" fill="#ff6600"/>
    <ellipse cx="64" cy="30" rx="6" ry="7" fill="#ff6600"/>
    <ellipse cx="46" cy="31" rx="3.5" ry="4" fill="#cc2200"/>
    <ellipse cx="64" cy="31" rx="3.5" ry="4" fill="#cc2200"/>
    <ellipse cx="46" cy="31" rx="2" ry="2.5" fill="#111"/>
    <ellipse cx="64" cy="31" rx="2" ry="2.5" fill="#111"/>
    <path d="M46 46 Q55 51 64 46" stroke="#553322" stroke-width="1.8" fill="none"/>
    <rect x="36" y="6" width="38" height="12" rx="2" fill="#111"/>
    <rect x="42" y="-16" width="26" height="24" rx="3" fill="#111"/>
    <rect x="42" y="4" width="26" height="5" rx="1" fill="#440055"/>
    <polygon points="32,30 20,14 32,38" fill="#f08840"/>
    <polygon points="78,30 90,14 78,38" fill="#f08840"/>
  </svg>`;

  // Generic portrait for all other enemies
  const skinC=r.skin||'#c8a060', bodyC=r.color, darkC=r.dark;
  return `<svg width="100%" height="100%" viewBox="0 0 110 160" style="transform:scaleX(${flip})">
    <ellipse cx="55" cy="155" rx="24" ry="6" fill="rgba(0,0,0,.5)"/>
    <rect x="40" y="112" width="13" height="40" rx="5" fill="${darkC}"/>
    <rect x="57" y="112" width="13" height="40" rx="5" fill="${darkC}"/>
    <rect x="31" y="54" width="48" height="64" rx="9" fill="${bodyC}"/>
    <rect x="29" y="56" width="48" height="24" rx="7" fill="${darkC}"/>
    <rect x="9" y="56" width="24" height="15" rx="7" fill="${bodyC}"/>
    <rect x="77" y="56" width="24" height="15" rx="7" fill="${bodyC}"/>
    <ellipse cx="55" cy="28" rx="24" ry="24" fill="${skinC}"/>
    <ellipse cx="44" cy="26" rx="5" ry="5.5" fill="#222"/>
    <ellipse cx="66" cy="26" rx="5" ry="5.5" fill="#222"/>
    <circle cx="43" cy="24" r="1.5" fill="#fff" opacity=".7"/>
    <circle cx="65" cy="24" r="1.5" fill="#fff" opacity=".7"/>
    <path d="M44 36 Q55 42 66 36" stroke="#333" stroke-width="2" fill="none"/>
    <polygon points="31,28 18,12 30,36" fill="${skinC}"/>
    <polygon points="79,28 92,12 80,36" fill="${skinC}"/>
  </svg>`;
}

// ── Pre-fight intro quotes (SF-style trash talk) ──
const QUOTES={
  paddy:       "Four thousand years undefeated. Today won't be different.",
  badClover:   "Lussssck... runsss... OUT...",
  darkLep:     "Your gold is already mine, little hero.",
  banshee:     "I have already sung your death song, Paddy O'Fists.",
  pooka:       "Climb on my back... I'll take you somewhere FUN.",
  redcap:      "My cap needs fresh dye. Yours will do nicely.",
  cuChulainn:  "Face the Hound of Ulster — if you dare.",
  riverWitch:  "The Shannon swallows heroes whole.",
  fionnMacCool:"I built the Causeway with these hands. I'll bury you with them.",
  lepQueen:    "Kneel before the true crown of the little folk.",
  mcgregor:    "You'll do NOTTIN'! Absolutely nottin'!",
  dullahan:    "When I stop riding... someone dies. I have stopped.",
  lepKing:     "TEN THOUSAND YEARS OF GOLD! YOU TAKE NOTHING!",
};

function showRoundAnnounce(){
  G.state='roundAnnounce';
  const doRound=()=>{
    OVL.innerHTML=`<div class="screen-bg-dark" style="background:rgba(0,0,0,.55);">
      <div class="round-announce">ROUND ${G.roundIdx+1}</div>
    </div>`;
    OVL.style.display='flex';
    setTimeout(()=>{
      OVL.innerHTML=`<div class="screen-bg-dark" style="background:rgba(0,0,0,.35);">
        <div class="fight-text">FIGHT!</div>
      </div>`;
      fightSting();
      setTimeout(()=>{OVL.style.display='none';OVL.innerHTML='';startFightLogic();},550);
    },900);
  };
  // Cinematic intro before round 1 (skipped in training)
  if(G.roundIdx===0&&G.mode!=='training'){
    const id1=G.mode==='versus'?_sel.p1:'paddy';
    const id2=G.mode==='versus'?_sel.p2:STAGES[G.stageIdx].enemy;
    const r1=ROSTER[id1], r2=ROSTER[id2];
    OVL.innerHTML=`<div class="screen-bg-dark intro-screen">
      <div class="intro-side intro-left">
        <div class="vs-fighter-art" style="border-color:${r1.color}">${renderFighterPortrait(id1,true)}</div>
        <div class="intro-name" style="color:${r1.color}">${r1.name}</div>
        <div class="intro-quote">“${QUOTES[id1]||'...'}”</div>
      </div>
      <div class="intro-vs">VS</div>
      <div class="intro-side intro-right">
        <div class="vs-fighter-art" style="border-color:${r2.color}">${renderFighterPortrait(id2,false)}</div>
        <div class="intro-name" style="color:${r2.color}">${r2.name}</div>
        <div class="intro-quote">“${QUOTES[id2]||'...'}”</div>
      </div>
    </div>`;
    OVL.style.display='flex';
    setTimeout(doRound, 2400);
  } else if(G.mode==='training'){
    OVL.style.display='none';OVL.innerHTML='';startFightLogic();
  } else doRound();
}

function showRoundResult(winner){
  G.state='roundEnd'; stopMusic(); koSound();
  const isPerfect=(winner==='p1'&&P2.hp===P2.maxHp)||(winner==='p2'&&P1.hp===P1.maxHp);
  const isWin=winner==='p1', isDraw=winner==='draw';
  setTimeout(()=>{
    const winnerName = isWin ? (P1.roster.name.split(' ')[0]) : isDraw ? 'DRAW' : P2.roster.name.split(' ')[0];
    const subText   = isDraw ? 'TIME OVER' : winnerName+' WINS!';
    const accentCol = isWin ? '#00ff88' : isDraw ? '#ffcc00' : '#ff2244';
    const bgGrad    = isWin
      ? 'radial-gradient(ellipse at 50% 40%, rgba(0,40,15,.97) 0%, rgba(0,10,4,.99) 60%, #000 100%)'
      : isDraw
      ? 'radial-gradient(ellipse at 50% 40%, rgba(30,25,0,.97) 0%, rgba(8,6,0,.99) 60%, #000 100%)'
      : 'radial-gradient(ellipse at 50% 40%, rgba(40,0,8,.97) 0%, rgba(10,0,2,.99) 60%, #000 100%)';
    OVL.innerHTML=`
    <div class="rr-screen" style="background:${bgGrad};">
      <canvas class="rr-particles" id="rr-canvas"></canvas>
      <div class="rr-vignette"></div>
      <div class="rr-content">
        <div class="rr-ko" style="--accent:${accentCol}">K.O.!</div>
        ${isPerfect?`<div class="rr-perfect">✦ PERFECT ✦</div>`:''}
        <div class="rr-winner" style="color:${accentCol}">${subText}</div>
        ${isWin?`<div class="rr-shamrocks">🍀🍀🍀</div>`:''}
        <div class="rr-score-line">Round Score: <span style="color:var(--gold)">${G.score.toLocaleString()}</span></div>
      </div>
    </div>`;
    OVL.style.display='flex';
    _startRRParticles(accentCol, isWin);
    setTimeout(()=>{advanceRound(winner);},2400);
  },320);
}

function _startRRParticles(col, isWin){
  const cv=document.getElementById('rr-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const pts=[]; const count=isWin?80:35;
  for(let i=0;i<count;i++){
    pts.push({
      x:Math.random()*cv.width, y:cv.height*(.3+Math.random()*.5),
      vx:(Math.random()-0.5)*220, vy:-(120+Math.random()*280),
      r:2+Math.random()*4,
      col:isWin?['#00ff88','#ffd700','#ffffff','#44ffaa'][Math.floor(Math.random()*4)]:col,
      life:1+Math.random()*.8, maxLife:1+Math.random()*.8,
      rot:Math.random()*Math.PI*2, rotV:(Math.random()-.5)*4,
    });
  }
  let last=performance.now();
  function frame(now){
    const dt=Math.min((now-last)/1000,.05); last=now;
    cx.clearRect(0,0,cv.width,cv.height);
    let alive=false;
    for(const p of pts){
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=600*dt;
      p.rot+=p.rotV*dt; p.life-=dt;
      if(p.life<=0) continue; alive=true;
      cx.save(); cx.translate(p.x,p.y); cx.rotate(p.rot);
      cx.globalAlpha=Math.max(0,p.life/p.maxLife)*.85;
      cx.fillStyle=p.col;
      if(isWin){
        // shamrock shape mini
        for(let j=0;j<3;j++){const a=j/3*Math.PI*2-Math.PI/2;cx.beginPath();cx.arc(Math.cos(a)*p.r*.8,Math.sin(a)*p.r*.8,p.r,0,Math.PI*2);cx.fill();}
      } else {
        cx.fillRect(-p.r,-p.r,p.r*2,p.r*2);
      }
      cx.restore();
    }
    cx.globalAlpha=1;
    if(alive) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function advanceRound(winner){
  // ── SURVIVAL: endless waves, partial heal between, one life ──
  if(G.mode==='survival'){
    if(winner==='p1'){G.survWave++;addScore(2000+G.survWave*250+Math.max(0,G.timer)*8);survivalNextWave(false);}
    else showSurvivalEnd();
    return;
  }
  if(winner==='p1'){G.p1Wins++;if(G.mode==='story')addScore(1000+Math.max(0,G.timer)*10);}
  else if(winner==='p2') G.p2Wins++;
  updateWinIcons();
  if(G.p1Wins>=2||G.p2Wins>=2){
    if(G.mode==='versus'){ showVersusEnd(G.p1Wins>G.p2Wins?'p1':'p2'); return; }
    if(G.p1Wins>G.p2Wins) showStageWin();
    else showStageLose();
    return;
  }
  G.roundIdx++;
  showRoundAnnounce();
}

function showVersusEnd(winner){
  G.state='vsEnd'; curTrack=null; playTrack('victory');
  const wf=winner==='p1'?P1:P2;
  const tag=winner==='p1'?'PLAYER 1':'PLAYER 2';
  OVL.innerHTML=`<div class="screen-bg-dark" style="gap:16px">
    <div style="font-family:var(--font-bang);font-size:clamp(14px,2vw,22px);color:rgba(255,255,255,.5);letter-spacing:4px">${tag} VICTORIOUS</div>
    <div style="font-family:var(--font-bang);font-size:clamp(34px,7vw,84px);color:${wf.roster.color};text-shadow:0 0 26px ${wf.roster.color}">${wf.roster.name}</div>
    <div style="font-size:clamp(10px,1.2vw,14px);color:rgba(255,255,255,.45)">${wf.roster.title}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
      <button class="btn gold-btn" onclick="startMode()">🔁 REMATCH</button>
      <button class="btn" onclick="showModeSelect('versus')">👥 CHANGE FIGHTERS</button>
      <button class="btn" onclick="showTitle()">← TITLE</button>
    </div>
  </div>`;
  OVL.style.display='flex';
}
window.showVersusEnd=showVersusEnd;

const STAGE_STORIES=[
  {title:"The Cursed Field Falls",     text:"<b>Bad Clover</b> collapses into rotting petals. A trail of dark sap leads north, deeper into the forest...<br><i>\"That's only Stage 1, Paddy.\"</i>"},
  {title:"Seamus Falls",               text:"<b>Seamus Darkhat</b> crashes into the black dirt. Through cracked teeth: <i>\"Moher... they sent the Banshee next. She already knows your name...\"</i>"},
  {title:"The Banshee is Silenced",    text:"<b>The Banshee's</b> wail dies mid-shriek. The cliffs go quiet for the first time in centuries. You find hoof prints in the mud."},
  {title:"The Pooka is Beaten",        text:"<b>The Pooka</b> reverts to horse form and gallops away into the bog. Ahead, castle lights flicker through blood-red fog."},
  {title:"The Redcap Falls",           text:"<b>Redcap's</b> blood-soaked cap finally goes dry. He looks up in disbelief — no one has ever beaten him. Now you have."},
  {title:"Cú Chulainn is Honoured",    text:"<b>Cú Chulainn</b> rises and bows his head. <i>\"You fight with ancient fury, leprechaun. I have not met your equal in four thousand years.\"</i>"},
  {title:"The Witch Drowns Herself",   text:"<b>Morag</b> dissolves into the river with a shriek. The Shannon glitters. A stone bridge leads east toward the Giant's Causeway."},
  {title:"Fionn Mac Cool is Felled",   text:"<b>Fionn Mac Cool</b> crashes to the earth like a fallen cliff. The whole of Antrim shakes. He laughs. <i>\"First time in eight thousand years...\"</i>"},
  {title:"The Queen Surrenders",       text:"<b>Queen Aoife</b> lowers her scepter. <i>\"The gold is yours by right of combat, Paddy. But McGregor has already been paid. He won't stop...\"</i>"},
  {title:"The Notorious is Defeated",  text:"<b>Conor McGregor</b> staggers. He looks at you, shakes his head, then laughs. <i>\"Fair feckin' play to ya, ya magnificent little man.\"</i><br>He points up. A rainbow blazes over Dublin."},
  {title:"The Dullahan Retreats",      text:"<b>The Dullahan</b> drops his own head in shock. No one defeats Death. He gallops away into the night. Ahead — the final rainbow."},
  {title:"IRELAND IS YOURS!",          text:"<b>King Fionn Mór</b> crumbles to golden dust. Ten thousand years of hoarding — undone.<br><b>The pot of gold glows like a trapped sun. 🍀 PADDY O'FISTS — CHAMPION OF ALL IRELAND! 🍀</b>"},
];

function showStageWin(){
  G.state='stageEnd'; curTrack=null; playTrack('victory');
  const stage=STAGES[G.stageIdx];
  const newUnlock=unlockFighter(stage.enemy);
  if(G.stageIdx>=STAGES.length-1) clearContinue(); else saveContinue();
  const story=STAGE_STORIES[G.stageIdx]||{title:'Victory!',text:'You win!'};
  const isFinal=G.stageIdx>=STAGES.length-1;
  const stageAccents=['#00ff88','#aa44ff','#aaddff','#445522','#cc2200','#ff8800','#00aadd','#aa6633','#ffd700','#ff8800','#cc0000','#ffd700'];
  const acc=stageAccents[G.stageIdx]||'#ffd700';
  const emoji=['🍀','🌑','👻','🐴','🩸','⚔️','🌊','🗿','👑','🥊','💀','🌈'][G.stageIdx]||'⚔️';

  // ── Save & submit score after EVERY stage clear, not just the final ──
  AH.recordStageComplete(G.stageIdx);
  const stagesCleared = G.stageIdx + 1;
  const check = AH.validate(G.score, stagesCleared);
  if(check.ok){
    G._scoreBlocked = false;
    G._scoreHash    = check.hash;
    // Always update personal best locally
    _savePlayerBest(G.score, stagesCleared);
    // Submit to global board — this runs async in background
    submitGlobalScore(_playerName||'Anonymous', G.score, stagesCleared, check.hash)
      .then(madeIt=>{ if(madeIt) _showNewRecordFlash(); });
  } else {
    console.warn('[RBF] Score not submitted:',check.reason);
    G._scoreBlocked = true;
    // Still update personal best locally even if global rejected
    _savePlayerBest(G.score, stagesCleared);
  }

  OVL.innerHTML=`
  <div class="story-screen" style="--acc:${acc}">
    <canvas class="story-particles" id="story-canvas"></canvas>
    <div class="story-vignette"></div>
    <div class="story-header">
      <div class="story-stage-badge">STAGE ${G.stageIdx+1} CLEAR</div>
      <div class="story-stage-name">${stage.name}</div>
    </div>
    <div class="story-body">
      <div class="story-emoji-orb">${emoji}</div>
      ${newUnlock?`<div class="unlock-badge">🔓 NEW FIGHTER UNLOCKED: <b>${ROSTER[stage.enemy].name}</b> — playable in Versus &amp; Training!</div>`:''}
      <div class="story-chapter-title">${story.title}</div>
      <div class="story-divider"><span></span><span class="story-div-icon">☘</span><span></span></div>
      <div class="story-text-card">
        <p>${story.text}</p>
      </div>
    </div>
    <div class="story-footer">
      <div class="story-score-row">
        <span class="story-score-label">SCORE</span>
        <span class="story-score-val">${G.score.toLocaleString()}</span>
        <span class="story-score-sep">•</span>
        <span class="story-score-label">STAGE</span>
        <span class="story-score-val">${G.stageIdx+1}/${STAGES.length}</span>
      </div>
      <div class="story-btn-row">
        ${isFinal
          ?`<button class="btn gold-btn story-btn-main" onclick="showWin()">🏆 CLAIM THE GOLD!</button>`
          :`<button class="btn story-btn-main" onclick="nextStage()">NEXT STAGE ➜</button>`
        }
      </div>
      ${!isFinal?`<div class="story-next-preview">Next: <b style="color:${acc}">${STAGES[G.stageIdx+1].name}</b></div>`:''}
    </div>
  </div>`;
  OVL.style.display='flex';
  _startStoryParticles(acc, isFinal);
}

function _startStoryParticles(col, isFinal){
  const cv=document.getElementById('story-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const pts=[]; const count=isFinal?120:60;
  const cols=isFinal
    ?['#ffd700','#ffee88','#ff8800','#ffffff','#00ff88']
    :[col,'#ffffff',col+'aa'];
  for(let i=0;i<count;i++){
    const c=cols[Math.floor(Math.random()*cols.length)];
    pts.push({
      x:Math.random()*cv.width,
      y:cv.height*(0.1+Math.random()*0.9),
      vx:(Math.random()-0.5)*60,
      vy:-(20+Math.random()*80),
      r:1.5+Math.random()*3.5,
      col:c, life:2+Math.random()*2, maxLife:2+Math.random()*2,
      twinkle:Math.random()*Math.PI*2,
      type:isFinal?Math.floor(Math.random()*3):0,
    });
  }
  // Add rising shamrocks for final stage
  if(isFinal){
    for(let i=0;i<20;i++){
      pts.push({x:Math.random()*cv.width,y:cv.height*(0.4+Math.random()*.5),vx:(Math.random()-.5)*30,vy:-(40+Math.random()*60),r:6+Math.random()*8,col:'#00ff88',life:3+Math.random()*2,maxLife:3+Math.random()*2,twinkle:0,type:10});
    }
  }
  let last=performance.now();
  function frame(now){
    const dt=Math.min((now-last)/1000,.05); last=now;
    cx.clearRect(0,0,cv.width,cv.height);
    let alive=false;
    for(const p of pts){
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.twinkle+=dt*3; p.life-=dt;
      if(p.life<=0) continue; alive=true;
      const a=Math.max(0,(p.life/p.maxLife))*(0.6+Math.sin(p.twinkle)*0.35);
      cx.globalAlpha=a;
      if(p.type===10){
        // Mini shamrock
        cx.fillStyle=p.col;
        for(let j=0;j<3;j++){const ang=j/3*Math.PI*2-Math.PI/2;cx.beginPath();cx.arc(p.x+Math.cos(ang)*p.r*.7,p.y+Math.sin(ang)*p.r*.7,p.r*.7,0,Math.PI*2);cx.fill();}
        cx.fillRect(p.x-p.r*.12,p.y,p.r*.25,p.r*1.2);
      } else if(p.type===1){
        // Diamond
        cx.fillStyle=p.col;
        cx.beginPath();cx.moveTo(p.x,p.y-p.r*1.4);cx.lineTo(p.x+p.r,p.y);cx.lineTo(p.x,p.y+p.r*1.4);cx.lineTo(p.x-p.r,p.y);cx.closePath();cx.fill();
      } else {
        // Star
        cx.fillStyle=p.col;
        cx.beginPath();
        for(let s=0;s<5;s++){
          const sa=s/5*Math.PI*2-Math.PI/2;
          const ia=(s+.5)/5*Math.PI*2-Math.PI/2;
          cx.lineTo(p.x+Math.cos(sa)*p.r*1.2,p.y+Math.sin(sa)*p.r*1.2);
          cx.lineTo(p.x+Math.cos(ia)*p.r*.5,p.y+Math.sin(ia)*p.r*.5);
        }
        cx.closePath();cx.fill();
      }
    }
    cx.globalAlpha=1;
    if(alive) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function showStageLose(){
  G.state='gameOver'; stopMusic();
  const stage=STAGES[G.stageIdx];
  OVL.innerHTML=`
  <div class="gameover-screen">
    <canvas class="go-particles" id="go-canvas"></canvas>
    <div class="go-vignette"></div>
    <div class="go-content">
      <div class="go-skull">💀</div>
      <div class="go-title">GAME OVER</div>
      <div class="go-subtitle">The gold remains unclaimed...</div>
      <div class="go-stage-info">
        Fell at: <span class="go-stage-name">${stage.name}</span>
      </div>
      <div class="go-score">Score: <span>${G.score.toLocaleString()}</span></div>
      <div class="go-divider"><span></span><span>✕</span><span></span></div>
      <div class="go-btn-row">
        <button class="btn go-retry-btn" onclick="retryStage()">↺ RETRY STAGE</button>
        <button class="btn red-btn" onclick="showTitle()">✕ MAIN MENU</button>
      </div>
      <div class="go-tip">Tip: Use BLOCK (R) to absorb chip damage and build meter</div>
    </div>
  </div>`;
  OVL.style.display='flex';
  // Falling red particles
  const cv=document.getElementById('go-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const pts=[];
  for(let i=0;i<50;i++) pts.push({x:Math.random()*cv.width,y:Math.random()*cv.height*.5,vx:(Math.random()-.5)*40,vy:20+Math.random()*60,r:1.5+Math.random()*3,col:['#ff2244','#cc0022','#880000','#ffaa44'][Math.floor(Math.random()*4)],life:2+Math.random()*2,maxLife:2+Math.random()*2});
  let last=performance.now();
  function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;cx.clearRect(0,0,cv.width,cv.height);let alive=false;for(const p of pts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)continue;alive=true;cx.globalAlpha=Math.max(0,p.life/p.maxLife)*.7;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fill();}cx.globalAlpha=1;if(alive)requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
}

function showWin(){
  G.state='win';
  // Score already submitted after each stage — just play victory
  curTrack=null; playTrack('victory');
  OVL.innerHTML=`
  <div class="victory-screen">
    <canvas class="victory-canvas" id="vc-canvas"></canvas>
    <div class="victory-rays"></div>
    <div class="victory-content">
      <div class="victory-rainbow">🌈</div>
      <div class="victory-shamrock-row">
        <span class="vic-sh sh1">🍀</span>
        <span class="vic-sh sh2">🍀</span>
        <span class="vic-sh sh3">🍀</span>
      </div>
      <div class="victory-trophy">🏆</div>
      <div class="victory-title">PADDY CLAIMS THE GOLD!</div>
      <div class="victory-sub">Champion of All Ireland<br>All 12 Stages Defeated!</div>
      <div class="victory-divider"><span></span><span>✦ ☘ ✦</span><span></span></div>
      <div class="victory-stats">
        <div class="vic-stat">
          <div class="vic-stat-label">FINAL SCORE</div>
          <div class="vic-stat-val gold">${G.score.toLocaleString()}</div>
        </div>
        <div class="vic-stat-sep">|</div>
        <div class="vic-stat">
          <div class="vic-stat-label">BEST COMBO</div>
          <div class="vic-stat-val">${G.hiCombo}x</div>
        </div>
        <div class="vic-stat-sep">|</div>
        <div class="vic-stat">
          <div class="vic-stat-label">STAGES</div>
          <div class="vic-stat-val">12 / 12</div>
        </div>
      </div>
      <div class="victory-btn-row">
        <button class="btn gold-btn" onclick="startGame()">▶ PLAY AGAIN</button>
        <button class="btn" onclick="showLeaderboard()">🏆 LEADERBOARD</button>
      </div>
    </div>
  </div>`;
  OVL.style.display='flex';
  _startVictoryParticles();
}

function _startVictoryParticles(){
  const cv=document.getElementById('vc-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const rainbowCols=['#ff0000','#ff8800','#ffff00','#00ff00','#0088ff','#8800ff'];
  const pts=[];
  // Fireworks
  function burst(x,y,col){
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2, spd=80+Math.random()*160;
      pts.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-60,r:2+Math.random()*3,col,life:1.2+Math.random()*.8,maxLife:1.2+Math.random()*.8,type:'spark'});
    }
  }
  // Rising shamrocks
  for(let i=0;i<30;i++) pts.push({x:Math.random()*cv.width,y:cv.height+20,vx:(Math.random()-.5)*40,vy:-(50+Math.random()*100),r:8+Math.random()*10,col:'#00ff88',life:3+Math.random()*2,maxLife:5,type:'shamrock',rot:Math.random()*Math.PI*2,rotV:(Math.random()-.5)*2});
  // Gold coins
  for(let i=0;i<40;i++) pts.push({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*25,vy:-(15+Math.random()*45),r:4+Math.random()*5,col:'#ffd700',life:2.5+Math.random()*2,maxLife:4,type:'coin',rot:Math.random()*Math.PI*2,rotV:(Math.random()-.5)*4});
  // Initial fireworks
  setTimeout(()=>burst(cv.width*.25,cv.height*.35,rainbowCols[0]),100);
  setTimeout(()=>burst(cv.width*.75,cv.height*.3,rainbowCols[2]),350);
  setTimeout(()=>burst(cv.width*.5,cv.height*.2,rainbowCols[4]),600);
  setTimeout(()=>burst(cv.width*.15,cv.height*.45,rainbowCols[1]),900);
  setTimeout(()=>burst(cv.width*.85,cv.height*.4,rainbowCols[5]),1100);
  // Loop fireworks
  const fwInt=setInterval(()=>{
    if(G.state!=='win'){clearInterval(fwInt);return;}
    burst(Math.random()*cv.width,cv.height*(.15+Math.random()*.45),rainbowCols[Math.floor(Math.random()*rainbowCols.length)]);
  },700);
  let last=performance.now();
  function frame(now){
    if(G.state!=='win') return;
    const dt=Math.min((now-last)/1000,.05); last=now;
    cx.clearRect(0,0,cv.width,cv.height);
    let alive=false;
    for(const p of pts){
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      if(p.type==='spark') p.vy+=320*dt;
      p.life-=dt;
      if(p.rot!==undefined) p.rot+=p.rotV*dt;
      if(p.life<=0){
        // Respawn rising elements
        if(p.type==='shamrock'||p.type==='coin'){
          p.x=Math.random()*cv.width; p.y=cv.height+20;
          p.vy=-(50+Math.random()*100); p.life=p.maxLife;
        }
        continue;
      }
      alive=true;
      const a=Math.max(0,p.life/p.maxLife);
      cx.globalAlpha=a*.88;
      if(p.type==='spark'){
        cx.fillStyle=p.col;
        cx.beginPath();cx.arc(p.x,p.y,p.r*(a*.8+.2),0,Math.PI*2);cx.fill();
        // Tail
        cx.strokeStyle=p.col;cx.lineWidth=p.r*.5;cx.globalAlpha=a*.3;
        cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*dt*4,p.y-p.vy*dt*4);cx.stroke();
      } else if(p.type==='shamrock'){
        cx.fillStyle=p.col;
        cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
        for(let j=0;j<3;j++){const ang=j/3*Math.PI*2-Math.PI/2;cx.beginPath();cx.arc(Math.cos(ang)*p.r*.7,Math.sin(ang)*p.r*.7,p.r*.7,0,Math.PI*2);cx.fill();}
        cx.fillRect(-p.r*.12,0,p.r*.25,p.r*1.2);
        cx.restore();
      } else if(p.type==='coin'){
        cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
        cx.fillStyle='#ffd700';cx.beginPath();cx.ellipse(0,0,p.r,p.r*Math.abs(Math.cos(p.rot)),0,0,Math.PI*2);cx.fill();
        cx.fillStyle='#cc8800';cx.beginPath();cx.ellipse(0,0,p.r*.55,p.r*.55*Math.abs(Math.cos(p.rot)),0,0,Math.PI*2);cx.fill();
        cx.restore();
      }
    }
    cx.globalAlpha=1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// showLeaderboard is defined above in GLOBAL LEADERBOARD section

function pauseGame(){
  G.paused=true;
  OVL.innerHTML=`
  <div class="screen-bg-dark" style="gap:16px;">
    <div style="font-family:var(--font-bang);font-size:clamp(38px,7.5vw,88px);color:var(--gold)">PAUSED</div>
    <div style="font-size:clamp(10px,1.1vw,13px);color:rgba(255,255,255,.4)">${G.mode==='story'?`Stage ${G.stageIdx+1}/${STAGES.length} — `:G.mode.toUpperCase()+' — '}${STAGES[G.stageIdx].name}</div>
    <div style="font-size:clamp(10px,1.1vw,13px);color:rgba(255,215,0,.6)">${DIFFICULTIES[SET.diff].icon} ${DIFFICULTIES[SET.diff].name} &nbsp;•&nbsp; ${QUALITIES[SET.quality].icon} ${QUALITIES[SET.quality].name} GRAPHICS</div>
    <button class="btn" onclick="resumeGame()">▶ RESUME</button>
    <button class="btn gold-btn" onclick="window._cycleQ()">🎚 GRAPHICS: ${QUALITIES[SET.quality].name}</button>
    <button class="btn red-btn" onclick="showTitle()">✕ QUIT</button>
  </div>`;
  OVL.style.display='flex';
}
function resumeGame(){G.paused=false;OVL.style.display='none';OVL.innerHTML='';}
function togglePause(){if(G.state==='fight'){if(G.paused)resumeGame();else pauseGame();}}

// ════════════════════════════════════════════════════════════════════
//  GAME FLOW
// ════════════════════════════════════════════════════════════════════
function startGame(){
  G.stageIdx=0;G.score=0;G.hiCombo=0;G.p1Wins=0;G.p2Wins=0;G.roundIdx=0;
  // Always show the fighter profile screen first — name + highscore
  showFighterProfile();
}
function startFight(){G.p1Wins=0;G.p2Wins=0;G.roundIdx=0;G.bossEntered2=false;updateWinIcons();showRoundAnnounce();}
// ════════════════════════════════════════════════════════════════════
//  SURVIVAL MODE — endless waves, escalating difficulty, one life
// ════════════════════════════════════════════════════════════════════
function startSurvival(){
  G.mode='survival'; G.score=0; G.hiCombo=0; G.survWave=1;
  G.p1Wins=0; G.p2Wins=0; G.roundIdx=0;
  AH.sessionStart=performance.now(); AH.scoreLog=[]; AH.stageStart=performance.now();
  survivalNextWave(true);
}
function survivalNextWave(first){
  G.bossEntered2=false;
  // difficulty + backdrop ramp like the story ladder, capped at the final stage
  G.stageIdx=Math.min(STAGES.length-1, G.survWave-1);
  const pool=Object.keys(ROSTER).filter(k=>k!=='paddy');
  const enemyId=pool[Math.floor(Math.random()*pool.length)];
  if(first){ P1=makeFighter('paddy',true,G.stageIdx); }
  else {
    // heal 35% of missing health — survive on momentum, not full resets
    P1.hp=Math.min(P1.maxHp,P1.hp+Math.round((P1.maxHp-P1.hp)*0.35));
    P1.stun=0;P1.stunned=false;P1.state='idle';P1.vx=0;P1.vy=0;P1.hitstun=0;
    P1.projectiles=[];P1._comboTaken=0;P1.combo=0;P1.invincible=0;
  }
  P2=makeFighter(enemyId,false,G.stageIdx);
  P1.x=W*0.25;P2.x=W*0.75;P1.facing=1;P2.facing=-1;P1.y=P2.y=FLOOR_Y();
  floaters=[];hitFX=[];particles=[];coins=[];
  G.state='fight';G.timer=99;G.timerAcc=0;G.paused=false;G._firstHit=false;
  hitStop=0;timeScale=1;slowMoT=0;_koTimer=-1;koFlash=0;G.finishHim=false;
  cam.zoom=1.30;cam.tz=1;cam.mx=W/2;_bgStageId=null;
  showHUD(true);updateHUD();
  curTrack=null;playTrack(getFightTrack());
  const rn=document.getElementById('round-num'); if(rn)rn.textContent=G.survWave;
  document.getElementById('ctrl-hint').style.display='none';
  OVL.style.display='none';OVL.innerHTML='';
  addFloater(W/2,GY-230,'WAVE '+G.survWave,'#ffd700',1.7);
  if(!first) fightSting();
}
function showSurvivalEnd(){
  G.state='survEnd'; stopMusic();
  const best=Math.max(G.survWave-1, +(localStorage.getItem('rbf_surv_best')||0));
  try{localStorage.setItem('rbf_surv_best',best);}catch(_){}
  OVL.innerHTML=`<div class="rr-screen" style="background:radial-gradient(ellipse at 50% 40%, rgba(40,0,8,.97) 0%, rgba(10,0,2,.99) 60%, #000 100%);">
    <div class="rr-vignette"></div>
    <div class="rr-content">
      <div class="rr-ko" style="--accent:#ff2244">SURVIVED</div>
      <div class="rr-winner" style="color:#ffd700;font-size:clamp(26px,4.5vw,52px)">${G.survWave-1} WAVE${G.survWave-1===1?'':'S'}</div>
      <div class="rr-score-line">Score: <span style="color:var(--gold)">${G.score.toLocaleString()}</span> &nbsp;•&nbsp; Best: ${best} waves</div>
      <div style="display:flex;gap:12px;margin-top:18px">
        <button class="btn gold-btn" onclick="startSurvival()">↻ AGAIN</button>
        <button class="btn" onclick="showTitle()">🏠 MENU</button>
      </div>
    </div>
  </div>`;
  OVL.style.display='flex';
}

function startFightLogic(){
  const stage=STAGES[G.stageIdx];
  G.bossEntered2=false;
  if(G.mode==='versus'){
    P1=makeFighter(_sel.p1,true,G.stageIdx);
    P2=makeFighter(_sel.p2,true,G.stageIdx);   // human: no AI stat scaling
    P2.isHuman2=true;
  } else if(G.mode==='training'){
    P1=makeFighter(_sel.p1,true,G.stageIdx);
    P2=makeFighter(_sel.p2,true,G.stageIdx);   // dummy: no stat scaling
    addTrainBar();
  } else {
    P1=makeFighter('paddy',true,G.stageIdx);
    P2=makeFighter(stage.enemy,false,G.stageIdx);
  }
  P1.x=W*0.25; P2.x=W*0.75;
  P2.facing=-1; P1.facing=1;
  P1.y=P2.y=FLOOR_Y();
  floaters=[];hitFX=[];particles=[];coins=[];
  G.state='fight';G.timer=99;G.timerAcc=0;G.paused=false;G._firstHit=false;
  hitStop=0; timeScale=1; slowMoT=0; _koTimer=-1; koFlash=0; G.finishHim=false;
  cam.zoom=1.30; cam.tz=1; cam.mx=W/2; _bgStageId=null;  // dramatic pull-out
  showHUD(true);updateHUD();
  curTrack=null;playTrack(getFightTrack());
  document.getElementById('round-num').textContent=G.roundIdx+1;
  document.getElementById('ctrl-hint').style.display='none';
}
function nextStage(){
  AH.stageStart = performance.now(); // reset stage timer
  G.stageIdx++;G.p1Wins=0;G.p2Wins=0;G.roundIdx=0;showVsScreen();
}
function retryStage(){
  AH.stageStart = performance.now();
  G.p1Wins=0;G.p2Wins=0;G.roundIdx=0;showVsScreen();
}

// ════════════════════════════════════════════════════════════════════
//  HUD
// ════════════════════════════════════════════════════════════════════
const HUD=document.getElementById('hud');
function showHUD(v){HUD.style.display=v?'flex':'none';}
function setW(id,w){const e=document.getElementById(id);if(e)e.style.width=w;}
function hudShake(id){
  const el=document.getElementById(id); if(!el) return;
  el.classList.remove('hud-shake'); void el.offsetWidth; el.classList.add('hud-shake');
  setTimeout(()=>el.classList.remove('hud-shake'),320);
}
function updateHUD(){
  if(!P1||!P2) return;
  const p1p=Math.max(0,P1.hp/P1.maxHp*100), p2p=Math.max(0,P2.hp/P2.maxHp*100);
  setW('p1-hp',p1p+'%'); setW('p2-hp',p2p+'%');
  document.getElementById('p1-hp').classList.toggle('danger',p1p<25);
  document.getElementById('p2-hp').classList.toggle('danger',p2p<25);
  document.getElementById('p1-hp').classList.toggle('raging',!!P1.raging);
  document.getElementById('p2-hp').classList.toggle('raging',!!P2.raging);
  if(P1.hpGhostTimer>0) setW('p1-hpdmg',Math.max(0,P1.hpGhost/P1.maxHp*100)+'%');
  if(P2.hpGhostTimer>0) setW('p2-hpdmg',Math.max(0,P2.hpGhost/P2.maxHp*100)+'%');
  setW('p1-sp',(P1.sp/P1.maxSp*100)+'%');
  const spc=Math.min(100,P1.superMeter/P1.maxSuper*100);
  setW('p1-super',spc+'%');
  document.getElementById('p1-super').classList.toggle('full',P1.superMeter>=P1.maxSuper);
  setW('p1-stun',(P1.stun/P1.maxStun*100)+'%');
  setW('p2-stun',(P2.stun/P2.maxStun*100)+'%');
  const tEl=document.getElementById('timer');
  tEl.textContent=Math.ceil(G.timer);
  tEl.classList.toggle('urgent',G.timer<=10);
  document.getElementById('score').textContent=G.score.toLocaleString();
  document.getElementById('p1-name').textContent=P1.roster.name.split(' ')[0];
  document.getElementById('p2-name').textContent=P2.roster.name.split(' ').slice(-1)[0];
}
function updateWinIcons(){
  document.getElementById('win-icons-p1').innerHTML=Array.from({length:G.p1Wins},()=>'<div class="win-gem"></div>').join('');
  document.getElementById('win-icons-p2').innerHTML=Array.from({length:G.p2Wins},()=>'<div class="win-gem" style="background:var(--red);box-shadow:0 0 8px var(--red)"></div>').join('');
}

// ════════════════════════════════════════════════════════════════════
//  PROJECTILE
// ════════════════════════════════════════════════════════════════════
function spawnProjectile(owner,move){
  owner.projectiles.push({
    x:owner.x+owner.facing*62, y:owner.y-58,
    vx:owner.facing*495, vy:0,
    w:28,h:20,
    dmg:move.dmg, stun:move.stun, kb:move.kb,
    owner, life:2.8, hit:false, angle:0,
    color:owner.roster.color,
  });
}

// ════════════════════════════════════════════════════════════════════
//  COMBAT
// ════════════════════════════════════════════════════════════════════
function applyHit(attacker,defender,move){
  if(defender.invincible>0||defender.state==='dead') return false;

  // ── CLASH: two active attacks meeting cancel in a shower of sparks ──
  if(defender.state==='attack'&&defender.currentMove&&!defender.currentMove.isGrab
     &&!defender.currentMove.projectile&&defender.attackBox!=='done'
     &&!move.isSuper&&!move.isGrab&&move.name!=='Projectile'
     &&Math.abs(attacker.x-defender.x)<=(defender.currentMove.range+34)){
    attacker.attackBox='done'; defender.attackBox='done';
    attacker.vx=-attacker.facing*230; defender.vx=-defender.facing*230;
    attacker.stateTimer=Math.min(attacker.stateTimer,0.24);
    defender.stateTimer=Math.min(defender.stateTimer,0.24);
    attacker.superMeter=Math.min(attacker.maxSuper,attacker.superMeter+14);
    defender.superMeter=Math.min(defender.maxSuper,defender.superMeter+14);
    addHitStop(0.20); doScreenShake(8);
    const cx2=(attacker.x+defender.x)/2;
    spawnHitFX(cx2,defender.y-66,false,true);
    spawnParticles(cx2,defender.y-66,'#ffffff',16,240);
    spawnParticles(cx2,defender.y-66,'#ffd700',10,190);
    addFloater(cx2,defender.y-112,'CLASH!','#ffffff',1.25);
    clangSound();
    return true;
  }

  // ── PARRY CHECK — fresh block press within the parry window ──
  if(defender.parryTimer>0&&defender.parryCooldown<=0&&!move.isSuper){
    defender.parryTimer=0;
    defender.parryCooldown=0.9;
    // stagger attacker
    attacker.hitstun=0.48; attacker.stateTimer=0.48; attacker.state='hurt';
    attacker.vx=-attacker.facing*200; attacker.vy=-60; attacker.onGround=false;
    // reward defender
    defender.superMeter=Math.min(defender.maxSuper,defender.superMeter+55);
    if(defender.isPlayer){addScore(250);defender.combo++;}
    parrySound();
    doScreenShake(6);
    if(defender.isPlayer) spawnCoins(attacker.x,attacker.y-50,4);
    spawnHitFX(defender.x,defender.y-60,false);
    spawnParticles(defender.x,defender.y-60,'#ffd700',22,260);
    addFloater(defender.x,defender.y-95,'PARRY!','#ffd700',1.5);
    showParryLabel();
    updateHUD();
    return true;
  }

  const isBlocking=(defender.state==='block')||(defender.blockHeld&&defender.onGround);
  // ── HIGH/LOW GUARD: lows must be blocked crouching, highs/overheads/
  //    jump-ins must be blocked standing (the core SF mix-up game) ──
  let guardBroken=false;
  if(isBlocking){
    const aerial=!attacker.onGround;
    const mustLow = move.height==='low';
    const mustHigh = move.height==='high' || move.overhead || aerial;
    const lowGuard = !!defender.blockLow || (defender.blockHeld && defender.state==='crouch');
    guardBroken=(mustLow&&!lowGuard)||(mustHigh&&lowGuard);
    if(guardBroken){
      addFloater(defender.x,defender.y-104,mustLow?'HIT LOW!':'HIT HIGH!','#ff8844',0.95);
      spawnParticles(defender.x,defender.y-52,'#ff8844',8,120);
    }
  }
  if(isBlocking&&!guardBroken){
    const chip=Math.max(1,Math.floor(move.dmg*0.1));
    defender.hp=Math.max(0,defender.hp-chip);
    defender.blockStun=0.22; defender.state='block'; defender.stateTimer=0.22;
    defender.blockFlash=0.15; attacker.sp=Math.min(attacker.maxSp,attacker.sp+4);
    blockSound(); spawnBlockFX(defender.x,defender.y-52);
    addFloater(defender.x,defender.y-58,`-${chip}`,'rgba(150,200,255,.9)',0.7);
    attacker.moveLanded=true; // chains work on block too (SF rules)
    updateHUD(); return true;
  }
  let dmg=Math.round((move.dmg+Math.floor(Math.random()*5))*(attacker.raging?1.30:1));
  const aiVs=(G.mode==='story')||(G.mode==='survival')||(G.mode==='training'&&!attacker.isHuman2&&!defender.isHuman2);
  if(aiVs) dmg=Math.max(1,Math.round(dmg*(attacker===P1?DIFF().dmgIn:DIFF().dmgOut)));
  // ── Combo damage scaling: each consecutive hit in a combo deals less ──
  const cmb=defender._comboTaken||0;
  dmg=Math.max(2,Math.round(dmg*Math.max(0.35,1-cmb*0.09)));
  defender._comboTaken=cmb+1;
  // ── ANTI-AIR: grounded attacks swat jump-ins out of the sky ──
  const _antiAir=attacker.onGround&&!defender.onGround&&cmb===0;
  if(_antiAir){
    dmg=Math.round(dmg*1.25);
    addFloater(defender.x,defender.y-108,'ANTI-AIR!','#66ddff',0.9);
  }
  attacker.moveLanded=true;
  if(G.mode==='training'&&attacker===P1){
    if(cmb===0) G._trainDmg=0;
    G._trainDmg=(G._trainDmg||0)+dmg;
    const tde=document.getElementById('train-dmg'); if(tde) tde.textContent=G._trainDmg+' dmg';
  }
  // ── FINISH HIM window: only a heavy/special/super ends it ──
  if(defender._finishable){
    const finisher=move.isSuper||move.ex||['hp','hk','sp2'].includes(move.key)||move.kb>=120;
    if(finisher){
      brutalFinish(attacker,defender);
      return true;
    }
    addFloater(defender.x,defender.y-106,'FINISH WITH A HEAVY!','#ffcc66',0.8);
    dmg=0;
  }
  const hitstunDur=0.1+move.stun*0.009;
  defender.hp=Math.max(0,defender.hp-dmg);
  defender.hitstun=hitstunDur; defender.stateTimer=hitstunDur;
  defender.stun=Math.min(defender.maxStun,defender.stun+move.stun);
  const kbDir=attacker.facing;
  if(defender.onGround){
    defender.vx=kbDir*move.kb*0.8;
    if(move.kb>100){defender.vy=KNOCK_V;defender.onGround=false;}
  } else {
    defender.vx=kbDir*move.kb*0.5; defender.vy=_antiAir?-320:-100; defender.juggle++;
  }
  if(move.isSuper){defender.state='knockdown';defender.vy=KNOCK_V*1.2;defender.onGround=false;}
  else if(_antiAir) defender.state='knockdown';  // swatted out of the sky → floor
  else defender.state='hurt';
  if(defender.stun>=defender.maxStun){
    defender.stunned=true;defender.stunTimer=2.5+G.stageIdx*0.25;defender.stun=0;
    defender.state='stunned';defender.vx=0;
  }
  attacker.sp=Math.min(attacker.maxSp,attacker.sp+Math.floor(dmg*0.5));
  attacker.superMeter=Math.min(attacker.maxSuper,attacker.superMeter+Math.floor(dmg*0.85));
  defender.superMeter=Math.min(defender.maxSuper,defender.superMeter+Math.floor(dmg*0.4));
  // ── FIRST HIT: opening blow of the round pays out (KI style) ──
  if(!G._firstHit){
    G._firstHit=true;
    if(attacker.isPlayer){
      addScore(500); attacker.superMeter=Math.min(attacker.maxSuper,attacker.superMeter+20);
      addFloater(defender.x,defender.y-128,'FIRST HIT! +500','#66ffaa',1.1);
    }
  }
  // ── REVERSAL: punishing right off your own wake-up ──
  if(attacker._revT>0){
    attacker._revT=0;
    attacker.superMeter=Math.min(attacker.maxSuper,attacker.superMeter+16);
    addFloater(attacker.x,attacker.y-122,'REVERSAL!','#bb88ff',1.0);
    if(attacker.isPlayer) addScore(300);
  }
  if(attacker.isPlayer){
    attacker.combo++; G.hiCombo=Math.max(G.hiCombo,attacker.combo);
    attacker._comboDmg=(attacker.combo>1?(attacker._comboDmg||0):0)+dmg;
    addScore(dmg*(1+Math.floor(attacker.combo/3)*0.3));
    if(attacker.combo>=2) showComboLabel(attacker.combo,attacker._comboDmg);
  }
  defender.hpGhostTimer=1.4;
  punchWhoosh(); hitSoundVaried(move.key||'mp');
  spawnHitFX(defender.x,defender.y-52,move.isSuper,!move.isSuper&&(move.key==='hp'||move.key==='hk'||move.kb>=120),['lp','lk'].includes(move.key)?'light':'med');
  spawnParticles(defender.x,defender.y-52,move.isSuper?'#ffaa00':'#ffffff',move.isSuper?22:9,move.isSuper?185:95);
  addFloater(defender.x,defender.y-62,`-${dmg}`,move.isSuper?'#ffaa00':'#fff',move.isSuper?1.0:0.75);
  showHitLabel();
  if(move.dmg>=28||move.isSuper) doScreenShake(move.isSuper?13:7);
  // SF/MK-style hit-stop: heavier hits freeze longer
  addHitStop(move.isSuper?0.13:move.dmg>=28?0.075:0.040);
  if(!attacker.isPlayer) attacker._comboNext=0.5; // AI combo follow-up window
  defender.hurtFlash=0.15;
  if(dmg>=26) hudShake(defender===P1?'hud-p1':'hud-p2');
  updateHUD();
  if(defender.hp<=0){
    defender.hp=0;
    // ── MK-style FINISH HIM: story bosses get a 4s dizzy window first ──
    if((G.mode==='story'||G.mode==='survival')&&!defender.isPlayer&&!defender._finishedOnce&&!move.isSuper){
      defender.hp=1; defender._finishable=true; defender._finishedOnce=true;
      defender._finishT=4; defender.stunned=true; defender.stunTimer=4.3;
      defender.stun=0; defender.state='stunned'; defender.vx=0; defender.vy=0;
      G.finishHim=true;
      showRageLabel('FINISH HIM!');
      phase2Sound(); doScreenShake(10);
      stopMusic();
    } else {
      defender.state='dead';
      defender.vy=-440; defender.vx=attacker.facing*340; defender.onGround=false;
      koFlash=0.20;
    }
  }
  return true;
}

// ── BRUTAL FINISH: the exaggerated cartoon finisher ──
function brutalFinish(att,def){
  def._finishable=false; G.finishHim=false; def.stunned=false;
  def.hp=0; def.state='dead';
  def.vy=-620; def.vx=att.facing*460; def.onGround=false;
  koFlash=0.30; addHitStop(0.20); doScreenShake(24);
  if(att.isPlayer){addScore(5000);addFloater(def.x,def.y-126,'BRUTAL FINISH! +5000','#ff3300',1.55);}
  showRageLabel('BRUTAL!');
  spawnParticles(def.x,def.y-60,'#ffd700',Math.round(40*QUAL().partMul)+6,340);
  spawnParticles(def.x,def.y-60,'#ff3300',Math.round(24*QUAL().partMul)+4,260);
  spawnHitFX(def.x,def.y-60,true);
  koSound(); superSound(); crowdHype=3;
  if(att.isPlayer) spawnCoins(def.x,def.y-60,14);  // the pot spills
  updateHUD();
}

// ════════════════════════════════════════════════════════════════════
//  AI
// ════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════
//  AI v2 — Tactical, adaptive, difficulty-scaled
//  • Anti-airs your jumps  • Whiff-punishes your recovery
//  • Adapts to how often you block  • Chains real combos on hit
//  • Evades projectiles  • Manages spacing like a footsies player
// ════════════════════════════════════════════════════════════════════
const AI_MEM = { pBlockScore:0, pJumpScore:0, pAtkScore:0 };

// AI guard stance: smart AI reads the incoming move's height; dumb AI coin-flips
function aiGuessGuard(e,p){
  const smart=DIFF().smart+STAGES[G.stageIdx].difficulty*0.02;
  const incoming=p.currentMove;
  const correctLow = incoming ? (incoming.height==='low') : Math.random()<0.4;
  return Math.random()<Math.min(0.92,0.35+smart*0.5) ? correctLow : !correctLow;
}

function updateAI(e,p,dt){
  e.blockHeld=false; // AI blocks via state; never let the flag stick (e.g. after training dummy mode)
  // Track player habits (decays over time, builds on observation)
  AI_MEM.pBlockScore=Math.max(0,AI_MEM.pBlockScore-dt*0.06);
  AI_MEM.pJumpScore =Math.max(0,AI_MEM.pJumpScore -dt*0.06);
  if(p.state==='block') AI_MEM.pBlockScore=Math.min(1,AI_MEM.pBlockScore+dt*0.5);
  if(!p.onGround)       AI_MEM.pJumpScore =Math.min(1,AI_MEM.pJumpScore +dt*0.4);
  if(e._comboNext>0) e._comboNext-=dt;

  if(['dead','knockdown','hurt','stunned'].includes(e.state)) return;
  if(['attack','special','super'].includes(e.state)) return;
  const diff=STAGES[G.stageIdx].difficulty;
  const D=DIFF();
  const isMcg=e.roster.isMcg||false;

  // Boss phase 2 — enters at 50% HP
  if(!G.bossEntered2 && e.hp < e.maxHp*0.5){
    G.bossEntered2=true;
    phase2Sound(); doScreenShake(20); addHitStop(0.42); koFlash=0.10;
    addFloater(e.x,e.y-130,'⚡ PHASE 2!','#ff3300',1.5);
    showRageLabel('ENRAGED!');
    e.walkSpd=Math.round(e.walkSpd*1.20);
    e.raging=true;
  }

  // Sass: taunt the downed player from a safe distance (rare, high diff)
  if(['knockdown','getup'].includes(p.state)&&Math.abs(p.x-e.x)>240&&e.onGround&&e.state==='idle'&&diff>=4&&Math.random()<0.006){
    e.state='taunt';e.stateTimer=0.7;e.vx=0;tauntSound();
  }
  const react=Math.max(0.04,(0.34-diff*0.025-(isMcg?0.04:0))*D.react);
  const aggro=Math.min(0.97,(0.32+diff*0.055+(isMcg?0.14:0))*D.aggro);
  // Adaptive defense: blocks more if YOU attack a lot, less if you turtle
  const blockRate=Math.min(0.85,(0.16+diff*0.04)*D.block*(1+AI_MEM.pAtkScore*0.4));
  const smart=Math.min(1,D.smart+diff*0.02);
  const rageActive=e.raging;

  const dx=p.x-e.x, dist=Math.abs(dx);
  const inRange=dist<145;
  const pAtk=['attack','special','super'].includes(p.state);
  e.facing=dx>0?1:-1;
  if(pAtk) AI_MEM.pAtkScore=Math.min(1,AI_MEM.pAtkScore+dt*0.8);
  else AI_MEM.pAtkScore=Math.max(0,AI_MEM.pAtkScore-dt*0.1);

  // ── INSTANT reactions (no AI-timer wait — these are reflexes) ──
  // Anti-air: player jumping in → meet them with a heavy
  if(smart>0.3 && !p.onGround && p.vy>-150 && dist<200 && dist>60 && e.onGround && Math.random()<smart*0.6){
    e.aiTimer=0.1;
    executeMove(e,Math.random()<0.5?'hp':'hk'); return;
  }
  // Projectile evasion: jump or block incoming fireballs
  if(smart>0.25){
    for(const pb of p.projectiles){
      const closing=(pb.vx>0&&e.x>pb.x)||(pb.vx<0&&e.x<pb.x);
      if(closing&&Math.abs(pb.x-e.x)<240&&Math.abs(pb.x-e.x)>80&&e.onGround){
        if(Math.random()<smart*0.55){
          if(Math.random()<0.55){e.vy=e.roster.jumpV;e.onGround=false;e.state='jump';e.vx=e.facing*180;}
          else{e.state='block';e.blockLow=aiGuessGuard(e,p);e.stateTimer=0.30;e.vx=0;}
          return;
        }
      }
    }
  }
  // Combo follow-up: just landed a hit → chain immediately while you're in hitstun
  if(e._comboNext>0 && p.hitstun>0 && inRange && Math.random()<D.combo){
    e._comboNext=0;
    const chain=rageActive?['hp','hk','sp2','super']:['mp','mk','hp','hk'];
    let mv=chain[Math.floor(Math.random()*chain.length)];
    if(mv==='super'&&e.superMeter<e.maxSuper) mv='hp';
    executeMove(e,mv); return;
  }
  // Whiff punish: you're stuck in attack recovery near them → punish hard
  if(smart>0.4 && pAtk && p.currentMove && inRange && p.stateTimer<0.22 && Math.random()<smart*0.7){
    executeMove(e,rageActive?'hk':'hp'); return;
  }

  // ── Deliberate decisions on the AI timer ──
  e.aiTimer-=dt;
  if(e.aiTimer>0) return;
  e.aiTimer=(react+Math.random()*react)*(rageActive?0.48:1.0);
  const effectiveAggro=aggro*(rageActive?1.7:1.0);

  // Block reaction to incoming attacks
  if(pAtk&&inRange&&Math.random()<(rageActive?0.06:blockRate)&&e.onGround){e.state='block';e.blockLow=aiGuessGuard(e,p);e.stateTimer=0.28;e.vx=0;return;}
  // Desperation jump-away at low HP
  if(inRange&&e.hp<e.maxHp*0.22&&!rageActive&&Math.random()<0.2&&e.onGround){e.vy=e.roster.jumpV;e.onGround=false;e.state='jump';e.vx=-e.facing*210;return;}
  // Super when charged
  if(e.superMeter>=e.maxSuper&&inRange&&Math.random()<(rageActive?0.98:0.55+smart*0.35)){executeMove(e,'super');return;}
  // Zoning with projectiles — but smart AI mixes it up if you block a lot
  if(dist>248&&Math.random()<(0.32+diff*0.04)*(AI_MEM.pBlockScore>0.5?0.5:1)){executeMove(e,'sp');return;}
  if((e.id==='darkLep'||e.id==='lepKing'||e.id==='banshee'||e.id==='riverWitch')&&dist>205&&Math.random()<0.26){executeMove(e,'sp2');return;}
  if(isMcg&&dist>158&&Math.random()<0.28){executeMove(e,'sp');return;}

  if(inRange){
    // THROW the turtler: blocking a lot? Smart AI walks up and grabs
    if(dist<GRAB_RANGE+10 && (p.state==='block'||AI_MEM.pBlockScore>0.45) && smart>0.35 && Math.random()<smart*0.5){
      attemptGrab(e); return;
    }
    // Anti-turtle: if you block constantly, smart AI delays and baits instead of mashing
    if(AI_MEM.pBlockScore>0.55 && smart>0.4 && Math.random()<0.35){
      e.vx=-e.facing*e.walkSpd*0.4; e.state='walk'; e.aiTimer=0.16; return;
    }
    if(Math.random()<effectiveAggro){
      const fury=['hp','hp','hp','hk','hk','sp2','super'];
      const heavy=['hp','hp','hk','hk','mp','mk','sp2'];
      const normal=['lp','mp','lk','mk','hp','hk'];
      const pool=rageActive?fury:(diff>=5||isMcg||SET.diff>=2)?heavy:normal;
      executeMove(e,pool[Math.floor(Math.random()*pool.length)]);return;
    }
    if(dist>105&&Math.random()<(rageActive?0.65:0.3)){e.vx=e.facing*DASH_SPD;e.state='dash';e.stateTimer=DASH_DUR;spawnDust(e.x,e.y,6);return;}
  }
  // Footsies spacing: hold just outside your reach, dart in and out
  if(dist>185){e.vx=e.facing*e.walkSpd*(rageActive?1.22:1);e.state='walk';}
  else if(dist<78&&!rageActive){e.vx=-e.facing*e.walkSpd*0.7;e.state='walk';}
  else if(dist<78&&rageActive){e.vx=e.facing*e.walkSpd*0.5;e.state='walk';}
  else if(smart>0.5&&dist>120&&dist<185&&Math.random()<0.3){e.vx=e.facing*e.walkSpd*0.6;e.state='walk';}
  else{e.vx=0;e.state='idle';}
}

// ── THROW SYSTEM — beats block, whiffs on airborne/hitstun targets ──
function attemptGrab(f){
  if(!f.onGround) return false;
  f.state='attack';
  f.currentMove={name:'Grab',key:'grab',dmg:0,kb:0,stun:0,startup:5,active:4,recover:18,range:0,isGrab:true};
  f.stateTimer=0.45; f.vx=0; f.moveLanded=false; f._grabT=0.10;
  punchWhoosh();
  return true;
}
function resolveGrab(att, def){
  if(att.state!=='attack'||!att.currentMove||!att.currentMove.isGrab) return;
  const dist=Math.abs(def.x-att.x);
  const facingOK=(def.x-att.x)*att.facing>-20;
  const grabbable=def.onGround && def.invincible<=0 && def.hitstun<=0 &&
    !['knockdown','getup','dead','hurt','jump'].includes(def.state);
  if(dist<=GRAB_RANGE && facingOK && grabbable){
    // ── THROW TECH: defender pressed grab in time → escape, push apart ──
    const aiTech=!def.isPlayer&&!def.isHuman2&&Math.random()<DIFF().smart*0.22;
    if(def._techT>0||aiTech){
      def._techT=0;
      att.vx=-att.facing*250; def.vx=att.facing*250;
      att.stateTimer=Math.min(att.stateTimer,0.30);
      addFloater((att.x+def.x)/2,def.y-100,'THROW TECH!','#88ddff',1.05);
      blockSound(); spawnParticles((att.x+def.x)/2,def.y-60,'#88ddff',12,170);
      doScreenShake(4);
      return;
    }
    // CONNECT — throws ignore block
    let dmg=GRAB_DMG+Math.floor(Math.random()*5);
    const aiVs=(G.mode==='story')||(G.mode==='survival');
    if(aiVs) dmg=Math.round(dmg*(att===P1?DIFF().dmgIn:DIFF().dmgOut));
    const cmb=def._comboTaken||0;
    dmg=Math.max(2,Math.round(dmg*Math.max(0.35,1-cmb*0.09)));
    def._comboTaken=cmb+1;
    def.hp=Math.max(0,def.hp-dmg);
    def.state='knockdown'; def.vx=att.facing*270; def.vy=-310; def.onGround=false;
    def.hpGhostTimer=1.4; def.hurtFlash=0.2;
    att.superMeter=Math.min(att.maxSuper,att.superMeter+22);
    att.stateTimer=Math.min(att.stateTimer,0.22); // fast recovery on success
    addHitStop(0.11); doScreenShake(8);
    hitSound(220,0.09);
    spawnHitFX(def.x,def.y-60,false);
    spawnParticles(def.x,def.y-60,'#ffcc44',12,160);
    addFloater(def.x,def.y-80,'THROW!','#ffcc44',1.1);
    addFloater(def.x,def.y-56,`-${dmg}`,'#fff',0.8);
    if(att.isPlayer&&G.mode==='story'){att.combo++;addScore(dmg*1.2);}
    updateHUD();
    if(def._finishable){brutalFinish(att,def);return;}
    if(def.hp<=0){
      def.hp=0;
      if((G.mode==='story'||G.mode==='survival')&&!def.isPlayer&&!def._finishedOnce){
        def.hp=1;def._finishable=true;def._finishedOnce=true;def._finishT=4;
        def.stunned=true;def.stunTimer=4.3;def.stun=0;def.state='stunned';def.vx=0;
        G.finishHim=true;showRageLabel('FINISH HIM!');phase2Sound();stopMusic();
      } else {def.state='dead';def.vy=-440;def.vx=att.facing*340;def.onGround=false;koFlash=0.20;}
    }
  } else {
    // WHIFF — stuck in long recovery, punishable
    addFloater(att.x,att.y-90,'WHIFF','rgba(255,255,255,.55)',0.7);
  }
}

// ── Cost-aware executor: deducts meter, used by direct input, buffer & cancels ──
function tryExecute(f,key){
  if(key==='grab') return attemptGrab(f);
  if(key==='super'){ if(f.superMeter<f.maxSuper) return false; executeMove(f,'super'); return true; }
  // ── EX MOVE: enhanced special — costs 50% super meter, golden flash ──
  if(key==='ex'){
    const cost=Math.floor(f.maxSuper*0.5);
    if(f.superMeter<cost) return false;
    f.superMeter-=cost;
    executeMove(f,'sp');
    const m=f.currentMove;
    if(m){
      m.ex=true;
      m.dmg=Math.round(m.dmg*1.45); m.kb=Math.round(m.kb*1.3); m.stun=Math.round(m.stun*1.35);
      f.stateTimer=Math.max(0.1,f.stateTimer-2/60); // faster startup
    }
    f.exFlash=0.45;
    addFloater(f.x,f.y-112,'EX!','#ffee00',1.25);
    spawnParticles(f.x,f.y-65,'#ffee00',16,190);
    chargeSound(); hitSound(640,0.06);
    // buff the just-spawned EX projectile
    const pb=f.projectiles[f.projectiles.length-1];
    if(pb&&!pb.hit&&pb.life>2.7){pb.w=40;pb.dmg=m.dmg;pb.kb=m.kb;pb.stun=m.stun;pb.color='#ffee00';pb.vx*=1.25;}
    return true;
  }
  if(key==='sp'){ if(f.sp<20) return false; f.sp-=20; executeMove(f,'sp'); return true; }
  if(key==='sp2'){ if(f.sp<24) return false; f.sp-=24; executeMove(f,'sp2'); return true; }
  executeMove(f,key); return true;
}

function executeMove(fighter,moveKey){
  const move=fighter.roster.moves[moveKey]; if(!move) return;
  fighter.state=move.isSuper?'super':'attack';
  fighter.stateTimer=(move.startup+move.active+move.recover)/60;
  fighter.currentMove={...move,key:moveKey,activeFramesLeft:move.active};
  fighter.vx=0; fighter.moveLanded=false; fighter.attackBox=null;
  if(move.isSuper){superSound();fighter.superMeter=0;fighter.superFlash=0.5;addSuperFlashOverlay();crowdHype=Math.max(crowdHype,1.8);addHitStop(0.18);}
  if(move.projectile){spawnProjectile(fighter,move);projectileSound();}
  if(move.teleport){doTeleport(fighter,fighter===P1?P2:P1);teleportSnd();}
  if(move.charge) chargeSound();
}

function addSuperFlashOverlay(){
  const d=document.createElement('div');d.className='super-flash-overlay';document.body.appendChild(d);
  setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d);},440);
}
function doTeleport(fighter,target){
  spawnParticles(fighter.x,fighter.y-62,fighter.roster.color,16,125);
  fighter.x=target.x-fighter.facing*88;
  fighter.y=FLOOR_Y(); fighter.onGround=true;
  spawnParticles(fighter.x,fighter.y-62,fighter.roster.color,16,125);
}

// ════════════════════════════════════════════════════════════════════
//  MAIN LOOP
// ════════════════════════════════════════════════════════════════════
function update(ts){
  requestAnimationFrame(update);
  let dt=Math.max(0,Math.min((ts-lastTS)/1000,0.05)); // clamp ≥0: tab-switch / timer quirks can't run time backwards
  lastTS=ts; bgAnim+=dt;
  if(shakeAmt>0) shakeAmt=Math.max(0,shakeAmt-dt*65);

  if(G.state!=='fight'||G.paused){renderBG();return;}

  // ── Hit-stop: freeze the world for impact weight (SF/MK style) ──
  // Inputs pressed during the freeze are buffered, not eaten — this is
  // exactly when players input their cancels.
  if(hitStop>0){
    hitStop-=dt;
    if(P1) bufferInputs(P1,getP1Input());
    if(P2&&G.mode==='versus') bufferInputs(P2,getP2Input());
    render(); clearFrameInputs(); return;
  }
  // ── KO cinematic: slow-motion finish before round result ──
  if(_koTimer>0){
    _koTimer-=dt;
    if(_koTimer<=0){
      _koTimer=-1; timeScale=1;
      const w=(P1.state==='dead'&&P2.state==='dead')?'draw':P1.state==='dead'?'p2':'p1';
      showRoundResult(w); return;
    }
  }
  if(slowMoT>0){ slowMoT-=dt; if(slowMoT<=0) timeScale=1; }
  dt*=timeScale;

  if(G.mode!=='training'){
    G.timerAcc+=dt;
    if(G.timerAcc>=1){G.timerAcc-=1;G.timer=Math.max(0,G.timer-1);}
  }
  if(G.timer<=0&&G.state==='fight'&&_koTimer<0){
    checkKO();
    if(G.state==='fight'){showRoundResult(P1.hp>P2.hp?'p1':P2.hp>P1.hp?'p2':'draw');return;}
  }

  if(crowdHype>0) crowdHype=Math.max(0,crowdHype-dt*0.8);
  if(koFlash>0) koFlash-=dt;
  // ── Low-HP heartbeat: tension layer when the player is nearly out ──
  if(P1.hp>0&&P1.hp<P1.maxHp*0.2&&!G.finishHim){
    G._hbT=(G._hbT??0)-dt;
    if(G._hbT<=0){G._hbT=0.85;heartbeat();}
  }
  const inp=getP1Input();
  if(P1.state!=='dead') updatePlayer(P1,inp,dt);
  if(P2.state!=='dead'){
    if(G.mode==='versus') updatePlayer(P2,getP2Input(),dt);
    else if(G.mode==='training'){
      if(trainOpts.dummy===2) updateAI(P2,P1,dt);
      else if(trainOpts.dummy===1){ P2.blockHeld=P2.onGround; if(P2.state==='idle')P2.vx=0; P2.facing=P1.x>=P2.x?1:-1; }
      else { P2.blockHeld=false; if(['walk','dash'].includes(P2.state)){P2.state='idle';P2.vx=0;} P2.facing=P1.x>=P2.x?1:-1; }
    }
    else updateAI(P2,P1,dt);
  }
  // Training upkeep: infinite HP, no stun-lock spiral, frozen meter refills
  if(G.mode==='training'){
    for(const f of [P1,P2]){
      if(f.state==='dead'){f.state='knockdown';f.hp=1;}
      if(['idle','walk','crouch','block'].includes(f.state)&&f.hitstun<=0){
        if(f.hp<f.maxHp) f.hp=f.maxHp;
        if(f.stun>0&&f._comboTaken===0) f.stun=Math.max(0,f.stun-dt*120);
        f.sp=f.maxSp; f.superMeter=f.maxSuper;
      }
    }
  }
  P1.animT+=dt; P2.animT+=dt;

  updatePhysics(P1,dt); updatePhysics(P2,dt);
  resolveAttacks(P1,P2); resolveAttacks(P2,P1);

  // Projectiles
  for(const owner of [P1,P2]){
    for(let i=owner.projectiles.length-1;i>=0;i--){
      const pb=owner.projectiles[i];
      pb.x+=pb.vx*dt; pb.life-=dt; pb.angle+=dt*8;
      if(pb.hit||pb.life<=0){owner.projectiles.splice(i,1);continue;}
      const target=owner===P1?P2:P1;
      if(!pb.hit&&pb.x>target.x-24&&pb.x<target.x+24&&pb.y>target.y-88&&pb.y<target.y){
        applyHit(owner,target,{dmg:pb.dmg,stun:pb.stun,kb:pb.kb,isSuper:false,name:'Projectile'});
        spawnParticles(pb.x,pb.y,pb.color,12,145);
        pb.hit=true;
      }
    }
  }

  // Timers + Rage detection
  for(const f of [P1,P2]){
    if(['idle','walk','crouch','jump','dash','block'].includes(f.state)) f._comboTaken=0;
    if(f.buf){f.buf.t-=dt; if(f.buf.t<=0) f.buf=null;}
    if(f._grabT>0){ f._grabT-=dt; if(f._grabT<=0) resolveGrab(f, f===P1?P2:P1); }
    if(f._techT>0) f._techT-=dt;
    if(f._revT>0) f._revT-=dt;
    if(f.state==='taunt') f.superMeter=Math.min(f.maxSuper,f.superMeter+dt*42);
    if(f.exFlash>0) f.exFlash-=dt;
    if(f._landT>0) f._landT-=dt;
    if(f._finishT>0){ f._finishT-=dt; if(f._finishT<=0&&f._finishable){f._finishable=false;G.finishHim=false;f.stunned=false;f.hp=0;f.state='dead';f.vy=-260;f.onGround=false;} }
    if(f.hpGhostTimer>0){f.hpGhostTimer-=dt;if(f.hpGhostTimer<=0)f.hpGhost=f.hp;}
    else f.hpGhost=Math.max(f.hp,f.hpGhost-dt*48);
    if(f.hurtFlash>0) f.hurtFlash-=dt;
    if(f.blockFlash>0) f.blockFlash-=dt;
    if(f.superFlash>0) f.superFlash-=dt;
    if(f.rageFlash>0) f.rageFlash-=dt;
    if(f.parryTimer>0) f.parryTimer-=dt;
    if(f.parryCooldown>0) f.parryCooldown-=dt;
  if(f.stunned){f.stunTimer-=dt;if(f.stunTimer<=0&&!f._finishable){f.stunned=false;f.state='idle';}}
    // Rage activation / deactivation
    const nowRaging=f.hp>0&&f.hp<=f.maxHp*0.30;
    if(nowRaging&&!f.raging){
      f.raging=true; f.rageFlash=1.5;
      rageSound();
      doScreenShake(10);
      addFloater(f.x,f.y-118,f.isPlayer?'RAGE MODE!':'ENRAGED!',f.isPlayer?'#ff5500':'#ff0000',1.6);
      showRageLabel(f.isPlayer?'RAGE MODE!':P2.roster.name.split(' ')[0].toUpperCase()+' ENRAGED!');
      spawnParticles(f.x,f.y-65,f.isPlayer?'#ff4400':'#ff0000',28,200);
    } else if(!nowRaging&&f.raging){
      f.raging=false;
    }
  }
  if(P1.state==='idle') P1.combo=0;
  if(P2.state==='idle') P2.combo=0;

  updateCoins(dt);
  // Floaters + particles
  for(let i=floaters.length-1;i>=0;i--){const fl=floaters[i];fl.y-=62*dt;fl.life-=dt;if(fl.life<=0)floaters.splice(i,1);}
  for(let i=hitFX.length-1;i>=0;i--){hitFX[i].life-=dt;if(hitFX[i].life<=0)hitFX.splice(i,1);}
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=410*dt; p.life-=dt;
    if(p.life<=0) particles.splice(i,1);
  }

  checkKO(); updateHUD(); render(); clearFrameInputs();
}

function checkKO(){
  if(G.state!=='fight'||G.mode==='training') return;
  const dead = P1.state==='dead' || P2.state==='dead';
  if(!dead) return;
  if(_koTimer<0){
    _koTimer=1.35; timeScale=0.26; slowMoT=1.30;
    doScreenShake(16); showKOBanner(); crowdHype=3;
  }
}
function showKOBanner(){
  const el=document.getElementById('ko-label'); if(!el) return;
  el.className=''; void el.offsetWidth; el.className='show';
}

function updatePhysics(f,dt){
  if(f.state==='dead'){f.vx*=0.86;f.vy+=GRAVITY*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.y=Math.min(FLOOR_Y(),f.y);return;}
  f.vy+=GRAVITY*dt; f.x+=f.vx*dt; f.y+=f.vy*dt;
  if(f.y>=FLOOR_Y()){
    f.y=FLOOR_Y();f.vy=0;
    if(!f.onGround){
      if(f.state==='knockdown'){
        // ── WAKE-UP OPTIONS: hold back to roll out on rise (AI mixes it in) ──
        const roll=f._wantBack||(!f.isPlayer&&!f.isHuman2&&Math.random()<0.32);
        if(roll){
          f.state='getup';f.stateTimer=0.45;f.invincible=0.52;f._rolling=true;
          f.vx=-f.facing*460; spawnDust(f.x,f.y,7);
          addFloater(f.x,f.y-72,'ROLL','rgba(170,215,255,.75)',0.62);
        } else {f.vx*=0.42;f.state='getup';f.stateTimer=0.62;f.invincible=0.62;}
      }
      else if(f.juggle>0) f.juggle=0;
      // landing squash + dust
      f._landT=0.14;
      if(Math.abs(f.vy)>1||true) spawnDust(f.x,f.y,5);
    }
    f.onGround=true;
    f.vx*=(f.state==='getup'&&f._rolling)?0.945:(f.state==='knockdown'||f.state==='getup')?0.65:0.55;
  } else f.onGround=false;
  const margin=35;
  // ── WALL BOUNCE: airborne knockdowns slam off the edge and pop back up ──
  if(!f.onGround&&f.state==='knockdown'&&Math.abs(f.vx)>260&&(f.x<=margin||f.x>=W-margin)&&!f._wallB){
    f._wallB=true;
    f.vx*=-0.55; f.vy=Math.min(f.vy,-300); f.juggle++;
    addHitStop(0.06); doScreenShake(9);
    spawnParticles(f.x,f.y-70,'#ffffff',12,200);
    spawnHitFX(f.x<W/2?margin+10:W-margin-10,f.y-70,false,true);
    addFloater(f.x,f.y-110,'WALL BOUNCE!','#ffaa44',1.0);
    hitSound(160,0.1);
  }
  if(f.onGround) f._wallB=false;
  f.x=Math.max(margin,Math.min(W-margin,f.x));
  if(f.invincible>0) f.invincible-=dt;
  if(f.stateTimer>0){
    f.stateTimer-=dt;
    if(f.stateTimer<=0){
      if(['attack','special','super'].includes(f.state)){f.state='idle';f.currentMove=null;f.attackBox=null;}
      if(f.state==='hurt') f.state='idle';
      if(f.state==='block') f.state='idle';
      if(f.state==='dash'){f.state='idle';f.vx=0;}
      if(f.state==='getup'){f.state='idle';f._rolling=false;f._revT=0.4;}
      if(f.state==='taunt') f.state='idle';
    }
  }
  if(f.hitstun>0) f.hitstun-=dt;
}

// ── Which attack does this input frame want? (priority order) ──
function desiredAction(p,inp){
  if(inp.grab) return 'grab';
  if(inp.superA) return 'super';
  if(inp.sp&&inp.sp2) return 'ex';   // both specials together = EX move
  if(inp.sp) return 'sp';
  if(inp.sp2) return 'sp2';
  if(inp.hp) return 'hp';
  if(inp.hk) return 'hk';
  if(inp.mp) return 'mp';
  if(inp.mk) return 'mk';
  if(inp.lp) return 'lp';
  if(inp.lk) return 'lk';
  return null;
}

function bufferInputs(p,inp){
  const want=desiredAction(p,inp);
  if(want) p.buf={key:want,t:BUFFER_T};
}

function updatePlayer(p,inp,dt){
  p.blockHeld=false;
  // Throw-tech window: a fresh grab press arms a 0.22s escape window
  if(inp.grab) p._techT=0.22;
  // Wake-up intent: holding away from the opponent at knockdown = back-roll
  p._wantBack=(p.facing>0?inp.left:inp.right);
  if(['knockdown','getup','dead','stunned'].includes(p.state)) return;

  const want=desiredAction(p,inp);

  // ── CHAIN CANCELS: on hit/block, cancel current normal into a stronger
  //    move per the CHAINS table (lights→mediums→heavies→specials→super) ──
  if(['attack','special'].includes(p.state)&&p.currentMove&&p.moveLanded&&!p.currentMove.isGrab){
    const w2=want||(p.buf&&p.buf.key);
    const _ch=CHAINS[p.currentMove.key]||[];
    if(w2&&(_ch.includes(w2)||(w2==='ex'&&_ch.includes('sp')))){
      if(tryExecute(p,w2)){p.buf=null;return;}
    }
  }

  // ── INPUT BUFFER: store presses made while busy; fire when actionable ──
  if(want&&!['idle','walk','jump','crouch','dash'].includes(p.state)){
    p.buf={key:want,t:BUFFER_T};
  }

  if(p.hitstun>0) return;

  // ── Parry window: open for 0.18s on the first frame of block ──
  const blockNow=inp.block&&p.onGround&&['idle','walk','block','crouch'].includes(p.state);
  if(blockNow&&!p.lastBlockState&&p.parryCooldown<=0) p.parryTimer=0.18;
  p.lastBlockState=blockNow;
  p.blockHeld=blockNow;
  if(blockNow){p.state='block';p.blockLow=!!inp.down;p.vx=0;p.stateTimer=0.05;return;}

  const canAct=['idle','walk','jump','crouch','dash'].includes(p.state);
  if(canAct){
    // Auto-face opponent when neutral (needed for versus side-switches)
    const opp=(p===P1)?P2:P1;
    if(opp&&['idle','crouch'].includes(p.state)) p.facing=opp.x>=p.x?1:-1;

    // Buffered input fires first, then fresh input
    const act=(p.buf&&p.buf.key)||want;
    if(act){ p.buf=null; if(tryExecute(p,act)) return; }

    // ── TAUNT: 0.9s of pure disrespect; builds meter, totally punishable ──
    if(inp.taunt&&p.onGround&&p.state!=='jump'){
      p.state='taunt';p.stateTimer=0.9;p.vx=0;
      addFloater(p.x,p.y-128,'☘ HA!','#ffd700',1.0);
      tauntSound();
      return;
    }
    if(inp.up&&p.onGround){p.vy=p.roster.jumpV;p.onGround=false;p.state='jump';}
    if(inp.down&&p.onGround){p.state='crouch';p.vx=0;return;}
    else if(p.state==='crouch'&&!inp.down) p.state='idle';
    const now=performance.now();
    if(inp.rightEdge){if(now-p.lastDirTime.right<240){p.vx=DASH_SPD;p.state='dash';p.stateTimer=DASH_DUR;p.lastDirTime.right=0;spawnDust(p.x,p.y,6);}else p.lastDirTime.right=now;}
    if(inp.leftEdge){if(now-p.lastDirTime.left<240){p.vx=-DASH_SPD;p.state='dash';p.stateTimer=DASH_DUR;p.lastDirTime.left=0;spawnDust(p.x,p.y,6);}else p.lastDirTime.left=now;}
    if(p.state!=='dash'){
      if(inp.right){p.vx=p.walkSpd;p.state='walk';p.facing=1;}
      else if(inp.left){p.vx=-p.walkSpd;p.state='walk';p.facing=-1;}
      else if(p.onGround&&p.state==='walk'){p.vx=0;p.state='idle';}
    }
  }
  p.sp=Math.min(p.maxSp,p.sp+dt*7);
}

function resolveAttacks(attacker,defender){
  if(!attacker.currentMove) return;
  if(!['attack','special','super'].includes(attacker.state)) return;
  const move=attacker.currentMove;
  if(move.projectile||move.teleport||move.isGrab) return;
  // FIX: hitbox is now facing-aware — it used to always extend rightward,
  // which made every left-facing attack (i.e. the AI's) whiff except point-blank
  const hr=move.range, hy=attacker.y-82, hr2=78;
  const hx1=attacker.facing>0 ? attacker.x+22 : attacker.x-22-hr;
  const hx2=hx1+hr;
  const dx=defender.x-24, dy=defender.y-88, dw=48, dh=88;
  if(!(hx2>dx&&hx1<dx+dw&&hy+hr2>dy&&hy<dy+dh)) return;
  if(attacker.attackBox==='done') return;
  attacker.attackBox='done';
  applyHit(attacker,defender,move);
}

// ════════════════════════════════════════════════════════════════════
//  FX HELPERS
// ════════════════════════════════════════════════════════════════════
// ── Lucky coins: physical gold the player can scoop up for meter+score ──
let coins=[];
function spawnCoins(x,y,n){
  for(let i=0;i<n;i++){
    coins.push({x:x+(Math.random()-.5)*30,y:y-20,
      vx:(Math.random()-.5)*340,vy:-(220+Math.random()*240),
      ph:Math.random()*6.28,life:5.5,settled:false});
  }
}
function updateCoins(dt){
  if(!coins.length) return;
  for(let i=coins.length-1;i>=0;i--){
    const c=coins[i];
    c.life-=dt; c.ph+=dt*7;
    if(c.life<=0){coins.splice(i,1);continue;}
    c.vy+=GRAVITY*0.85*dt; c.x+=c.vx*dt; c.y+=c.vy*dt;
    if(c.y>=FLOOR_Y()){c.y=FLOOR_Y();if(Math.abs(c.vy)>60){c.vy*=-0.45;c.vx*=0.7;}else{c.vy=0;c.vx*=0.85;c.settled=true;}}
    c.x=Math.max(20,Math.min(W-20,c.x));
    // magnet + collect: the player scoops them up
    if(P1&&P1.hp>0){
      const dx=P1.x-c.x, dy=(P1.y-60)-c.y, d2=dx*dx+dy*dy;
      if(d2<120*120){c.vx+=dx*8*dt*6;c.vy+=dy*8*dt*6;}
      if(d2<42*42){
        coins.splice(i,1);
        P1.superMeter=Math.min(P1.maxSuper,P1.superMeter+7);
        addScore(150);
        addFloater(c.x,c.y-24,'+☘','#ffd700',0.62);
        coinSound(); updateHUD();
        continue;
      }
    }
  }
}
function drawCoins(){
  for(const c of coins){
    const w2=Math.abs(Math.sin(c.ph))*6+1.4;
    CTX.globalAlpha=Math.min(1,c.life*1.4);
    CTX.fillStyle='#ffd700';
    CTX.beginPath();CTX.ellipse(c.x,c.y-6,w2,7,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#cc8800';
    CTX.beginPath();CTX.ellipse(c.x,c.y-6,Math.max(0.5,w2-2.2),4.6,0,0,Math.PI*2);CTX.fill();
    if(Math.sin(c.ph*1.7)>0.92){
      CTX.fillStyle='#ffffff';
      CTX.beginPath();CTX.arc(c.x+w2*0.4,c.y-9,1.4,0,Math.PI*2);CTX.fill();
    }
  }
  CTX.globalAlpha=1;
}
function spawnDust(x,y,n=6){
  n=Math.max(2,Math.round(n*QUAL().partMul));
  for(let i=0;i<n;i++){
    particles.push({x:x+(Math.random()-.5)*36,y:y-2-Math.random()*6,
      vx:(Math.random()-.5)*120,vy:-(20+Math.random()*60),
      r:2+Math.random()*3,color:'rgba(180,170,150,.5)',life:0.30+Math.random()*0.2});
  }
}
function spawnHitFX(x,y,isSuper,heavy,tier){hitFX.push({type:isSuper?'super':'hit',x,y,life:isSuper?.58:.32,size:isSuper?95:(heavy?64:(tier==='light'?38:48)),heavy:!!heavy,tier:tier||'med'});}

// ── Afterimage trails: ghost silhouettes behind dashes & supers ──
function drawTrail(f){
  if(!QUAL().glow){ if(f._trail) f._trail.length=0; return; }
  if(!f._trail) f._trail=[];
  const active = f.state==='dash' || f.state==='super' || f.superFlash>0;
  if(active && (f._trailT===undefined || bgAnim - f._trailT > 0.028)){
    f._trailT = bgAnim;
    f._trail.push({x:f.x, y:f.y, life:0.26});
    if(f._trail.length > 7) f._trail.shift();
  }
  for(const g of f._trail) g.life -= 0.0167;
  while(f._trail.length && f._trail[0].life <= 0) f._trail.shift();
  if(!f._trail.length) return;
  const sc=f.bodyScale, c=f.roster.color;
  for(const g of f._trail){
    const a=Math.max(0, g.life/0.26);
    CTX.globalAlpha = a*0.30;
    CTX.fillStyle = c;
    CTX.beginPath(); CTX.ellipse(g.x, g.y-62*sc, 20*sc, 50*sc, 0, 0, Math.PI*2); CTX.fill();
    CTX.beginPath(); CTX.arc(g.x, g.y-122*sc, 17*sc, 0, Math.PI*2); CTX.fill();
    CTX.globalAlpha = a*0.18;
    CTX.strokeStyle = '#ffffff'; CTX.lineWidth = 2*sc;
    CTX.beginPath(); CTX.ellipse(g.x, g.y-62*sc, 22*sc, 52*sc, 0, 0, Math.PI*2); CTX.stroke();
  }
  CTX.globalAlpha = 1;
}
function spawnBlockFX(x,y){hitFX.push({type:'block',x,y,life:.28,size:40});}
function addFloater(x,y,text,color,scale=0.7){floaters.push({x,y,text,color,life:.9,scale});}
function showHitLabel(){const el=document.getElementById('hit-label');el.textContent=HIT_STRS[Math.floor(Math.random()*HIT_STRS.length)];el.className='';void el.offsetWidth;el.className='pop';}
function showComboLabel(n,dmg){
  const el=document.getElementById('combo-label');
  const rank=n>=10?'LEGENDARY!':n>=7?'SAVAGE!':n>=5?'GREAT!':n>=3?'GOOD!':'';
  el.innerHTML=n+'x COMBO!'+(dmg?` <span style="font-size:.62em;opacity:.85">${dmg} dmg</span>`:'')
    +(rank?`<div style="font-size:.55em;color:#ffd700;letter-spacing:2px">${rank}</div>`:'');
  el.className='';void el.offsetWidth;el.className='show';
  if(n===5||n===7||n===10) comboSting(n);
}
function comboSting(n){try{const ac=getAC(),mg=getMasterGain();[440,660,880].slice(0,n>=10?3:2).forEach((f0,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f0*(n>=10?1.25:1);o.connect(g);g.connect(mg);const t=ac.currentTime+i*0.06;g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.22);o.start(t);o.stop(t+0.24);});}catch(e){}}
function spawnParticles(x,y,color,count=8,speed=80){
  count=Math.max(2,Math.round(count*QUAL().partMul));
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2,s=speed*(0.4+Math.random()*.8);
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-speed*0.3,color,life:0.38+Math.random()*.28,r:2+Math.random()*3.5});
  }
}
function doScreenShake(amt){shakeAmt=amt;}

// ════════════════════════════════════════════════════════════════════
//  RENDERING
// ════════════════════════════════════════════════════════════════════
function renderBG(){
  CTX.clearRect(0,0,W,H);
  if(G.state==='customize'){drawCustomizeBG();return;}
  drawStageBackground(STAGES[Math.min(G.stageIdx,STAGES.length-1)]);
}

function render(){
  CTX.clearRect(0,0,W,H);
  // ── Dynamic fight camera: zooms with fighter proximity, punches in on KO ──
  if(P1&&P2){
    const mid=(P1.x+P2.x)/2, dist=Math.abs(P1.x-P2.x);
    cam.tz=Math.max(1,Math.min(1.13,1.20-(dist/W)*0.42));
    if(_koTimer>0) cam.tz=1.27;
    if(cam.mx===0) cam.mx=mid;
    cam.mx+=(mid-cam.mx)*0.07;
  }
  cam.zoom+=(cam.tz-cam.zoom)*0.07;
  const camOn=cam.zoom>1.002;
  if(camOn){
    CTX.save();
    CTX.translate(cam.mx,GY*0.94); CTX.scale(cam.zoom,cam.zoom); CTX.translate(-cam.mx,-GY*0.94);
  }
  const sx=shakeAmt>0?(Math.random()-.5)*shakeAmt*2:0;
  const sy=shakeAmt>0?(Math.random()-.5)*shakeAmt*2:0;
  if(shakeAmt>0){CTX.save();CTX.translate(sx,sy);}
  const _stg=STAGES[Math.min(G.stageIdx,STAGES.length-1)];
  drawStageBackground(_stg);
  updateAmbient(_stg.id); drawAmbient();
  // ── SUPER CINEMATIC: world drops to black, burst lines radiate (SF cut-in) ──
  const _supF=(P1&&P1.superFlash>0.30)?P1:(P2&&P2.superFlash>0.30)?P2:null;
  if(_supF){
    const k=Math.min(1,(_supF.superFlash-0.30)/0.18);
    CTX.fillStyle=`rgba(2,0,12,${0.62*k})`;CTX.fillRect(-80,-80,W+160,H+160);
    const sx0=_supF.x, sy0=_supF.y-72;
    for(let i=0;i<20;i++){
      const a=i/20*Math.PI*2+bgAnim*0.7;
      const r1=86+((i*53)%40), r2=r1+170+((i*97)%130);
      CTX.strokeStyle=i%4===0?`rgba(255,215,0,${0.55*k})`:`rgba(255,255,255,${0.42*k})`;
      CTX.lineWidth=i%3===0?3:1.6;
      CTX.beginPath();
      CTX.moveTo(sx0+Math.cos(a)*r1,sy0+Math.sin(a)*r1*0.62);
      CTX.lineTo(sx0+Math.cos(a)*r2,sy0+Math.sin(a)*r2*0.62);
      CTX.stroke();
    }
    // spotlight on the super-er
    const sp2=CTX.createRadialGradient(sx0,sy0,20,sx0,sy0,200);
    sp2.addColorStop(0,`rgba(255,250,210,${0.16*k})`);sp2.addColorStop(1,'transparent');
    CTX.fillStyle=sp2;CTX.beginPath();CTX.arc(sx0,sy0,200,0,Math.PI*2);CTX.fill();
  }
  // Particles behind fighters
  for(const p of particles){
    CTX.globalAlpha=Math.max(0,p.life*2.8);CTX.fillStyle=p.color;
    CTX.beginPath();CTX.arc(p.x,p.y,p.r,0,Math.PI*2);CTX.fill();
  }
  CTX.globalAlpha=1;
  drawCoins();
  if(P2) drawTrail(P2);
  if(P1) drawTrail(P1);
  if(P2) drawFighter(P2);
  if(P1) drawFighter(P1);
  for(const f of [P1,P2]) if(f) for(const pb of f.projectiles) drawProjectile(pb);
  for(const fx of hitFX) drawHitFX(fx);
  // Training-mode hitbox visualizer
  if(G.mode==='training'&&trainOpts.hitboxes&&P1&&P2){
    for(const f of [P1,P2]){
      CTX.strokeStyle='rgba(0,255,120,.8)';CTX.lineWidth=1.5;
      CTX.strokeRect(f.x-24,f.y-88,48,88);
      if(f.currentMove&&['attack','special','super'].includes(f.state)&&!f.currentMove.isGrab&&!f.currentMove.projectile&&f.attackBox!=='done'){
        const hr=f.currentMove.range;
        const hx1=f.facing>0?f.x+22:f.x-22-hr;
        CTX.strokeStyle='rgba(255,40,40,.9)';CTX.lineWidth=2;
        CTX.strokeRect(hx1,f.y-82,hr,78);
      }
      if(f.currentMove&&f.currentMove.isGrab&&f._grabT>0){
        CTX.strokeStyle='rgba(255,210,40,.9)';CTX.lineWidth=2;
        CTX.strokeRect(f.facing>0?f.x:f.x-GRAB_RANGE,f.y-88,GRAB_RANGE,88);
      }
    }
  }
  CTX.textAlign='center';
  for(const fl of floaters){
    CTX.globalAlpha=Math.max(0,fl.life);
    CTX.font=`bold ${Math.floor(24*fl.scale)}px Exo 2,sans-serif`;
    CTX.fillStyle=fl.color;CTX.strokeStyle='rgba(0,0,0,.88)';CTX.lineWidth=3;
    CTX.strokeText(fl.text,fl.x,fl.y);CTX.fillText(fl.text,fl.x,fl.y);
  }
  CTX.globalAlpha=1;CTX.textAlign='left';
  if(shakeAmt>0) CTX.restore();
  if(camOn) CTX.restore();

  // ── Parallax foreground: silhouettes drifting faster than the camera ──
  if(QUAL().postFX) drawForeground(_stg);

  // ── Cinematic post-FX (HIGH quality): vignette + stage color grade ──
  if(QUAL().postFX){
    const zoomDark=Math.min(0.22,(cam.zoom-1)*1.6);
    const v=CTX.createRadialGradient(W/2,H*0.46,H*0.40,W/2,H*0.55,H*0.95);
    v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${0.40+zoomDark})`);
    CTX.fillStyle=v;CTX.fillRect(0,0,W,H);
    const tint=STAGES[Math.min(G.stageIdx,STAGES.length-1)].floorAccent;
    CTX.globalCompositeOperation='overlay';CTX.globalAlpha=0.06;
    CTX.fillStyle=tint;CTX.fillRect(0,0,W,H);
    CTX.globalCompositeOperation='source-over';CTX.globalAlpha=1;
    if(_koTimer>0){
      CTX.globalAlpha=Math.min(0.35,_koTimer*0.3);
      CTX.fillStyle='#ff2200';CTX.globalCompositeOperation='overlay';
      CTX.fillRect(0,0,W,H);
      CTX.globalCompositeOperation='source-over';CTX.globalAlpha=1;
    }
    // ── Cornered: pulsing danger glow on the trapped player's edge ──
    if(P1&&P1.hp>0&&G.state==='fight'&&(P1.x<95||P1.x>W-95)){
      const left=P1.x<95;
      const eg=CTX.createLinearGradient(left?0:W,0,left?W*0.18:W*0.82,0);
      eg.addColorStop(0,`rgba(255,30,30,${0.20+Math.sin(bgAnim*6)*0.08})`);
      eg.addColorStop(1,'transparent');
      CTX.fillStyle=eg;
      CTX.fillRect(left?0:W*0.82,0,W*0.18,H);
    }
  }

  // ── FINISH HIM: desaturate the world + pulsing blood vignette + text ──
  if(G.finishHim){
    CTX.save();
    CTX.globalCompositeOperation='saturation';
    CTX.fillStyle='rgba(128,128,128,0.85)';CTX.fillRect(0,0,W,H);
    CTX.globalCompositeOperation='source-over';
    const fv=CTX.createRadialGradient(W*.5,H*.5,H*.28,W*.5,H*.5,H*.85);
    fv.addColorStop(0,'transparent');
    fv.addColorStop(1,`rgba(160,0,0,${0.30+Math.sin(bgAnim*4.2)*0.12})`);
    CTX.fillStyle=fv;CTX.fillRect(0,0,W,H);
    const pulse=1+Math.sin(bgAnim*6)*0.06;
    CTX.translate(W/2,H*0.24);CTX.scale(pulse,pulse);
    CTX.font=`900 ${Math.floor(H*0.085)}px Bangers, Impact, sans-serif`;
    CTX.textAlign='center';
    CTX.lineWidth=Math.max(4,H*0.012);CTX.strokeStyle='#220000';
    CTX.strokeText('FINISH HIM!',0,0);
    CTX.fillStyle=`rgba(255,${30+Math.floor(Math.sin(bgAnim*8)*20+20)},0,1)`;
    CTX.fillText('FINISH HIM!',0,0);
    CTX.restore();CTX.textAlign='left';
  }
  // ── KO white impact frame ──
  if(koFlash>0){
    CTX.fillStyle=`rgba(255,255,255,${Math.min(1,koFlash/0.22)})`;
    CTX.fillRect(0,0,W,H);
  }
  // ── Rage edge vignette ──
  if(P1&&P1.raging){
    const rv=CTX.createRadialGradient(W*.5,H*.5,H*.3,W*.5,H*.5,H*.82);
    rv.addColorStop(0,'transparent');
    rv.addColorStop(1,`rgba(200,0,0,${0.22+Math.sin(bgAnim*5)*0.07})`);
    CTX.fillStyle=rv;CTX.fillRect(0,0,W,H);
  }
  if(P2&&P2.raging){
    const rv2=CTX.createRadialGradient(W*.5,H*.5,H*.3,W*.5,H*.5,H*.82);
    rv2.addColorStop(0,'transparent');
    rv2.addColorStop(1,`rgba(160,0,0,${0.15+Math.sin(bgAnim*4)*0.05})`);
    CTX.fillStyle=rv2;CTX.fillRect(0,0,W,H);
  }
}

// ════════════════════════════════════════════════════════════════════
//  12 CINEMATIC STAGE BACKGROUNDS
// ════════════════════════════════════════════════════════════════════
// ── Offscreen background cache: stages are expensive (hundreds of
//    gradient ops). We re-render them at a throttled rate into an
//    offscreen canvas and blit each frame. Huge CPU savings. ──
const BGC = document.createElement('canvas');
const BGX = BGC.getContext('2d');
let _bgStageId = null, _bgFrame = 0;

// ── Ambient weather: every stage gets living atmosphere ──
let _amb=[], _ambStage=null;
const WEATHER={
  field:'fireflies', forest:'leaves', cliffs:'mist', bog:'rain',
  castle:'embers', ulster:'autumn', river:'rain', causeway:'mist',
  palace:'goldspark', dublin:'confetti', nightmare:'ash', rainbow:'prism',
};
function updateAmbient(stageId){
  const kind=WEATHER[stageId]; if(!kind||QUAL().partMul<0.5){_amb.length=0;return;}
  if(_ambStage!==stageId){_amb.length=0;_ambStage=stageId;}
  const cap=Math.round((kind==='rain'?70:26)*QUAL().partMul);
  const spawnN=kind==='rain'?3:1;
  if(_amb.length<cap) for(let s=0;s<spawnN;s++){
    const r=Math.random();
    if(kind==='rain') _amb.push({k:kind,x:Math.random()*(W+200)-100,y:-12,vx:-90,vy:620+Math.random()*160,life:3});
    else if(kind==='leaves'||kind==='autumn') _amb.push({k:kind,x:Math.random()*W,y:-10,vx:(Math.random()-.5)*40,vy:34+Math.random()*30,ph:r*6.28,rot:r*6.28,life:20,col:kind==='autumn'?(r<0.5?'#cc6622':'#aa8822'):(r<0.5?'#2a8833':'#56aa44')});
    else if(kind==='embers'||kind==='ash') _amb.push({k:kind,x:Math.random()*W,y:H*0.9,vx:(Math.random()-.5)*26,vy:-(28+Math.random()*60),ph:r*6.28,life:6,col:kind==='ash'?'#888':(r<0.5?'#ff7722':'#ffaa33')});
    else if(kind==='mist') _amb.push({k:kind,x:Math.random()<0.5?-80:W+80,y:H*(0.45+Math.random()*0.4),vx:(Math.random()<0.5?1:-1)*(8+Math.random()*14),vy:0,r:50+Math.random()*90,life:30});
    else if(kind==='fireflies') _amb.push({k:kind,x:Math.random()*W,y:H*(0.3+Math.random()*0.5),vx:(Math.random()-.5)*28,vy:(Math.random()-.5)*18,ph:r*6.28,life:9});
    else if(kind==='goldspark'||kind==='prism') _amb.push({k:kind,x:Math.random()*W,y:Math.random()*H*0.8,vx:(Math.random()-.5)*16,vy:-(8+Math.random()*22),ph:r*6.28,life:4,hue:Math.floor(r*360)});
    else if(kind==='confetti') _amb.push({k:kind,x:Math.random()*W,y:-8,vx:(Math.random()-.5)*60,vy:60+Math.random()*60,ph:r*6.28,rot:r*6.28,life:14,col:['#ff5555','#ffd700','#55ff88','#5599ff','#ff88dd'][Math.floor(r*5)]});
  }
  const dt=0.0167;
  for(let i=_amb.length-1;i>=0;i--){
    const p=_amb[i];
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.life-=dt;
    if(p.ph!==undefined){p.ph+=dt*2;p.x+=Math.sin(p.ph)*(p.k==='leaves'||p.k==='autumn'||p.k==='confetti'?38:14)*dt;}
    if(p.rot!==undefined)p.rot+=dt*2.4;
    if(p.life<=0||p.y>H+24||p.y<-40||p.x<-220||p.x>W+220)_amb.splice(i,1);
  }
}
function drawAmbient(){
  if(!_amb.length) return;
  for(const p of _amb){
    if(p.k==='rain'){
      CTX.strokeStyle='rgba(170,200,235,.34)';CTX.lineWidth=1.4;
      CTX.beginPath();CTX.moveTo(p.x,p.y);CTX.lineTo(p.x-p.vx*0.022,p.y-p.vy*0.022);CTX.stroke();
    } else if(p.k==='leaves'||p.k==='autumn'||p.k==='confetti'){
      CTX.save();CTX.translate(p.x,p.y);CTX.rotate(p.rot);
      CTX.globalAlpha=Math.min(1,p.life*0.6);CTX.fillStyle=p.col;
      CTX.beginPath();CTX.ellipse(0,0,5,2.6,0,0,Math.PI*2);CTX.fill();
      CTX.restore();CTX.globalAlpha=1;
    } else if(p.k==='embers'||p.k==='ash'){
      CTX.globalAlpha=(0.35+Math.sin(p.ph*3)*0.25)*Math.min(1,p.life);
      CTX.fillStyle=p.col;CTX.beginPath();CTX.arc(p.x,p.y,1.6+Math.sin(p.ph)*0.6,0,Math.PI*2);CTX.fill();
      CTX.globalAlpha=1;
    } else if(p.k==='mist'){
      CTX.globalAlpha=0.06+Math.sin(p.life)*0.015;
      CTX.fillStyle='#cde0ee';CTX.beginPath();CTX.arc(p.x,p.y,p.r,0,Math.PI*2);CTX.fill();
      CTX.globalAlpha=1;
    } else if(p.k==='fireflies'){
      const tw=0.25+Math.max(0,Math.sin(p.ph*2.6))*0.65;
      CTX.globalAlpha=tw;CTX.fillStyle='#aaff66';
      CTX.beginPath();CTX.arc(p.x,p.y,2.1,0,Math.PI*2);CTX.fill();
      CTX.globalAlpha=tw*0.3;CTX.beginPath();CTX.arc(p.x,p.y,5,0,Math.PI*2);CTX.fill();
      CTX.globalAlpha=1;
    } else if(p.k==='goldspark'||p.k==='prism'){
      CTX.globalAlpha=0.4+Math.sin(p.ph*3)*0.3;
      CTX.fillStyle=p.k==='prism'?`hsl(${(p.hue+bgAnim*80)%360},100%,70%)`:'#ffd966';
      CTX.beginPath();CTX.arc(p.x,p.y,1.8,0,Math.PI*2);CTX.fill();
      CTX.globalAlpha=1;
    }
  }
}

// ── Foreground silhouette layer (drawn over fighters, parallax-offset) ──
const FG_KIND={
  field:'grass', forest:'grass', ulster:'grass', rainbow:'grass',
  bog:'reeds', river:'reeds',
  cliffs:'rocks', causeway:'rocks', castle:'rocks', nightmare:'rocks',
};
function drawForeground(stage){
  const kind=FG_KIND[stage.id]; if(!kind) return;
  // depth illusion: foreground shifts opposite to camera focus, amplified
  const par=-(cam.mx-W/2)*0.22*(cam.zoom-0.6);
  const baseY=GY+26;
  CTX.save();
  CTX.translate(par,(cam.zoom-1)*46);
  CTX.fillStyle='rgba(4,8,3,0.88)';
  const n=Math.round(W/46);
  for(let i=0;i<=n;i++){
    const h0=Math.abs(Math.sin(i*13.37))     // deterministic per-tuft
    const x0=i*46+Math.sin(i*7.1)*12;
    if(kind==='grass'){
      const hgt=26+h0*34, sway=Math.sin(bgAnim*1.4+i)*4;
      CTX.beginPath();
      CTX.moveTo(x0-7,baseY+40);
      CTX.quadraticCurveTo(x0-4+sway,baseY+40-hgt*0.6,x0+sway*1.6,baseY+40-hgt);
      CTX.quadraticCurveTo(x0+4+sway,baseY+40-hgt*0.6,x0+7,baseY+40);
      CTX.closePath();CTX.fill();
      if(i%3===0){
        const hgt2=hgt*0.6;
        CTX.beginPath();
        CTX.moveTo(x0+14,baseY+40);
        CTX.quadraticCurveTo(x0+16+sway,baseY+40-hgt2*0.7,x0+13+sway,baseY+40-hgt2);
        CTX.quadraticCurveTo(x0+18+sway,baseY+40-hgt2*0.5,x0+21,baseY+40);
        CTX.closePath();CTX.fill();
      }
    } else if(kind==='reeds'){
      if(i%2) continue;
      const hgt=44+h0*52, sway=Math.sin(bgAnim*1.1+i*1.7)*6;
      CTX.lineWidth=3;CTX.strokeStyle='rgba(4,8,3,0.85)';
      CTX.beginPath();CTX.moveTo(x0,baseY+42);
      CTX.quadraticCurveTo(x0+sway*0.5,baseY+42-hgt*0.6,x0+sway,baseY+42-hgt);CTX.stroke();
      CTX.fillStyle='rgba(8,6,3,0.85)';
      CTX.beginPath();CTX.ellipse(x0+sway,baseY+40-hgt,3.4,9,sway*0.02,0,Math.PI*2);CTX.fill();
      CTX.fillStyle='rgba(4,8,3,0.88)';
    } else if(kind==='rocks'){
      if(i%3) continue;
      const w2=24+h0*34, hh=12+h0*20;
      CTX.beginPath();
      CTX.moveTo(x0-w2/2,baseY+42);
      CTX.quadraticCurveTo(x0-w2*0.2,baseY+42-hh,x0+w2*0.15,baseY+42-hh*0.85);
      CTX.quadraticCurveTo(x0+w2*0.45,baseY+42-hh*0.4,x0+w2/2,baseY+42);
      CTX.closePath();CTX.fill();
    }
  }
  CTX.restore();
}

function drawStageBackground(stage){
  _bgFrame++;
  const skip = QUAL().bgSkip;
  if (_bgStageId !== stage.id || _bgFrame % skip === 0 || BGC.width === 0) {
    if (BGC.width !== CVS.width || BGC.height !== CVS.height) {
      BGC.width = CVS.width; BGC.height = CVS.height;
      BGX.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    const main = CTX; CTX = BGX;
    try {
      CTX.clearRect(0, 0, W, H);
      drawStageBackgroundRaw(stage);
    } catch (err) {
      // Fail-safe: never show a blank arena
      const g = CTX.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1c1444'); g.addColorStop(.6, '#0e0a28'); g.addColorStop(1, '#060414');
      CTX.fillStyle = g; CTX.fillRect(0, 0, W, H);
      try { drawGround(stage); } catch (e2) {}
      console.warn('Stage render error (using fallback):', stage.id, err);
    }
    CTX = main;
    _bgStageId = stage.id;
  }
  CTX.drawImage(BGC, 0, 0, BGC.width, BGC.height, 0, 0, W, H);
}

function drawStageBackgroundRaw(stage){
  const t=bgAnim;
  switch(stage.id){
    case 'field':    drawFieldStage(t);   break;
    case 'forest':   drawForestStage(t);  break;
    case 'cliffs':   drawCliffsStage(t);  break;
    case 'bog':      drawBogStage(t);     break;
    case 'castle':   drawCastleStage(t);  break;
    case 'ulster':   drawUlsterStage(t);  break;
    case 'river':    drawRiverStage(t);   break;
    case 'causeway': drawCausewayStage(t);break;
    case 'palace':   drawPalaceStage(t);  break;
    case 'dublin':   drawDublinStage(t);  break;
    case 'nightmare':drawNightmareStage(t);break;
    case 'rainbow':  drawRainbowStage(t); break;
    default:         drawFieldStage(t);
  }
  drawGround(stage);
}

// Shared helpers
function drawStars(count,t,c='#fff',maxY=0.55){
  for(let i=0;i<count;i++){
    const sx=(i*173.3+47)%W, sy=(i*97.7+23)%(GY*maxY);
    CTX.globalAlpha=0.2+Math.abs(Math.sin(t*0.85+i*0.4))*0.7;
    CTX.fillStyle=c;CTX.beginPath();CTX.arc(sx,sy,.7+Math.sin(i)*.3,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
}
function drawMoon(mx,my,mr,glowC='#ffe090',faceC='rgba(8,4,18,.65)',offset=0.3){
  const g=CTX.createRadialGradient(mx,my,mr*.5,mx,my,mr*3.5);
  g.addColorStop(0,glowC+'44');g.addColorStop(1,'transparent');
  CTX.fillStyle=g;CTX.beginPath();CTX.arc(mx,my,mr*3.5,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#ffe8a0';CTX.beginPath();CTX.arc(mx,my,mr,0,Math.PI*2);CTX.fill();
  CTX.fillStyle=faceC;CTX.beginPath();CTX.arc(mx+mr*offset,my-mr*.08,mr*.88,0,Math.PI*2);CTX.fill();
}
function drawCrowd(y,count,t,base=[22,8,4]){
  // Crowd goes wild on supers and KOs (crowdHype set by combat events)
  const hype=Math.min(crowdHype,3);
  for(let i=0;i<count;i++){
    const cx=W*(i/count+0.008),cy=y;
    const jump=hype>0?Math.max(0,Math.sin(t*(6+hype*2)+i*1.7))*hype*7:0;
    const h=20+Math.sin(t*(1.5+hype*2)+i*.8)*(4+hype*3)+(i%4)*4;
    CTX.fillStyle=`rgba(${base[0]+i%14},${base[1]+i%8},${base[2]+i%6},.85)`;
    CTX.beginPath();CTX.ellipse(cx,cy-h/2-jump,10,h/2,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#1a1010';CTX.beginPath();CTX.arc(cx,cy-h-8-jump,8,0,Math.PI*2);CTX.fill();
    // Arms up when hyped
    if(hype>0.4&&i%2===0){
      CTX.strokeStyle=`rgba(${base[0]+30},${base[1]+20},${base[2]+15},.8)`;CTX.lineWidth=3;
      CTX.beginPath();CTX.moveTo(cx-7,cy-h-jump);CTX.lineTo(cx-13,cy-h-14-jump-Math.sin(t*8+i)*4);CTX.stroke();
      CTX.beginPath();CTX.moveTo(cx+7,cy-h-jump);CTX.lineTo(cx+13,cy-h-14-jump-Math.cos(t*8+i)*4);CTX.stroke();
    }
  }
}
function drawTree(x,groundY,height,color){
  CTX.fillStyle='#5a3a10';CTX.fillRect(x-6,groundY-height*.32,12,height*.34);
  for(let tier=0;tier<4;tier++){
    const ty=groundY-height*(0.32+tier*.16),fw=42+tier*18;
    CTX.fillStyle=color;
    CTX.beginPath();CTX.moveTo(x,ty-height*.18);CTX.lineTo(x-fw,groundY-height*(.22+tier*.14));CTX.lineTo(x+fw,groundY-height*(.22+tier*.14));CTX.closePath();CTX.fill();
  }
}

// ── Stage 1: The Cursed Shamrock Field ────────────────────────────
function drawFieldStage(t){
  // Deep sky with aurora shimmer
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#02060a');g.addColorStop(.35,'#061208');g.addColorStop(.7,'#0a1e06');g.addColorStop(1,'#142c0a');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Aurora borealis effect
  for(let i=0;i<4;i++){
    const ax=W*(0.1+i*.22), aw=W*0.32, ay=GY*(0.06+i*.03);
    CTX.globalAlpha=0.04+Math.sin(t*.4+i)*0.03;
    const ag=CTX.createLinearGradient(ax,ay,ax,ay+GY*.22);
    ag.addColorStop(0,'rgba(0,255,80,0)');ag.addColorStop(.4,'rgba(0,200,80,0.35)');ag.addColorStop(1,'rgba(0,100,40,0)');
    CTX.fillStyle=ag;CTX.beginPath();CTX.ellipse(ax+aw/2,ay+GY*.1,aw/2,GY*.12,Math.sin(t*.2+i)*.15,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawStars(80,t,'#ccffcc',0.42);
  // Large glowing moon with halo
  const mx=W*.82,my=H*.09,mr=42;
  const mg1=CTX.createRadialGradient(mx,my,mr*.5,mx,my,mr*5);
  mg1.addColorStop(0,'rgba(100,255,100,.22)');mg1.addColorStop(1,'transparent');
  CTX.fillStyle=mg1;CTX.beginPath();CTX.arc(mx,my,mr*5,0,Math.PI*2);CTX.fill();
  drawMoon(mx,my,mr,'#aaff88','rgba(2,10,2,.58)',0.28);
  // Moon halo ring
  CTX.strokeStyle='rgba(0,255,100,.08)';CTX.lineWidth=12;CTX.beginPath();CTX.arc(mx,my,mr*1.8,0,Math.PI*2);CTX.stroke();
  // Far rolling hills — 5 parallax layers
  [[.22,'#060e04','#09160a'],[.32,'#081408','#0c1c0c'],[.44,'#0a1a08','#10240c'],[.56,'#0e220a','#142e0e'],[.66,'#122808','#1a3810']].forEach(([yf,c1,c2],li)=>{
    const yOff=GY*yf;
    const hg=CTX.createLinearGradient(0,yOff,0,GY);
    hg.addColorStop(0,c1);hg.addColorStop(1,c2);
    CTX.fillStyle=hg;CTX.beginPath();CTX.moveTo(0,GY);
    for(let x=0;x<=W;x+=W/14) CTX.lineTo(x,yOff+Math.sin(x/W*Math.PI*(2.5+li*.5)+li*1.2)*GY*0.055);
    CTX.lineTo(W,GY);CTX.closePath();CTX.fill();
  });
  // Celtic stone arch in mid background
  const archX=W*0.5,archY=GY*0.52;
  CTX.fillStyle='#0e1e0a';
  CTX.fillRect(archX-80,archY,28,GY*0.5); // left pillar
  CTX.fillRect(archX+52,archY,28,GY*0.5); // right pillar
  CTX.beginPath();CTX.arc(archX,archY,80,Math.PI,0);CTX.fill(); // arch top
  CTX.fillStyle='#0a1808';
  CTX.beginPath();CTX.arc(archX,archY,60,Math.PI,0);CTX.fill(); // arch inner
  // Glowing cursed shamrocks field
  for(let i=0;i<30;i++){
    const sx=W*(i/30+Math.sin(i*0.9)*0.015), sy=GY*(0.62+Math.sin(i*0.65)*0.14);
    const ss=0.5+Math.sin(i*1.7)*0.4, glow=0.3+Math.abs(Math.sin(t*1.1+i))*.42;
    CTX.globalAlpha=glow;
    CTX.fillStyle='#00cc44';
    [-1,0,1].forEach(ox=>{CTX.beginPath();CTX.ellipse(sx+ox*5*ss,sy,5*ss,4*ss,ox*.4,0,Math.PI*2);CTX.fill();});
    CTX.beginPath();CTX.ellipse(sx,sy-4*ss,5*ss,4*ss,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#007722';CTX.fillRect(sx-.8,sy,1.6,8*ss);
  }CTX.globalAlpha=1;
  // Floating cursed shamrock orbs
  for(let i=0;i<10;i++){
    const cx=(i*143+t*20*(i%2?1:-1))%(W+100)-50, cy=GY*(0.15+i*.03)+Math.sin(t+i)*14;
    CTX.globalAlpha=0.25+Math.abs(Math.sin(t*.85+i))*.42;
    const rg=CTX.createRadialGradient(cx,cy,0,cx,cy,24);
    rg.addColorStop(0,'rgba(0,255,68,.8)');rg.addColorStop(1,'transparent');
    CTX.fillStyle=rg;CTX.beginPath();CTX.arc(cx,cy,24,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#00ff44';CTX.globalAlpha=0.65;CTX.beginPath();CTX.arc(cx,cy,3.5,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Fireflies
  for(let i=0;i<20;i++){
    const fx=(i*177+t*12*(i%3===0?-1:1)+t*4)%(W+80)-40, fy=GY*(.45+i*.02)+Math.sin(t*1.4+i)*18;
    CTX.globalAlpha=Math.abs(Math.sin(t*2.5+i*0.8))*0.85;
    CTX.fillStyle='#ccff44';CTX.beginPath();CTX.arc(fx,fy,2.2,0,Math.PI*2);CTX.fill();
    const ffg=CTX.createRadialGradient(fx,fy,0,fx,fy,8);
    ffg.addColorStop(0,'rgba(180,255,60,.35)');ffg.addColorStop(1,'transparent');
    CTX.fillStyle=ffg;CTX.beginPath();CTX.arc(fx,fy,8,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Crowd
  drawCrowd(GY,40,t,[16,28,8]);
}

// ── Stage 2: Dark Leprechaun's Lair ───────────────────────────────
function drawForestStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#161038');g.addColorStop(.4,'#1e164c');g.addColorStop(.8,'#281c60');g.addColorStop(1,'#322470');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Big atmospheric moon glow filling the sky
  const mg2=CTX.createRadialGradient(W*.2,H*.1,0,W*.2,H*.1,W*.55);
  mg2.addColorStop(0,'rgba(150,150,255,.30)');mg2.addColorStop(.45,'rgba(110,100,230,.12)');mg2.addColorStop(1,'transparent');
  CTX.fillStyle=mg2;CTX.fillRect(0,0,W,GY);
  drawStars(100,t,'#ccccff',0.52);
  drawMoon(W*.2,H*.1,52,'#aabbff','rgba(20,16,60,.6)',0.25);
  // Volumetric moonlight shafts
  for(let i=0;i<4;i++){
    const bx=W*(0.12+i*0.07);
    CTX.globalAlpha=0.10+Math.sin(t*0.6+i)*0.04;
    const sg2=CTX.createLinearGradient(bx,0,bx+W*0.18,GY);
    sg2.addColorStop(0,'rgba(170,180,255,.55)');sg2.addColorStop(1,'transparent');
    CTX.fillStyle=sg2;
    CTX.beginPath();CTX.moveTo(bx,0);CTX.lineTo(bx+50,0);CTX.lineTo(bx+W*0.20,GY);CTX.lineTo(bx+W*0.12,GY);CTX.closePath();CTX.fill();
  }CTX.globalAlpha=1;
  // Stone dungeon wall segments
  for(let i=0;i<16;i++){
    const wx=W*(i/16), wh=GY*.08+Math.sin(i*1.3)*GY*.04;
    CTX.fillStyle=i%2===0?'#221a58':'#1c1448';
    CTX.fillRect(wx,0,W/16+1,wh);
    CTX.strokeStyle='rgba(120,100,220,.45)';CTX.lineWidth=1;CTX.strokeRect(wx,0,W/16+1,wh);
  }
  // Dark twisted trees — 3 parallax layers
  const treeX=[.01,.07,.14,.22,.31,.41,.51,.6,.69,.78,.86,.93,.99];
  const treeH=[.58,.5,.66,.54,.7,.48,.62,.56,.64,.52,.6,.54,.58];
  [['#100a38','#141048'],['#1a1458','#201868'],['#2a2080','#322692']].forEach((cols,layer)=>{
    treeX.forEach((tx,i)=>{
      if(i%3!==layer%3) return;
      const col=cols[i%2];
      CTX.fillStyle='#3a2808';CTX.fillRect(tx*W-5,GY-treeH[i]*GY*.35,10,treeH[i]*GY*.37);
      for(let tier=0;tier<4;tier++){
        const ty=GY-treeH[i]*GY*(0.3+tier*.16),fw=38+tier*16;
        CTX.fillStyle=col;
        CTX.beginPath();CTX.moveTo(tx*W,ty-treeH[i]*GY*.17);CTX.lineTo(tx*W-fw,GY-treeH[i]*GY*(.2+tier*.13));CTX.lineTo(tx*W+fw,GY-treeH[i]*GY*(.2+tier*.13));CTX.closePath();CTX.fill();
      }
      // Spider web in top corner of trees
      // (FIX: 'ty' was scoped inside the tier loop above — referencing it
      //  here threw a ReferenceError that blanked the whole stage)
      if(i%4===0){
        const webY=GY-treeH[i]*GY*(0.3+3*.16)-treeH[i]*GY*.1;
        CTX.strokeStyle='rgba(190,170,255,.22)';CTX.lineWidth=0.8;
        for(let r=0;r<3;r++){for(let a2=0;a2<6;a2++){const ra=a2/6*Math.PI*2;CTX.beginPath();CTX.moveTo(tx*W,webY);CTX.lineTo(tx*W+Math.cos(ra)*(10+r*8),webY+Math.sin(ra)*(10+r*8));CTX.stroke();}}
      }
    });
  });
  // Cauldron in background
  const cax=W*0.52, cay=GY*0.64;
  CTX.fillStyle='#1a1a1a';CTX.beginPath();CTX.ellipse(cax,cay,38,22,0,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(cax,cay-6,32,18,0,0,Math.PI);CTX.fill();
  // Cauldron glow
  const cg=CTX.createRadialGradient(cax,cay,0,cax,cay,44);
  cg.addColorStop(0,'rgba(80,255,60,.35)');cg.addColorStop(1,'transparent');
  CTX.fillStyle=cg;CTX.globalAlpha=0.5+Math.sin(t*2)*0.2;
  CTX.beginPath();CTX.arc(cax,cay,44,0,Math.PI*2);CTX.fill();CTX.globalAlpha=1;
  // Smoke from cauldron
  for(let i=0;i<5;i++){
    const sx=cax+Math.sin(t*1.2+i)*14, sy=cay-25-i*18-((t*22+i*30)%60);
    CTX.globalAlpha=Math.max(0,0.22-i*0.04);
    CTX.fillStyle='rgba(120,255,80,.4)';
    CTX.beginPath();CTX.arc(sx,sy,10+i*3,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Wall torches
  [W*.1,W*.9].forEach(tx=>{
    const ty=GY*0.32, fl=0.55+Math.sin(t*5+tx)*.35;
    CTX.fillStyle='#5a3010';CTX.fillRect(tx-4,ty,8,22);
    CTX.globalAlpha=fl;
    const tfg=CTX.createRadialGradient(tx,ty-10,0,tx,ty-10,32);
    tfg.addColorStop(0,'rgba(255,160,20,.9)');tfg.addColorStop(.5,'rgba(200,80,10,.5)');tfg.addColorStop(1,'transparent');
    CTX.fillStyle=tfg;CTX.beginPath();CTX.arc(tx,ty-10,32,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,120,20,.9)';CTX.beginPath();CTX.moveTo(tx-5,ty);CTX.quadraticCurveTo(tx+Math.sin(t*6)*6,ty-20,tx,ty-28);CTX.lineTo(tx+5,ty);CTX.closePath();CTX.fill();
  });CTX.globalAlpha=1;
  // Bat swarm flying across
  for(let i=0;i<7;i++){
    const bx=((i*180+t*90*(i%2?1:-1)+500)%(W+200))-100;
    const by=GY*(0.08+i*.05)+Math.sin(t*3+i)*18;
    CTX.fillStyle='#1a0a2a';CTX.globalAlpha=0.7;
    CTX.beginPath();CTX.ellipse(bx,by,5,3,Math.sin(t*6+i),0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.moveTo(bx-12,by+2);CTX.quadraticCurveTo(bx-6,by-7,bx,by+2);CTX.fill();
    CTX.beginPath();CTX.moveTo(bx+12,by+2);CTX.quadraticCurveTo(bx+6,by-7,bx,by+2);CTX.fill();
  }CTX.globalAlpha=1;
  // Purple magical orbs
  for(let i=0;i<16;i++){
    const ox=(i*139+Math.sin(t*.75+i)*32)%W, oy=GY*(.1+(i*53%72)/100)+Math.cos(t*.9+i)*19;
    CTX.globalAlpha=.22+Math.abs(Math.sin(t*1.5+i))*.55;
    const og=CTX.createRadialGradient(ox,oy,0,ox,oy,11);
    og.addColorStop(0,'#bb44ff');og.addColorStop(1,'transparent');
    CTX.fillStyle=og;CTX.beginPath();CTX.arc(ox,oy,11,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#dd66ff';CTX.beginPath();CTX.arc(ox,oy,2.8,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Dripping green slime
  for(let i=0;i<8;i++){
    const dx=W*(0.1+i*.11);
    const dLen=GY*(0.04+Math.sin(t*0.7+i)*.03)+((t*14+i*30)%40);
    CTX.strokeStyle='rgba(0,180,60,.45)';CTX.lineWidth=2+i%3;
    CTX.beginPath();CTX.moveTo(dx,0);CTX.lineTo(dx+Math.sin(i)*4,dLen);CTX.stroke();
    CTX.fillStyle='rgba(0,220,80,.5)';CTX.beginPath();CTX.ellipse(dx+Math.sin(i)*4,dLen,4,6,0,0,Math.PI*2);CTX.fill();
  }
  // Ground mist
  for(let i=0;i<7;i++){
    const mx=(i*300+t*14)%(W+200)-100, my=GY*(.48+i*.07);
    CTX.fillStyle='rgba(110,70,220,.22)';CTX.globalAlpha=.30+Math.sin(t*.35+i)*.1;
    CTX.beginPath();CTX.ellipse(mx,my,240,48,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawCrowd(GY,28,t,[8,4,18]);
}

// ── Stage 3: Screaming Cliffs of Moher ───────────────────────────
function drawCliffsStage(t){
  // Stormy sky gradient
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#010508');g.addColorStop(.3,'#030e18');g.addColorStop(.65,'#061828');g.addColorStop(1,'#0a2238');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Storm clouds
  for(let i=0;i<8;i++){
    const cx=((i*280+t*8*(i%2?1:-1))%(W+300))-150, cy=GY*(0.1+i*.04);
    CTX.globalAlpha=0.08+Math.sin(t*.3+i)*.04;
    CTX.fillStyle='#102030';
    CTX.beginPath();CTX.ellipse(cx,cy,180+i*20,60+i*8,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawStars(60,t,'#aaddff',0.38);
  drawMoon(W*.18,H*.12,52,'#aaddff','rgba(3,6,18,.6)',0.28);
  // Lightning flash (occasional)
  if(Math.sin(t*3.7)>0.94){
    CTX.fillStyle='rgba(180,220,255,.06)';CTX.fillRect(0,0,W,GY);
  }
  // Far cliff silhouettes — multiple layers
  [[.85,'#0c1824','#0a1620'],[.72,'#101e2e','#0e1c2c'],[.58,'#162636','#142434'],[.42,'#1a2e40','#183040']].forEach(([yf,c1,c2],li)=>{
    const yOff=GY*yf;
    const cg=CTX.createLinearGradient(0,yOff,0,GY);
    cg.addColorStop(0,c1);cg.addColorStop(1,c2);
    CTX.fillStyle=cg;
    CTX.beginPath();CTX.moveTo(0,GY);
    for(let x=0;x<=W;x+=W/18){
      const h=yOff+Math.sin(x/W*Math.PI*(2.5+li)+li*2.2)*GY*0.09+Math.sin(x*0.015+li)*GY*0.04;
      CTX.lineTo(x,h);
    }
    CTX.lineTo(W,GY);CTX.closePath();CTX.fill();
    // Rock strata lines on cliff face
    if(li>1){
      for(let s=0;s<3;s++){
        CTX.strokeStyle=`rgba(30,60,90,${0.3+s*.1})`;CTX.lineWidth=2;
        CTX.beginPath();
        for(let x=0;x<=W;x+=W/18){
          const y=yOff+GY*(0.04+s*.08)+Math.sin(x*0.012+li+s)*20;
          x===0?CTX.moveTo(x,y):CTX.lineTo(x,y);
        }
        CTX.stroke();
      }
    }
  });
  // Atlantic ocean visible below cliffs
  const oceanY=GY*0.42;
  const og=CTX.createLinearGradient(0,oceanY,0,GY);
  og.addColorStop(0,'#040e1a');og.addColorStop(.5,'#061422');og.addColorStop(1,'#081a2e');
  CTX.fillStyle=og;CTX.fillRect(0,oceanY,W,GY-oceanY);
  // Ocean waves — multiple rows
  for(let row=0;row<6;row++){
    const alpha=0.08+row*0.04;
    CTX.strokeStyle=`rgba(80,140,200,${alpha})`;CTX.lineWidth=1.2+row*.4;
    CTX.beginPath();
    for(let x=0;x<=W;x+=12){
      const y=oceanY+GY*(0.06+row*.05)+Math.sin(x/38+t*1.8+row*1.2)*8+Math.cos(x/22+t*0.9+row)*4;
      x===0?CTX.moveTo(x,y):CTX.lineTo(x,y);
    }
    CTX.stroke();
    // Wave foam
    if(row%2===0){
      CTX.strokeStyle=`rgba(200,230,255,${alpha*.5})`;CTX.lineWidth=0.8;
      for(let x=0;x<=W;x+=30){
        const y=oceanY+GY*(0.065+row*.05)+Math.sin(x/38+t*1.8+row*1.2)*8;
        CTX.beginPath();CTX.arc(x+(t*6+row*40)%30-15,y,4,Math.PI,0);CTX.stroke();
      }
    }
  }
  // Lighthouse on right cliff
  const lhx=W*0.88,lhy=GY*0.26;
  CTX.fillStyle='#e8e0d0';CTX.fillRect(lhx-8,lhy,16,GY*0.16);
  CTX.fillStyle='#cc2200';CTX.fillRect(lhx-8,lhy,16,8);
  CTX.fillStyle='#cc2200';CTX.fillRect(lhx-8,lhy+GY*.08,16,8);
  // Lighthouse light beam
  const lba=t*1.5;
  CTX.save();CTX.translate(lhx,lhy);CTX.rotate(lba);
  const lbg=CTX.createConicalGradient?null:CTX.createLinearGradient(0,-50,100,0);
  CTX.globalAlpha=0.06+Math.sin(t*1.5)*0.02;
  CTX.fillStyle='rgba(255,240,200,.15)';
  CTX.beginPath();CTX.moveTo(0,0);CTX.lineTo(W*0.4,W*.07);CTX.lineTo(W*0.4,-W*.07);CTX.closePath();CTX.fill();
  CTX.restore();CTX.globalAlpha=1;
  // Wind streaks (strong)
  for(let i=0;i<18;i++){
    const wx=(i*150+t*110)%(W+120)-60, wy=GY*(0.06+i*.05);
    CTX.strokeStyle=`rgba(160,200,240,${.04+Math.sin(t+i)*.03})`;CTX.lineWidth=.8;
    CTX.beginPath();CTX.moveTo(wx,wy);CTX.lineTo(wx+90+Math.sin(i)*30,wy+Math.sin(i)*6);CTX.stroke();
  }
  // Rain
  for(let i=0;i<50;i++){
    const rx=(i*177+t*60)%W, ry=(i*113+t*220)%(GY*0.9);
    CTX.strokeStyle='rgba(140,180,220,.15)';CTX.lineWidth=.8;
    CTX.beginPath();CTX.moveTo(rx,ry);CTX.lineTo(rx+4,ry+14);CTX.stroke();
  }
  // Seabirds
  for(let i=0;i<5;i++){
    const bx=(i*220+t*45*(i%2?1:-1))%(W+100)-50, by=GY*(0.08+i*.04)+Math.sin(t*1.2+i)*20;
    CTX.fillStyle='rgba(200,210,220,.55)';
    CTX.beginPath();CTX.moveTo(bx-10,by);CTX.quadraticCurveTo(bx,by-6,bx+10,by);CTX.stroke();
  }
  // Banshee spirit wisps
  for(let i=0;i<8;i++){
    const bx=(i*180+Math.sin(t*.5+i)*50)%W, by=GY*(.08+(i*47%55)/100)+Math.sin(t*.65+i)*22;
    CTX.globalAlpha=.1+Math.abs(Math.sin(t*1.1+i))*.18;
    const bg=CTX.createRadialGradient(bx,by,0,bx,by,32);
    bg.addColorStop(0,'#aaddff');bg.addColorStop(1,'transparent');
    CTX.fillStyle=bg;CTX.beginPath();CTX.arc(bx,by,32,0,Math.PI*2);CTX.fill();
    // Wisp trail
    CTX.strokeStyle='rgba(160,210,255,.3)';CTX.lineWidth=1.5;
    CTX.beginPath();CTX.moveTo(bx,by);
    CTX.quadraticCurveTo(bx-20+Math.sin(t+i)*10,by+15,bx-35,by+30);CTX.stroke();
  }CTX.globalAlpha=1;
}

// ── Stage 4: The Haunted Bog ───────────────────────────────────────
function drawBogStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#010302');g.addColorStop(.4,'#040804');g.addColorStop(.8,'#070c05');g.addColorStop(1,'#0c1208');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Faint overcast glow
  const sk=CTX.createRadialGradient(W*.5,GY*.2,0,W*.5,GY*.2,W*.6);
  sk.addColorStop(0,'rgba(40,80,20,.08)');sk.addColorStop(1,'transparent');
  CTX.fillStyle=sk;CTX.fillRect(0,0,W,GY);
  drawStars(30,t,'#88aa66',0.35);
  // Blood moon
  drawMoon(W*.7,H*.1,36,'#aa4400','rgba(12,6,2,.7)',0.3);
  // Murky bog water surface
  const bw=CTX.createLinearGradient(0,GY*.52,0,GY);
  bw.addColorStop(0,'#101a06');bw.addColorStop(.5,'#0c1404');bw.addColorStop(1,'#080e02');
  CTX.fillStyle=bw;CTX.fillRect(0,GY*.52,W,GY*.48);
  // Water surface shimmer
  for(let row=0;row<4;row++){
    CTX.strokeStyle=`rgba(80,140,40,${.06+row*.02})`;CTX.lineWidth=1+row*.3;
    CTX.beginPath();
    for(let x=0;x<=W;x+=20){const y=GY*(.54+row*.04)+Math.sin(x/50+t*.8+row)*5;x===0?CTX.moveTo(x,y):CTX.lineTo(x,y);}
    CTX.stroke();
  }
  // Gas bubbles rising from bog
  for(let i=0;i<12;i++){
    const bx=W*(i/12+.04), by=GY*(0.54+((t*18+i*40)%120)/300);
    if(by<GY*.52) continue;
    CTX.fillStyle='rgba(100,160,50,.35)';CTX.beginPath();CTX.arc(bx,by,3+i%4,0,Math.PI*2);CTX.fill();
  }
  // Dead twisted trees — closer than forest
  for(let i=0;i<14;i++){
    const tx=W*(i/14+.035), th=GY*(0.26+Math.sin(i*0.8)*.13);
    CTX.strokeStyle=`rgba(${16+i%8},${18+i%6},${8+i%4},.92)`;CTX.lineWidth=4+i%4;
    CTX.beginPath();CTX.moveTo(tx,GY*.52);CTX.lineTo(tx+Math.sin(i*1.3)*8,GY*.52-th);CTX.stroke();
    // Gnarled branches
    for(let b=0;b<4;b++){
      const by2=GY*.52-th*(0.35+b*0.18);
      CTX.lineWidth=1.5+b*.5;
      CTX.beginPath();CTX.moveTo(tx+Math.sin(i*1.3)*8*(0.4+b*.15),by2);
      CTX.lineTo(tx+(b%2===0?1:-1)*28-i%3*5,by2-18-b*5);CTX.stroke();
      // Dripping Spanish moss
      CTX.strokeStyle='rgba(40,60,20,.35)';CTX.lineWidth=1;
      for(let m=0;m<2;m++){
        const mx=tx+(b%2===0?1:-1)*28-i%3*5-m*8;
        CTX.beginPath();CTX.moveTo(mx,by2-18);CTX.lineTo(mx+Math.sin(t*.5+i+m)*4,by2+14);CTX.stroke();
      }
    }
    // Luminescent fungi at base
    if(i%3===0){
      CTX.globalAlpha=0.35+Math.sin(t*.8+i)*.2;
      CTX.fillStyle='#88ff44';
      for(let f2=0;f2<3;f2++){CTX.beginPath();CTX.arc(tx-10+f2*8,GY*.52+2,4,Math.PI,0);CTX.fill();}
    }CTX.globalAlpha=1;
  }
  // Cattails
  for(let i=0;i<10;i++){
    const cx=W*(i/10+.05), ch=GY*.12;
    CTX.strokeStyle='#2a3a12';CTX.lineWidth=2;
    CTX.beginPath();CTX.moveTo(cx,GY*.52);CTX.lineTo(cx+Math.sin(t*.6+i)*5,GY*.52-ch);CTX.stroke();
    CTX.fillStyle='#4a2808';CTX.beginPath();CTX.ellipse(cx+Math.sin(t*.6+i)*5,GY*.52-ch,4,12,0,0,Math.PI*2);CTX.fill();
  }
  // Will-o'-wisps — erratic movement
  for(let i=0;i<14;i++){
    const wt=t*.7+i;
    const wx=W*(0.1+i*.07)+Math.sin(wt*1.4)*42+Math.cos(wt*0.8)*22;
    const wy=GY*(.25+(i*53%60)/100)+Math.sin(wt*1.1)*24;
    CTX.globalAlpha=.18+Math.abs(Math.sin(t*1.5+i))*.52;
    const wg=CTX.createRadialGradient(wx,wy,0,wx,wy,15);
    wg.addColorStop(0,'rgba(150,255,80,.9)');wg.addColorStop(.5,'rgba(80,180,40,.4)');wg.addColorStop(1,'transparent');
    CTX.fillStyle=wg;CTX.beginPath();CTX.arc(wx,wy,15,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#ddff88';CTX.beginPath();CTX.arc(wx,wy,3.2,0,Math.PI*2);CTX.fill();
    // Wisp trail
    CTX.strokeStyle='rgba(150,255,80,.2)';CTX.lineWidth=1.2;
    CTX.beginPath();CTX.moveTo(wx,wy);CTX.quadraticCurveTo(wx-15,wy+10,wx-28,wy+22);CTX.stroke();
  }CTX.globalAlpha=1;
  // Thick fog layers — multiple passes
  for(let i=0;i<8;i++){
    const fx=(i*280+t*9*(i%2?1:-1))%(W+300)-150, fy=GY*(.42+i*.07);
    CTX.fillStyle='rgba(28,48,12,.22)';CTX.globalAlpha=.18+Math.sin(t*.28+i)*.1;
    CTX.beginPath();CTX.ellipse(fx,fy,280+i*20,58+i*8,0,0,Math.PI*2);CTX.fill();
  }
  // Ground-level mist
  for(let i=0;i<5;i++){
    const fx=(i*380+t*6)%(W+200)-100, fy=GY*(.5+i*.02);
    CTX.globalAlpha=.12+Math.sin(t*.22+i)*.06;
    CTX.fillStyle='rgba(40,70,15,.3)';
    CTX.beginPath();CTX.ellipse(fx,fy,320,35,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
}

// ── Stage 5: Blood-Soaked Castle ──────────────────────────────────
function drawCastleStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#0a0101');g.addColorStop(.3,'#140303');g.addColorStop(.65,'#1e0505');g.addColorStop(1,'#280707');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Blood-red storm clouds
  for(let i=0;i<7;i++){
    const cx=((i*240+t*6*(i%2?1:-1))%(W+250))-120, cy=GY*(0.08+i*.04);
    CTX.globalAlpha=0.1+Math.sin(t*.25+i)*.05;
    CTX.fillStyle='#200505';
    CTX.beginPath();CTX.ellipse(cx,cy,200+i*22,58+i*8,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawStars(40,t,'#ffaaaa',0.35);
  drawMoon(W*.75,H*.1,44,'#ff8888','rgba(18,2,2,.7)',0.28);
  // Red lightning in sky
  if(Math.sin(t*4.1)>0.95){
    CTX.strokeStyle='rgba(255,100,100,.25)';CTX.lineWidth=2;
    const lx=W*0.6+Math.sin(t*7)*W*.2;
    CTX.beginPath();CTX.moveTo(lx,0);CTX.lineTo(lx+Math.sin(t*8)*20,GY*.35);CTX.lineTo(lx+Math.sin(t*6)*30,GY*.6);CTX.stroke();
  }
  // Castle architecture — detailed
  const cData=[
    {x:.0,w:.1,h:.72},{x:.08,w:.06,h:.88},{x:.13,w:.04,h:.62},
    {x:.16,w:.66,h:.45},{x:.82,w:.04,h:.62},{x:.84,w:.06,h:.88},{x:.88,w:.12,h:.72},
  ];
  cData.forEach(({x,w,h})=>{
    // Stone wall fill
    const wg=CTX.createLinearGradient(x*W,GY-h*GY,x*W+w*W,GY);
    wg.addColorStop(0,'#160606');wg.addColorStop(1,'#0e0404');
    CTX.fillStyle=wg;CTX.fillRect(x*W,GY-h*GY,w*W,h*GY);
    // Stone brick pattern
    for(let row=0;row<Math.floor(h*GY/20);row++){
      for(let col=0;col<Math.floor(w*W/22);col++){
        const bx=x*W+col*22+(row%2)*11, by=GY-h*GY+row*20;
        CTX.strokeStyle='rgba(0,0,0,.35)';CTX.lineWidth=1;
        CTX.strokeRect(bx,by,21,19);
      }
    }
    // Battlements (merlons)
    for(let bi=0;bi<Math.floor(w*W/16);bi++){
      CTX.fillStyle='#1a0808';CTX.fillRect(x*W+bi*16,GY-h*GY-16,10,16);
      CTX.strokeStyle='rgba(0,0,0,.4)';CTX.lineWidth=1;CTX.strokeRect(x*W+bi*16,GY-h*GY-16,10,16);
    }
    // Glowing red windows with flicker
    for(let wi=0;wi<4;wi++){
      const wfl=0.1+Math.sin(t*1.2+x*8+wi*1.5)*.12;
      const wg2=CTX.createRadialGradient(x*W+w*W*.15+wi*22,GY-h*GY+h*GY*.25,0,x*W+w*W*.15+wi*22,GY-h*GY+h*GY*.25,20);
      wg2.addColorStop(0,`rgba(255,40,10,${wfl+.18})`);wg2.addColorStop(1,'transparent');
      CTX.fillStyle=wg2;CTX.beginPath();CTX.arc(x*W+w*W*.15+wi*22,GY-h*GY+h*GY*.25,20,0,Math.PI*2);CTX.fill();
      CTX.fillStyle=`rgba(220,30,10,${wfl+.12})`;
      CTX.beginPath();CTX.moveTo(x*W+w*W*.15+wi*22,GY-h*GY+h*GY*.18);
      CTX.lineTo(x*W+w*W*.15+wi*22-6,GY-h*GY+h*GY*.32);
      CTX.lineTo(x*W+w*W*.15+wi*22+6,GY-h*GY+h*GY*.32);CTX.closePath();CTX.fill();
    }
    // Gargoyle silhouettes
    if(w>.1){
      [x*W+w*W*.25,x*W+w*W*.75].forEach(gx=>{
        const gy2=GY-h*GY;
        CTX.fillStyle='#0e0404';
        CTX.beginPath();CTX.arc(gx,gy2-8,8,Math.PI,0);CTX.fill();
        CTX.beginPath();CTX.moveTo(gx-8,gy2-8);CTX.lineTo(gx-16,gy2-18);CTX.lineTo(gx-4,gy2-14);CTX.fill();
        CTX.beginPath();CTX.moveTo(gx+8,gy2-8);CTX.lineTo(gx+16,gy2-18);CTX.lineTo(gx+4,gy2-14);CTX.fill();
      });
    }
  });
  // Brazier flames (dramatic)
  for(let i=0;i<8;i++){
    const tx=W*(0.08+i*.12), ty=GY*0.3+Math.sin(i*.7)*GY*.04;
    const fl=0.55+Math.sin(t*4.5+i)*.35;
    // Brazier stand
    CTX.fillStyle='#3a1a08';CTX.fillRect(tx-4,ty,8,22);
    CTX.fillStyle='#5a2a10';CTX.beginPath();CTX.ellipse(tx,ty,9,5,0,0,Math.PI*2);CTX.fill();
    // Flame glow
    CTX.globalAlpha=fl;
    const fg=CTX.createRadialGradient(tx,ty-12,0,tx,ty-12,28);
    fg.addColorStop(0,'rgba(255,140,20,.95)');fg.addColorStop(.4,'rgba(220,60,10,.6)');fg.addColorStop(1,'transparent');
    CTX.fillStyle=fg;CTX.beginPath();CTX.arc(tx,ty-12,28,0,Math.PI*2);CTX.fill();
    // Flame shape
    CTX.fillStyle=`rgba(255,${120-Math.floor(Math.sin(t*6+i)*30)},10,.9)`;
    CTX.beginPath();CTX.moveTo(tx-7,ty);CTX.quadraticCurveTo(tx+Math.sin(t*5+i)*8,ty-14,tx,ty-28);CTX.lineTo(tx+7,ty);CTX.closePath();CTX.fill();
    // Bright orange core
    CTX.fillStyle='rgba(255,220,80,.8)';
    CTX.beginPath();CTX.moveTo(tx-4,ty);CTX.quadraticCurveTo(tx+Math.sin(t*5+i)*4,ty-10,tx,ty-20);CTX.lineTo(tx+4,ty);CTX.closePath();CTX.fill();
  }CTX.globalAlpha=1;
  // Falling ash particles
  for(let i=0;i<30;i++){
    const ax=(i*137+t*22)%W, ay=(i*113+t*36)%(GY*.85);
    CTX.fillStyle=`rgba(180,${80+i%40},${40+i%30},.35)`;
    CTX.globalAlpha=0.3+Math.sin(t+i)*.2;
    CTX.beginPath();CTX.arc(ax,ay,1.5,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Ravens on battlements
  [W*.2,W*.5,W*.8].forEach(rx=>{
    const ry=GY*0.3;
    CTX.fillStyle='#0a0404';
    CTX.beginPath();CTX.ellipse(rx,ry,6,4,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.moveTo(rx-8,ry);CTX.quadraticCurveTo(rx-4,ry-5,rx,ry);CTX.fill();
    CTX.beginPath();CTX.moveTo(rx+8,ry);CTX.quadraticCurveTo(rx+4,ry-5,rx,ry);CTX.fill();
  });
  // Blood drips on stone
  for(let i=0;i<14;i++){
    const bx=W*(0.05+i*.067), dLen=GY*(.04+Math.sin(i*.8)*.03)+Math.sin(t*.5+i)*4;
    CTX.strokeStyle='rgba(180,10,10,.45)';CTX.lineWidth=2+i%3;
    CTX.beginPath();CTX.moveTo(bx,GY*.28);CTX.lineTo(bx+Math.sin(i)*2,GY*.28+dLen);CTX.stroke();
    CTX.fillStyle='rgba(160,8,8,.5)';CTX.beginPath();CTX.ellipse(bx+Math.sin(i)*2,GY*.28+dLen,3+i%4,5,0,0,Math.PI*2);CTX.fill();
  }
  // Blood puddles on floor
  for(let i=0;i<10;i++){
    CTX.globalAlpha=.38;CTX.fillStyle='#3a0606';
    CTX.beginPath();CTX.ellipse(W*(0.08+i*.09),GY-4,20+i*4,5+i%3,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawCrowd(GY,26,t,[28,6,6]);
}

// ── Stage 6: The Plain of Ulster ──────────────────────────────────
function drawUlsterStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#0a0600');g.addColorStop(.3,'#160e00');g.addColorStop(.65,'#221600');g.addColorStop(1,'#301e00');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Epic storm clouds
  for(let i=0;i<9;i++){
    const cx=((i*220+t*5*(i%2?1:-1))%(W+280))-120, cy=GY*(0.08+i*.04);
    CTX.globalAlpha=0.12+Math.sin(t*.22+i)*.06;
    CTX.fillStyle='#1a0e00';
    CTX.beginPath();CTX.ellipse(cx,cy,220+i*18,64+i*8,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawStars(60,t,'#ffeecc',0.42);
  drawMoon(W*.62,H*.09,38,'#ffddaa','rgba(16,8,2,.62)',0.28);
  // Lightning strike
  if(Math.sin(t*3.4)>0.96){
    CTX.strokeStyle='rgba(255,220,100,.4)';CTX.lineWidth=3;
    const lx=W*0.35+Math.sin(t*9)*W*.3;
    CTX.beginPath();CTX.moveTo(lx,0);CTX.lineTo(lx+20,GY*.4);CTX.lineTo(lx+5,GY*.7);CTX.stroke();
    CTX.fillStyle='rgba(255,220,100,.08)';CTX.fillRect(0,0,W,GY);
  }
  // Battlefield plains — 5 layers
  [[.28,'#0e0800','#120c00'],[.4,'#120e00','#181200'],[.5,'#161000','#1c1400'],[.58,'#1a1200','#221800'],[.65,'#1e1400','#261c00']].forEach(([yf,c1,c2],li)=>{
    const yOff=GY*yf;
    const pg=CTX.createLinearGradient(0,yOff,0,GY);
    pg.addColorStop(0,c1);pg.addColorStop(1,c2);
    CTX.fillStyle=pg;CTX.beginPath();CTX.moveTo(0,GY);
    for(let x=0;x<=W;x+=W/16) CTX.lineTo(x,yOff+Math.sin(x/W*Math.PI*(2+li*.4)+li*1.5)*GY*0.04);
    CTX.lineTo(W,GY);CTX.closePath();CTX.fill();
  });
  // Silhouetted battle in far distance
  for(let i=0;i<22;i++){
    const sx=W*(i/22+.02), sy=GY*(0.52+i%3*.02);
    CTX.fillStyle='rgba(10,6,0,.8)';
    // Warrior silhouette
    CTX.beginPath();CTX.ellipse(sx,sy-16,4,4,0,0,Math.PI*2);CTX.fill(); // head
    CTX.fillRect(sx-5,sy-12,10,18); // body
    CTX.fillRect(sx-12,sy-10,8,3); // arm with spear
    // Spear tip
    CTX.strokeStyle='rgba(255,200,50,.4)';CTX.lineWidth=1;
    CTX.beginPath();CTX.moveTo(sx-12,sy-10);CTX.lineTo(sx-22,sy-25);CTX.stroke();
  }
  // Ancient standing stones — dramatic
  for(let i=0;i<11;i++){
    const sx=W*(i/11+0.045), sh=GY*(0.22+i%4*.1);
    const sw=18+i%5*5;
    const sgrad=CTX.createLinearGradient(sx-sw/2,0,sx+sw/2,0);
    sgrad.addColorStop(0,'#1a0e04');sgrad.addColorStop(.4,'#281808');sgrad.addColorStop(1,'#120a02');
    CTX.fillStyle=sgrad;CTX.fillRect(sx-sw/2,GY*.45-sh,sw,sh);
    // Stone crack
    CTX.strokeStyle='rgba(0,0,0,.4)';CTX.lineWidth=1;
    CTX.beginPath();CTX.moveTo(sx,GY*.45-sh*.8);CTX.lineTo(sx+2,GY*.45-sh*.2);CTX.stroke();
    // Rune engravings glow
    CTX.globalAlpha=.15+Math.abs(Math.sin(t*.42+i))*.28;
    const rg=CTX.createRadialGradient(sx,GY*.45-sh*.5,0,sx,GY*.45-sh*.5,sw*1.8);
    rg.addColorStop(0,'rgba(255,140,30,.55)');rg.addColorStop(1,'transparent');
    CTX.fillStyle=rg;CTX.beginPath();CTX.arc(sx,GY*.45-sh*.5,sw*1.8,0,Math.PI*2);CTX.fill();
    // Draw rune marks
    CTX.strokeStyle=`rgba(255,${160+i%40},${30+i%30},.35)`;CTX.lineWidth=1.5;
    CTX.beginPath();CTX.moveTo(sx-5,GY*.45-sh*.7);CTX.lineTo(sx+5,GY*.45-sh*.5);CTX.lineTo(sx-4,GY*.45-sh*.3);CTX.stroke();
  }CTX.globalAlpha=1;
  // Battle banners — 6 large ones waving
  for(let i=0;i<6;i++){
    const bx=W*(0.07+i*.17), by=GY*.2;
    const wind=Math.sin(t*1.8+i*1.1)*.08;
    // Pole
    CTX.strokeStyle='#3a2008';CTX.lineWidth=5;
    CTX.beginPath();CTX.moveTo(bx,GY*.7);CTX.lineTo(bx,by);CTX.stroke();
    // Waving banner
    const bc=['#aa4400','#884422','#cc6600','#8a3300','#663300','#994400'][i];
    CTX.fillStyle=bc;
    CTX.beginPath();
    CTX.moveTo(bx,by);
    for(let p=0;p<=12;p++){
      const px=bx+p/12*56+wind*200*Math.sin(p/12*Math.PI);
      const py=by+p/12*5;
      p===0?CTX.moveTo(px,py):CTX.lineTo(px,py);
    }
    CTX.lineTo(bx+56+wind*200,by+42);
    for(let p=12;p>=0;p--){
      const px=bx+p/12*56+wind*200*Math.sin(p/12*Math.PI);
      const py=by+42-p/12*5;
      CTX.lineTo(px,py);
    }
    CTX.closePath();CTX.fill();
    // Emblem on banner
    CTX.fillStyle='rgba(255,200,60,.65)';CTX.font=`${15}px serif`;CTX.textAlign='center';
    CTX.fillText(['⚔','🐉','⚡','☘','⚔','🦅'][i],bx+28,by+26);CTX.textAlign='left';
  }
  // Campfires
  for(let i=0;i<5;i++){
    const cx=W*(0.12+i*.19), cy=GY*.62;
    const fl=0.5+Math.sin(t*3.5+i)*.3;
    CTX.globalAlpha=fl;
    const cfg=CTX.createRadialGradient(cx,cy,0,cx,cy,24);
    cfg.addColorStop(0,'rgba(255,160,30,.85)');cfg.addColorStop(1,'transparent');
    CTX.fillStyle=cfg;CTX.beginPath();CTX.arc(cx,cy,24,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,100,20,.8)';
    CTX.beginPath();CTX.moveTo(cx-8,cy);CTX.quadraticCurveTo(cx+Math.sin(t*4+i)*6,cy-14,cx,cy-22);CTX.lineTo(cx+8,cy);CTX.closePath();CTX.fill();
  }CTX.globalAlpha=1;
  // Ravens in V formation
  const rv=t*14;
  for(let i=0;i<9;i++){
    const rx=(W*.3+rv+i*30)%(W+200)-100, ry=GY*(0.04+Math.floor(i/2)*.04)+Math.sin(t*2+i)*8;
    CTX.fillStyle='rgba(20,12,0,.7)';
    CTX.beginPath();CTX.moveTo(rx-9,ry);CTX.quadraticCurveTo(rx-4,ry-5,rx,ry);CTX.fill();
    CTX.beginPath();CTX.moveTo(rx+9,ry);CTX.quadraticCurveTo(rx+4,ry-5,rx,ry);CTX.fill();
    CTX.beginPath();CTX.ellipse(rx,ry,4,3,0,0,Math.PI*2);CTX.fill();
  }
  drawCrowd(GY,52,t,[34,20,4]);
}

// ── Stage 7: The Shannon River Bridge ─────────────────────────────
function drawRiverStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#000608');g.addColorStop(.35,'#010c14');g.addColorStop(.7,'#021420');g.addColorStop(1,'#031c2e');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  drawStars(80,t,'#aaccee',0.48);
  // Large bright moon with reflection
  const mx=W*.7,my=H*.1,mr=50;
  drawMoon(mx,my,mr,'#aaccee','rgba(2,8,18,.62)',0.28);
  // Mist wisps around moon
  for(let i=0;i<5;i++){
    CTX.globalAlpha=0.04+Math.sin(t*.4+i)*.03;
    CTX.fillStyle='#aaddff';
    CTX.beginPath();CTX.ellipse(mx+Math.cos(t*.3+i)*40,my+Math.sin(t*.3+i)*20,60,18,t*.1+i,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Abbey ruins on far hill
  const aY=GY*0.32;
  CTX.fillStyle='#0a0c10';
  CTX.fillRect(W*.05,aY,W*.04,GY*.2);  // tower left
  CTX.fillRect(W*.12,aY+GY*.08,W*.02,GY*.12); // broken wall
  CTX.fillRect(W*.15,aY+GY*.04,W*.03,GY*.16); // tower right
  CTX.beginPath();CTX.arc(W*.07,aY,W*.02,Math.PI,0);CTX.fill(); // arch on tower
  // Faint moon glow on abbey
  CTX.globalAlpha=0.08;
  CTX.fillStyle='#aaddff';CTX.fillRect(W*.04,aY-5,W*.15,GY*.22);CTX.globalAlpha=1;
  // Shannon River water — wide
  const rvY=GY*0.44;
  const rvg=CTX.createLinearGradient(0,rvY,0,GY);
  rvg.addColorStop(0,'#030e18');rvg.addColorStop(.4,'#041628');rvg.addColorStop(1,'#051e38');
  CTX.fillStyle=rvg;CTX.fillRect(0,rvY,W,GY-rvY);
  // Moon reflection in water
  const mrg=CTX.createRadialGradient(mx,GY,0,mx,GY,W*.2);
  mrg.addColorStop(0,'rgba(100,160,220,.18)');mrg.addColorStop(1,'transparent');
  CTX.fillStyle=mrg;CTX.fillRect(0,rvY,W,GY-rvY);
  // River ripples
  for(let row=0;row<8;row++){
    CTX.strokeStyle=`rgba(60,140,200,${.05+row*.02})`;CTX.lineWidth=.8+row*.25;
    CTX.beginPath();
    for(let x=0;x<=W;x+=10){
      const y=rvY+GY*(0.04+row*.06)+Math.sin(x/36+t*1.5+row*1.1)*5+Math.cos(x/22+t*.8)*3;
      x===0?CTX.moveTo(x,y):CTX.lineTo(x,y);
    }CTX.stroke();
  }
  // Mist rising from water
  for(let i=0;i<10;i++){
    const mx2=((i*240+t*8*(i%2?1:-1))%(W+200))-100, my2=rvY+GY*(0.02+i*.03);
    CTX.globalAlpha=0.08+Math.sin(t*.35+i)*.06;
    CTX.fillStyle='rgba(100,160,200,.2)';
    CTX.beginPath();CTX.ellipse(mx2,my2,200+i*16,28+i*5,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Stone arch bridge (larger and more detailed)
  const bY=GY*0.48;
  // Bridge road
  const bg2=CTX.createLinearGradient(0,bY,0,bY+22);
  bg2.addColorStop(0,'#141820');bg2.addColorStop(1,'#0e1218');
  CTX.fillStyle=bg2;CTX.fillRect(0,bY,W,22);
  // Stone texture on bridge
  for(let bi=0;bi<Math.floor(W/24);bi++){
    for(let bj=0;bj<2;bj++){
      CTX.strokeStyle='rgba(0,0,0,.35)';CTX.lineWidth=1;
      CTX.strokeRect(bi*24+(bj%2)*12,bY+bj*11,23,10);
    }
  }
  // Bridge arches (5 arches over river)
  for(let i=0;i<5;i++){
    const ax=W*(0.02+i*.2), aw=W*.18, ah=GY*.06;
    CTX.fillStyle='#080c12';
    CTX.beginPath();CTX.ellipse(ax+aw/2,bY+4,aw/2,ah,0,Math.PI,2*Math.PI);CTX.fill();
    // Arch keystone
    CTX.fillStyle='#1a2028';
    CTX.beginPath();CTX.moveTo(ax+aw/2-6,bY);CTX.lineTo(ax+aw/2+6,bY);CTX.lineTo(ax+aw/2+4,bY+8);CTX.lineTo(ax+aw/2-4,bY+8);CTX.closePath();CTX.fill();
  }
  // Bridge side walls and lanterns
  CTX.fillStyle='#1a1e26';CTX.fillRect(0,bY-12,W,12);
  for(let i=0;i<10;i++){
    const lx=W*(0.04+i*.1), ly=bY-18;
    const lfl=0.55+Math.sin(t*2+i)*.3;
    CTX.fillStyle='#3a3820';CTX.fillRect(lx-3,ly-20,6,20); // post
    CTX.globalAlpha=lfl;
    const llg=CTX.createRadialGradient(lx,ly-22,0,lx,ly-22,18);
    llg.addColorStop(0,'rgba(255,220,100,.9)');llg.addColorStop(1,'transparent');
    CTX.fillStyle=llg;CTX.beginPath();CTX.arc(lx,ly-22,18,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Willow trees with Spanish moss
  for(let i=0;i<6;i++){
    const wx=W*(i/6+.04), wy=GY*.3, wh=GY*.2;
    const wtc='#0e1a06';
    CTX.strokeStyle=wtc;CTX.lineWidth=6+i%3;
    CTX.beginPath();CTX.moveTo(wx,bY);CTX.lineTo(wx,wy);CTX.stroke();
    CTX.strokeStyle='#122008';CTX.lineWidth=1.8;
    for(let b=0;b<10;b++){
      const ba=b/10*Math.PI*1.4+Math.PI*.08;
      const blen=wh*(0.42+b*.06);
      const ex=wx+Math.cos(ba-Math.PI/2)*blen, ey=wy+Math.sin(ba-Math.PI/2)*blen+blen*.32+Math.sin(t*.7+b+i)*.8*7;
      CTX.beginPath();CTX.moveTo(wx,wy);CTX.quadraticCurveTo(wx+(ex-wx)*.45,wy+(ey-wy)*.28,ex,ey);CTX.stroke();
    }
  }
  // Reeds near bank
  for(let i=0;i<18;i++){
    const rx=W*(i/18+.01), ry=rvY+8;
    CTX.strokeStyle='rgba(20,40,14,.8)';CTX.lineWidth=2;
    CTX.beginPath();CTX.moveTo(rx,bY);CTX.lineTo(rx+Math.sin(t*.6+i)*6,ry-GY*.1);CTX.stroke();
    CTX.fillStyle='rgba(40,60,20,.7)';CTX.beginPath();CTX.ellipse(rx+Math.sin(t*.6+i)*6,ry-GY*.1,2.5,8,0,0,Math.PI*2);CTX.fill();
  }
  // Water witch spirit jets
  for(let i=0;i<6;i++){
    const jx=((i*160+t*35)%(W+80))-40, jy=rvY+8+Math.sin(t*.7+i)*GY*.04;
    CTX.globalAlpha=.25+Math.abs(Math.sin(t*1.5+i))*.35;
    const jg=CTX.createRadialGradient(jx,jy,0,jx,jy,18);
    jg.addColorStop(0,'rgba(40,180,255,.8)');jg.addColorStop(1,'transparent');
    CTX.fillStyle=jg;CTX.beginPath();CTX.arc(jx,jy,18,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(80,200,255,.9)';CTX.beginPath();CTX.ellipse(jx,jy,3,12,0.15,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
}

// ── Stage 8: The Giant's Causeway ────────────────────────────────
function drawCausewayStage(t){
  // Dramatic volcanic storm sky
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#080400');g.addColorStop(.3,'#140800');g.addColorStop(.65,'#1e1000');g.addColorStop(1,'#281600');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Storm clouds — heavy
  for(let i=0;i<10;i++){
    const cx=((i*200+t*7*(i%2?1:-1))%(W+280))-120, cy=GY*(0.07+i*.04);
    CTX.globalAlpha=0.14+Math.sin(t*.22+i)*.06;
    CTX.fillStyle='#160a00';
    CTX.beginPath();CTX.ellipse(cx,cy,240+i*16,72+i*8,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawStars(55,t,'#ffddaa',0.38);
  drawMoon(W*.15,H*.12,54,'#ffcc88','rgba(14,8,2,.65)',0.3);
  // Storm lightning over sea
  if(Math.sin(t*2.8)>0.95){
    CTX.strokeStyle='rgba(255,180,50,.5)';CTX.lineWidth=2.5;
    CTX.beginPath();CTX.moveTo(W*.3,0);CTX.lineTo(W*.28,GY*.35);CTX.lineTo(W*.31,GY*.55);CTX.stroke();
    CTX.fillStyle='rgba(255,160,30,.07)';CTX.fillRect(0,0,W,GY);
  }
  // Distant cliff horizon
  const dg=CTX.createLinearGradient(0,GY*.22,0,GY*.5);
  dg.addColorStop(0,'#100800');dg.addColorStop(1,'#181200');
  CTX.fillStyle=dg;
  CTX.beginPath();CTX.moveTo(0,GY*.5);
  for(let x=0;x<=W;x+=W/24) CTX.lineTo(x,GY*(0.3+Math.sin(x/W*Math.PI*3+2)*0.06));
  CTX.lineTo(W,GY*.5);CTX.closePath();CTX.fill();
  // Stormy ocean in middle-ground
  const ocY=GY*0.45;
  const ocg=CTX.createLinearGradient(0,ocY,0,GY*.65);
  ocg.addColorStop(0,'#0c0800');ocg.addColorStop(1,'#0a0600');
  CTX.fillStyle=ocg;CTX.fillRect(0,ocY,W,GY*.65-ocY);
  // Crashing waves
  for(let row=0;row<6;row++){
    CTX.strokeStyle=`rgba(140,100,60,${.06+row*.025})`;CTX.lineWidth=1.2+row*.35;
    CTX.beginPath();
    for(let x=0;x<=W;x+=12){
      const y=ocY+GY*(0.02+row*.03)+Math.sin(x/32+t*2.2+row*1.3)*10+Math.cos(x/18+t*1.1)*5;
      x===0?CTX.moveTo(x,y):CTX.lineTo(x,y);
    }CTX.stroke();
    // Foam caps
    if(row%2===0){
      CTX.strokeStyle=`rgba(220,180,100,${.04+row*.02})`;CTX.lineWidth=.8;
      for(let x=0;x<=W;x+=35){
        const y=ocY+GY*(0.022+row*.03)+Math.sin(x/32+t*2.2+row*1.3)*10;
        CTX.beginPath();CTX.arc(x+((t*30+row*50)%35)-17,y,5,Math.PI,0);CTX.stroke();
      }
    }
  }
  // Hexagonal basalt columns — the signature feature
  const colCount=Math.floor(W/32)+2;
  for(let col=0;col<colCount;col++){
    const cx=W*(col/colCount)-16, cw=30, ch=GY*(0.3+((col*7+13)%11)/28);
    const colY=GY-ch;
    // Column body gradient
    const shade=30+col%8*2;
    const colg=CTX.createLinearGradient(cx,0,cx+cw,0);
    colg.addColorStop(0,`hsl(28,25%,${shade-6}%)`);
    colg.addColorStop(.3,`hsl(28,25%,${shade}%)`);
    colg.addColorStop(.7,`hsl(28,25%,${shade-2}%)`);
    colg.addColorStop(1,`hsl(28,25%,${shade-8}%)`);
    CTX.fillStyle=colg;CTX.fillRect(cx,colY,cw,ch);
    // Hexagonal top (polygon)
    const hR=cw/2;
    CTX.fillStyle=`hsl(28,20%,${shade+5}%)`;
    CTX.beginPath();
    for(let h2=0;h2<6;h2++){
      const a=h2/6*Math.PI*2-Math.PI/6;
      const hx=cx+hR+Math.cos(a)*hR, hy=colY-Math.sin(a)*hR*.5;
      h2===0?CTX.moveTo(hx,hy):CTX.lineTo(hx,hy);
    }CTX.closePath();CTX.fill();
    // Column edges
    CTX.strokeStyle='rgba(0,0,0,.55)';CTX.lineWidth=1.5;
    CTX.strokeRect(cx,colY,cw,ch);
    // Column fracture cracks
    if(col%4===0){
      CTX.strokeStyle='rgba(0,0,0,.3)';CTX.lineWidth=1;
      CTX.beginPath();CTX.moveTo(cx+cw*.4,colY+ch*.2);CTX.lineTo(cx+cw*.6,colY+ch*.5);CTX.lineTo(cx+cw*.35,colY+ch*.8);CTX.stroke();
    }
  }
  // Sea spray particles
  for(let i=0;i<30;i++){
    const sx=(i*143+t*40)%W, sy=GY*(0.45+i%4*.04)+Math.sin(t*2.2+i)*10;
    CTX.globalAlpha=.1+Math.abs(Math.sin(t*2.8+i))*.2;
    CTX.fillStyle='rgba(200,160,80,.7)';CTX.beginPath();CTX.arc(sx,sy,2.5+Math.sin(i)*1.5,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Giant's footprint glow
  CTX.globalAlpha=.07+Math.sin(t*.45)*.03;
  CTX.fillStyle='#885522';
  CTX.beginPath();CTX.ellipse(W*.4,GY*.62,90,40,0.2,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(W*.65,GY*.68,90,40,-0.1,0,Math.PI*2);CTX.fill();
  CTX.globalAlpha=1;
  // Puffins flying
  for(let i=0;i<4;i++){
    const px=((i*220+t*55*(i%2?1:-1))%(W+150))-75, py=GY*(0.06+i*.04)+Math.sin(t*1.8+i)*14;
    CTX.fillStyle='rgba(14,10,6,.75)';
    CTX.beginPath();CTX.ellipse(px,py,7,4,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.moveTo(px-11,py);CTX.quadraticCurveTo(px-5,py-7,px,py);CTX.fill();
    CTX.beginPath();CTX.moveTo(px+11,py);CTX.quadraticCurveTo(px+5,py-7,px,py);CTX.fill();
    CTX.fillStyle='rgba(255,100,0,.6)';CTX.beginPath();CTX.ellipse(px+7,py,4,3,0,0,Math.PI*2);CTX.fill();
  }
  drawCrowd(GY,26,t,[28,20,10]);
}

// ── Stage 9: The Gold Palace ──────────────────────────────────────
function drawPalaceStage(t){
  // Opulent gold-lit interior
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#0e0600');g.addColorStop(.35,'#1c0e00');g.addColorStop(.7,'#281600');g.addColorStop(1,'#381e00');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Gold ceiling mosaic
  const cg=CTX.createLinearGradient(0,0,0,GY*.14);
  cg.addColorStop(0,'#4a2800');cg.addColorStop(.5,'#3a1e00');cg.addColorStop(1,'#281400');
  CTX.fillStyle=cg;CTX.fillRect(0,0,W,GY*.14);
  // Ceiling mosaic tiles
  for(let i=0;i<Math.floor(W/40);i++){
    for(let j=0;j<3;j++){
      const tx=i*40+(j%2)*20, ty=j*16;
      CTX.fillStyle=`rgba(${180+i%40},${120+j*20},0,0.12)`;
      CTX.fillRect(tx,ty,39,15);
      CTX.strokeStyle='rgba(80,40,0,.35)';CTX.lineWidth=1;CTX.strokeRect(tx,ty,39,15);
    }
  }
  // Ornate gold columns — 10 pillars
  for(let i=0;i<10;i++){
    const cx=W*(i/10+.05), ch=GY*.78;
    const colg=CTX.createLinearGradient(cx-15,0,cx+15,0);
    colg.addColorStop(0,'#3a1800');colg.addColorStop(.2,'#8a6000');colg.addColorStop(.45,'#ffd700');colg.addColorStop(.65,'#cc9000');colg.addColorStop(1,'#5a3000');
    CTX.fillStyle=colg;CTX.fillRect(cx-15,GY-ch,30,ch);
    // Fluted column body
    CTX.strokeStyle='rgba(0,0,0,.22)';CTX.lineWidth=1.8;
    for(let f=0;f<6;f++) CTX.beginPath(),CTX.moveTo(cx-11+f*4.5,GY-ch+24),CTX.lineTo(cx-11+f*4.5,GY-8),CTX.stroke();
    // Column capital (ornate)
    const capg=CTX.createLinearGradient(cx-22,0,cx+22,0);
    capg.addColorStop(0,'#5a3000');capg.addColorStop(.4,'#ffd700');capg.addColorStop(.8,'#cc9000');capg.addColorStop(1,'#3a1800');
    CTX.fillStyle=capg;
    roundRect(CTX,cx-22,GY-ch,44,24,4);CTX.fill();
    // Scroll volutes on capital
    CTX.strokeStyle='rgba(180,120,0,.6)';CTX.lineWidth=2;
    CTX.beginPath();CTX.arc(cx-18,GY-ch+18,8,0,Math.PI);CTX.stroke();
    CTX.beginPath();CTX.arc(cx+18,GY-ch+18,8,0,Math.PI);CTX.stroke();
    // Column base
    CTX.fillStyle='#cc8800';roundRect(CTX,cx-20,GY-10,40,10,2);CTX.fill();
    // Column glow
    const colGlow=CTX.createRadialGradient(cx,GY-ch*.5,0,cx,GY-ch*.5,35);
    colGlow.addColorStop(0,'rgba(255,200,0,.06)');colGlow.addColorStop(1,'transparent');
    CTX.fillStyle=colGlow;CTX.globalAlpha=0.5+Math.sin(t*.8+i)*.2;
    CTX.beginPath();CTX.arc(cx,GY-ch*.5,35,0,Math.PI*2);CTX.fill();CTX.globalAlpha=1;
  }
  // Crystal chandelier
  const chx=W*.5, chy=GY*.06;
  CTX.strokeStyle='#cc9900';CTX.lineWidth=2;CTX.beginPath();CTX.moveTo(chx,0);CTX.lineTo(chx,chy);CTX.stroke();
  const cchg=CTX.createRadialGradient(chx,chy,5,chx,chy,65);
  cchg.addColorStop(0,'rgba(255,220,80,.7)');cchg.addColorStop(.4,'rgba(255,180,40,.35)');cchg.addColorStop(1,'transparent');
  CTX.fillStyle=cchg;CTX.globalAlpha=0.6+Math.sin(t*1.5)*.2;
  CTX.beginPath();CTX.arc(chx,chy,65,0,Math.PI*2);CTX.fill();CTX.globalAlpha=1;
  // Chandelier drips
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2, r=30;
    const cx2=chx+Math.cos(a)*r, cy2=chy+Math.sin(a)*r*.5;
    CTX.strokeStyle='#cc9900';CTX.lineWidth=1;CTX.beginPath();CTX.moveTo(cx2,chy);CTX.lineTo(cx2,cy2+14);CTX.stroke();
    CTX.fillStyle='rgba(255,230,100,.8)';CTX.beginPath();CTX.arc(cx2,cy2+14,3.5,0,Math.PI*2);CTX.fill();
  }
  // Side chandeliers
  [W*.2,W*.8].forEach((hx,hi)=>{
    const hy=GY*.07;
    CTX.strokeStyle='#cc9900';CTX.lineWidth=2;CTX.beginPath();CTX.moveTo(hx,0);CTX.lineTo(hx,hy);CTX.stroke();
    const hglow=0.45+Math.sin(t*1.2+hi)*.22;
    CTX.globalAlpha=hglow;
    const hg2=CTX.createRadialGradient(hx,hy,4,hx,hy,45);
    hg2.addColorStop(0,'rgba(255,200,0,.75)');hg2.addColorStop(.5,'rgba(200,150,0,.35)');hg2.addColorStop(1,'transparent');
    CTX.fillStyle=hg2;CTX.beginPath();CTX.arc(hx,hy,45,0,Math.PI*2);CTX.fill();
  });CTX.globalAlpha=1;
  // Tapestries on walls
  [['#880000',W*.06],['#006622',W*.82]].forEach(([c,x])=>{
    const tg=CTX.createLinearGradient(x,0,x+W*.1,0);
    tg.addColorStop(0,'rgba(0,0,0,.4)');tg.addColorStop(.5,c);tg.addColorStop(1,'rgba(0,0,0,.4)');
    CTX.fillStyle=tg;CTX.fillRect(x,GY*.05,W*.12,GY*.55);
    CTX.strokeStyle='#cc9900';CTX.lineWidth=2.5;CTX.strokeRect(x,GY*.05,W*.12,GY*.55);
    CTX.fillStyle='rgba(255,210,50,.45)';CTX.font='20px serif';CTX.textAlign='center';
    CTX.fillText('☘',x+W*.06,GY*.3);CTX.textAlign='left';
  });
  // Ornate throne backdrop
  CTX.fillStyle='#1c1000';CTX.fillRect(W*.35,GY*.08,W*.3,GY*.62);
  CTX.strokeStyle='#cc8800';CTX.lineWidth=3;CTX.strokeRect(W*.35,GY*.08,W*.3,GY*.62);
  // Throne arch
  CTX.beginPath();CTX.arc(W*.5,GY*.08,W*.12,Math.PI,0);
  CTX.fillStyle='#281400';CTX.fill();
  CTX.strokeStyle='#ffd700';CTX.lineWidth=3;CTX.stroke();
  // Gold light beams from windows/ceiling
  [.2,.5,.8].forEach((bx,bi)=>{
    const bwx=bx*W;
    const blg=CTX.createLinearGradient(bwx,0,bwx,GY);
    blg.addColorStop(0,'rgba(255,200,0,.08)');blg.addColorStop(.6,'rgba(255,160,0,.03)');blg.addColorStop(1,'transparent');
    CTX.fillStyle=blg;CTX.globalAlpha=0.4+Math.sin(t*.6+bi)*.15;
    CTX.beginPath();CTX.moveTo(bwx-40,0);CTX.lineTo(bwx+40,0);CTX.lineTo(bwx+120,GY);CTX.lineTo(bwx-120,GY);CTX.closePath();CTX.fill();
  });CTX.globalAlpha=1;
  // Gold coin waterfall
  for(let i=0;i<28;i++){
    const cx2=(i*95+t*22*(i%2?1:-1))%(W+80)-40, cy2=GY*(0.05+(i*41%76)/100)+Math.sin(t*1.1+i)*16;
    CTX.globalAlpha=.38+Math.abs(Math.sin(t*.85+i))*.48;
    CTX.fillStyle='#ffd700';CTX.beginPath();CTX.ellipse(cx2,cy2,7,5,t*.4+i*.25,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#ffaa00';CTX.beginPath();CTX.ellipse(cx2,cy2,4,3,t*.4+i*.25,0,Math.PI*2);CTX.fill();
    // Coin shine
    CTX.fillStyle='rgba(255,255,200,.6)';CTX.globalAlpha=.18+Math.sin(t*2+i)*.12;
    CTX.beginPath();CTX.arc(cx2-2,cy2-2,2,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawCrowd(GY,40,t,[45,30,4]);
}

// ── Stage 10: Dublin Octagon ──────────────────────────────────────
function drawDublinStage(t){
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#060400');g.addColorStop(.3,'#0e0800');g.addColorStop(.65,'#160c00');g.addColorStop(1,'#1e1000');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Arena steel roof structure
  CTX.strokeStyle='#1e1200';CTX.lineWidth=16;
  for(let i=0;i<8;i++){const gx=W*(0.06+i*.13);CTX.beginPath();CTX.moveTo(gx,0);CTX.lineTo(gx+W*.12,GY*.44);CTX.stroke();}
  CTX.strokeStyle='#160e00';CTX.lineWidth=8;
  for(let i=0;i<12;i++){const gy2=GY*(0.1+i*.1);CTX.beginPath();CTX.moveTo(0,gy2);CTX.lineTo(W,gy2+Math.sin(i)*.02*GY);CTX.stroke();}
  // Rivet details on beams
  CTX.fillStyle='#2a1800';
  for(let i=0;i<6;i++){for(let j=0;j<5;j++){CTX.beginPath();CTX.arc(W*(0.1+i*.17)+j*W*.025,GY*(0.1+j*.08),3,0,Math.PI*2);CTX.fill();}}
  // Dublin city skyline visible through windows
  const skyY=GY*.08;
  for(let i=0;i<20;i++){
    const bx=W*(i/20), bw=W*.05, bh=GY*(0.08+i%5*.04);
    CTX.fillStyle=`rgba(${8+i%6},${6+i%4},0,.8)`;CTX.fillRect(bx,skyY-bh,bw,bh);
    // Building windows
    for(let wi=0;wi<3;wi++){for(let wj=0;wj<4;wj++){
      const wfl=Math.random()>0.3;
      CTX.fillStyle=wfl?`rgba(255,${180+i%40},${40+i%30},.4)`:'rgba(0,0,0,.2)';
      CTX.fillRect(bx+wi*(bw*.3)+2,skyY-bh+wj*(bh*.25)+4,bw*.22,bh*.2);
    }}
  }
  // Irish flag in upper corner
  [['#169b62',0],['#fff',1],['#ff883e',2]].forEach(([c,i])=>{
    CTX.fillStyle=c;CTX.fillRect(W*.84+i*12,8,12,24);
  });
  // Spotlights — sweeping dramatically
  [.1,.3,.5,.7,.9].forEach((sx,i)=>{
    const wobble=Math.sin(t*.6+i*1.2)*.06;
    const x1=(sx+wobble)*W;
    const spg=CTX.createLinearGradient(x1,0,x1+W*.08,GY);
    const intensity=0.14+Math.abs(Math.sin(t*.45+i))*.09;
    spg.addColorStop(0,`rgba(255,220,120,${intensity})`);
    spg.addColorStop(.55,`rgba(255,200,80,${intensity*.3})`);
    spg.addColorStop(1,'transparent');
    CTX.save();
    CTX.beginPath();CTX.moveTo(x1,0);CTX.lineTo(x1+W*.08,0);
    CTX.lineTo(x1+W*.08+120,GY);CTX.lineTo(x1-120,GY);CTX.closePath();
    CTX.fillStyle=spg;CTX.fill();CTX.restore();
  });
  // Octagon floor mat
  const oy=GY*0.4, oh=GY*0.58;
  const matg=CTX.createLinearGradient(0,oy,0,oy+oh);
  matg.addColorStop(0,'#1e1208');matg.addColorStop(.4,'#181008');matg.addColorStop(1,'#0e0a04');
  CTX.fillStyle=matg;
  CTX.beginPath();CTX.moveTo(W*.04,oy+oh);CTX.lineTo(W*.14,oy);CTX.lineTo(W*.86,oy);CTX.lineTo(W*.96,oy+oh);CTX.closePath();CTX.fill();
  // Octagon lines and markings
  CTX.strokeStyle='rgba(255,210,60,.65)';CTX.lineWidth=4;
  CTX.beginPath();CTX.moveTo(W*.15,oy);CTX.lineTo(W*.85,oy);CTX.lineTo(W*.97,oy+oh*.52);
  CTX.lineTo(W*.85,oy+oh);CTX.lineTo(W*.15,oy+oh);CTX.lineTo(W*.03,oy+oh*.52);CTX.closePath();CTX.stroke();
  // Center circle and lines
  CTX.strokeStyle='rgba(255,210,60,.3)';CTX.lineWidth=2.5;
  CTX.beginPath();CTX.moveTo(W*.5,oy);CTX.lineTo(W*.5,oy+oh);CTX.stroke();
  CTX.beginPath();CTX.arc(W*.5,oy+oh*.5,oh*.28,0,Math.PI*2);CTX.stroke();
  // Corner letters
  CTX.fillStyle='rgba(255,200,50,.4)';CTX.font='bold 14px Exo 2,sans-serif';CTX.textAlign='center';
  [['R',W*.18,oy+22],['R',W*.82,oy+22],['B',W*.5,oy+oh-8]].forEach(([l,x,y])=>CTX.fillText(l,x,y));
  CTX.textAlign='left';
  // UFC cage mesh
  CTX.strokeStyle='rgba(80,60,30,.65)';CTX.lineWidth=1.5;
  for(let i=0;i<=18;i++){const mx=i*(W*.14/6);CTX.beginPath();CTX.moveTo(mx,GY*.06);CTX.lineTo(mx,GY*.95);CTX.stroke();}
  for(let i=0;i<=18;i++){const mx=W-i*(W*.14/6);CTX.beginPath();CTX.moveTo(mx,GY*.06);CTX.lineTo(mx,GY*.95);CTX.stroke();}
  for(let i=0;i<12;i++){const my=GY*(0.06+i*.09);
    CTX.beginPath();CTX.moveTo(0,my);CTX.lineTo(W*.15,my);CTX.stroke();
    CTX.beginPath();CTX.moveTo(W*.85,my);CTX.lineTo(W,my);CTX.stroke();}
  // Scoreboard in bg
  CTX.fillStyle='#080400';CTX.fillRect(W*.38,GY*.1,W*.24,GY*.14);
  CTX.strokeStyle='rgba(255,200,50,.4)';CTX.lineWidth=2;CTX.strokeRect(W*.38,GY*.1,W*.24,GY*.14);
  CTX.fillStyle='rgba(255,200,50,.65)';CTX.font=`bold ${Math.floor(GY*.04)}px Exo 2,sans-serif`;CTX.textAlign='center';
  CTX.fillText('PADDY  vs  MCGREGOR',W*.5,GY*.16);CTX.textAlign='left';
  // Ad boards around octagon
  [{x:.04,y:.52,w:.16,h:.1,bg:'#00008a',t2:'UFC'},{x:.8,y:.52,w:.16,h:.1,bg:'#aa0000',t2:'REEBOK'},
   {x:.2,y:.52,w:.2,h:.09,bg:'#004400',t2:'IRELAND'},{x:.6,y:.52,w:.2,h:.09,bg:'#111111',t2:'3ARENA'}
  ].forEach(({x,y,w,h,bg,t2})=>{
    const ax=x*W,ay=y*GY,aw=w*W,ah=h*GY;
    CTX.fillStyle=bg;CTX.fillRect(ax,ay,aw,ah);
    CTX.strokeStyle='rgba(255,255,255,.3)';CTX.lineWidth=1.5;CTX.strokeRect(ax,ay,aw,ah);
    CTX.fillStyle='#fff';CTX.font=`bold ${Math.floor(ah*.52)}px Exo 2,sans-serif`;
    CTX.textAlign='center';CTX.fillText(t2,ax+aw/2,ay+ah*.72);CTX.textAlign='left';
  });
  // Camera flash bursts (frequent)
  for(let i=0;i<3;i++){
    if(Math.sin(t*8+i*2.5)>0.96){
      const fx=Math.sin(t*3+i)*W*.4+W*.5, fy=GY*(0.82+i*.04);
      CTX.fillStyle='rgba(255,255,220,.8)';CTX.beginPath();CTX.arc(fx,fy,3.5,0,Math.PI*2);CTX.fill();
      const flg=CTX.createRadialGradient(fx,fy,0,fx,fy,20);
      flg.addColorStop(0,'rgba(255,255,200,.4)');flg.addColorStop(1,'transparent');
      CTX.fillStyle=flg;CTX.beginPath();CTX.arc(fx,fy,20,0,Math.PI*2);CTX.fill();
    }
  }
  drawCrowd(GY,70,t,[20,14,8]);
}

// ── Stage 11: The Nightmare Road ──────────────────────────────────
function drawNightmareStage(t){
  // Pure darkness with hellish red
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#000000');g.addColorStop(.3,'#060000');g.addColorStop(.65,'#0e0000');g.addColorStop(1,'#180000');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Swirling dark clouds
  for(let i=0;i<12;i++){
    const cx=((i*180+t*4*(i%2?1:-1))%(W+300))-150, cy=GY*(0.07+i*.04);
    CTX.globalAlpha=0.15+Math.sin(t*.18+i)*.07;
    CTX.fillStyle='#0e0000';
    CTX.beginPath();CTX.ellipse(cx,cy,220+i*12,68+i*7,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Blood moon eclipse
  const bmx=W*.5,bmy=H*.09,bmr=44;
  const bm=CTX.createRadialGradient(bmx,bmy,bmr*.5,bmx,bmy,bmr*4);
  bm.addColorStop(0,'rgba(180,0,0,.25)');bm.addColorStop(1,'transparent');
  CTX.fillStyle=bm;CTX.beginPath();CTX.arc(bmx,bmy,bmr*4,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#cc0000';CTX.beginPath();CTX.arc(bmx,bmy,bmr,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='rgba(0,0,0,.65)';CTX.beginPath();CTX.arc(bmx+bmr*.3,bmy-bmr*.1,bmr*.9,0,Math.PI*2);CTX.fill();
  // Red lightning strikes
  for(let li=0;li<2;li++){
    if(Math.sin(t*3+li*2.2)>0.94){
      CTX.strokeStyle='rgba(220,60,0,.55)';CTX.lineWidth=2.5;
      const lx=W*(.2+li*.6)+Math.sin(t*8+li)*W*.1;
      CTX.beginPath();CTX.moveTo(lx,0);CTX.lineTo(lx+15,GY*.3);CTX.lineTo(lx+5,GY*.55);CTX.lineTo(lx+20,GY*.8);CTX.stroke();
    }
  }
  // Dark road stretching into distance
  const roadG=CTX.createLinearGradient(0,GY*.3,0,GY);
  roadG.addColorStop(0,'#120000');roadG.addColorStop(.5,'#1a0000');roadG.addColorStop(1,'#240000');
  CTX.fillStyle=roadG;
  CTX.beginPath();CTX.moveTo(W*.38,GY*.3);CTX.lineTo(W*.62,GY*.3);CTX.lineTo(W*.96,GY);CTX.lineTo(W*.04,GY);CTX.closePath();CTX.fill();
  // Road center dashes
  CTX.strokeStyle='rgba(160,20,0,.55)';CTX.lineWidth=3;CTX.setLineDash([16,14]);
  CTX.beginPath();CTX.moveTo(W*.5,GY*.3);CTX.lineTo(W*.5,GY);CTX.stroke();CTX.setLineDash([]);
  // Road edge lines
  CTX.strokeStyle='rgba(120,0,0,.4)';CTX.lineWidth=2;
  CTX.beginPath();CTX.moveTo(W*.38,GY*.3);CTX.lineTo(W*.04,GY);CTX.stroke();
  CTX.beginPath();CTX.moveTo(W*.62,GY*.3);CTX.lineTo(W*.96,GY);CTX.stroke();
  // Skulls on pikes lining the road
  for(let i=0;i<12;i++){
    const sx=i%2===0?W*(0.03+i*.04):W*(0.94-i*.04);
    const sy=GY*(0.48+i*.03);
    // Pike
    CTX.strokeStyle='#2a0000';CTX.lineWidth=3+i%2;
    CTX.beginPath();CTX.moveTo(sx,sy+GY*.18);CTX.lineTo(sx,sy);CTX.stroke();
    // Skull
    CTX.fillStyle='#1a0a0a';CTX.beginPath();CTX.ellipse(sx,sy-8,9,8,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#280e0e';CTX.beginPath();CTX.ellipse(sx,sy-3,7,5,0,0,Math.PI,true);CTX.fill();
    // Skull eyes glow
    CTX.globalAlpha=0.4+Math.sin(t*2+i)*.3;
    CTX.fillStyle='#ff2200';CTX.beginPath();CTX.arc(sx-3,sy-9,2.2,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.arc(sx+3,sy-9,2.2,0,Math.PI*2);CTX.fill();
    CTX.globalAlpha=1;
  }
  // Dullahan's black horse galloping in distance
  const hx=((t*55+W*.2)%(W+200))-100, hy=GY*0.4;
  CTX.fillStyle='rgba(8,0,0,.9)';
  // Horse body
  CTX.beginPath();CTX.ellipse(hx,hy,38,18,-.1,0,Math.PI*2);CTX.fill();
  // Horse head/neck
  CTX.beginPath();CTX.ellipse(hx+36,hy-14,14,10,.4,0,Math.PI*2);CTX.fill();
  // Dullahan rider (no head)
  CTX.fillRect(hx-6,hy-32,14,22); // body
  CTX.fillRect(hx-14,hy-26,10,8); // arm
  // Galloping legs
  const hleg=Math.sin(t*8);
  CTX.strokeStyle='rgba(8,0,0,.9)';CTX.lineWidth=5;
  [[-20,-10],[20,10]].forEach(([ox,angle])=>{
    CTX.save();CTX.translate(hx+ox,hy+12);CTX.rotate(hleg*(ox>0?1:-1)*.4);
    CTX.beginPath();CTX.moveTo(0,0);CTX.lineTo(0,22);CTX.stroke();
    CTX.rotate(.3);CTX.beginPath();CTX.moveTo(0,22);CTX.lineTo(0,40);CTX.stroke();
    CTX.restore();
  });
  // Skeletal trees lining road — dense
  for(let i=0;i<18;i++){
    const tx=i%2===0?W*(0.0+i*.05):W*(0.97-i*.05);
    const ty=GY*(0.55+i*.02), th=GY*(0.18+i*.015);
    CTX.strokeStyle=`rgba(${14+i%8},0,0,.88)`;CTX.lineWidth=3+i%3;
    CTX.beginPath();CTX.moveTo(tx,ty);CTX.lineTo(tx+Math.sin(i*1.5)*6,ty-th);CTX.stroke();
    for(let b=0;b<5;b++){
      CTX.lineWidth=1.2;
      const ba=ty-th*(0.35+b*.14);
      CTX.beginPath();CTX.moveTo(tx+Math.sin(i*1.5)*6*(0.35+b*.15),ba);
      CTX.lineTo(tx+(i%2===0?1:-1)*(16+b*3),ba-10-b*4);CTX.stroke();
    }
  }
  // Floating skulls
  for(let i=0;i<6;i++){
    const fx=(i*180+Math.sin(t*.5+i)*55)%W, fy=GY*(0.1+(i*53%58)/100)+Math.sin(t*.65+i)*20;
    CTX.globalAlpha=.18+Math.abs(Math.sin(t*1.1+i))*.3;
    const sg=CTX.createRadialGradient(fx,fy,0,fx,fy,24);
    sg.addColorStop(0,'rgba(200,30,0,.6)');sg.addColorStop(1,'transparent');
    CTX.fillStyle=sg;CTX.beginPath();CTX.arc(fx,fy,24,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(14,0,0,.8)';CTX.beginPath();CTX.ellipse(fx,fy,9,8,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(200,30,0,.6)';CTX.beginPath();CTX.arc(fx-3,fy-1,2,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.arc(fx+3,fy-1,2,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Hellfire pillars in far distance
  for(let i=0;i<6;i++){
    const fx=W*(0.1+i*.16), fy=GY*(.22+i%3*.06);
    const fl=0.35+Math.sin(t*2.5+i)*.3;
    CTX.globalAlpha=fl*.55;
    const ffg=CTX.createRadialGradient(fx,fy,0,fx,fy,28);
    ffg.addColorStop(0,'rgba(220,40,0,.9)');ffg.addColorStop(.5,'rgba(180,20,0,.5)');ffg.addColorStop(1,'transparent');
    CTX.fillStyle=ffg;CTX.beginPath();CTX.arc(fx,fy,28,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,80,0,.7)';
    CTX.beginPath();CTX.moveTo(fx-8,fy);CTX.quadraticCurveTo(fx+Math.sin(t*4+i)*7,fy-16,fx,fy-28);CTX.lineTo(fx+8,fy);CTX.closePath();CTX.fill();
  }CTX.globalAlpha=1;
  // Red fog
  for(let i=0;i<8;i++){
    const fx=(i*250+t*8*(i%2?1:-1))%(W+200)-100, fy=GY*(.45+i*.05);
    CTX.globalAlpha=.1+Math.sin(t*.22+i)*.06;
    CTX.fillStyle='rgba(80,0,0,.25)';
    CTX.beginPath();CTX.ellipse(fx,fy,280,55,0,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
}

// ── Stage 12: Rainbow's End ───────────────────────────────────────
function drawRainbowStage(t){
  // Spectacular dawn sky
  let g=CTX.createLinearGradient(0,0,0,GY);
  g.addColorStop(0,'#3322cc');g.addColorStop(.2,'#8833dd');g.addColorStop(.45,'#dd4488');g.addColorStop(.7,'#ff8844');g.addColorStop(1,'#ffcc66');
  CTX.fillStyle=g;CTX.fillRect(0,0,W,GY);
  // Crepuscular rays (god rays)
  const sx=W*.5,sy=-GY*.1;
  for(let i=0;i<14;i++){
    const ra=Math.PI+i/14*Math.PI*2;
    const rayg=CTX.createLinearGradient(sx,sy,sx+Math.cos(ra)*W*.9,sy+Math.sin(ra)*GY*1.2);
    rayg.addColorStop(0,'rgba(255,220,100,.12)');rayg.addColorStop(.5,'rgba(255,200,80,.04)');rayg.addColorStop(1,'transparent');
    CTX.fillStyle=rayg;
    CTX.save();CTX.beginPath();
    CTX.moveTo(sx,sy);
    CTX.lineTo(sx+Math.cos(ra+.08)*W*1.4,sy+Math.sin(ra+.08)*GY*1.4);
    CTX.lineTo(sx+Math.cos(ra-.08)*W*1.4,sy+Math.sin(ra-.08)*GY*1.4);
    CTX.closePath();CTX.fill();CTX.restore();
  }
  // Sun — glorious, large
  const sr=70;
  const sunGlow=CTX.createRadialGradient(sx,sy+GY*.15,sr,sx,sy+GY*.15,sr*7);
  sunGlow.addColorStop(0,'rgba(255,240,120,.55)');sunGlow.addColorStop(.3,'rgba(255,220,80,.2)');sunGlow.addColorStop(1,'transparent');
  CTX.fillStyle=sunGlow;CTX.beginPath();CTX.arc(sx,sy+GY*.15,sr*7,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#fff8cc';CTX.beginPath();CTX.arc(sx,sy+GY*.15,sr,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#fffce8';CTX.beginPath();CTX.arc(sx,sy+GY*.15,sr*.75,0,Math.PI*2);CTX.fill();
  // Animated sun rays
  for(let i=0;i<22;i++){
    const ra=i/22*Math.PI*2+t*.035;
    CTX.strokeStyle=`rgba(255,230,100,${.18+Math.sin(t*.5+i)*.06})`;CTX.lineWidth=2;
    CTX.beginPath();
    CTX.moveTo(sx+Math.cos(ra)*sr*1.1,sy+GY*.15+Math.sin(ra)*sr*1.1);
    CTX.lineTo(sx+Math.cos(ra)*sr*(2.2+Math.sin(t+i)*.3),sy+GY*.15+Math.sin(ra)*sr*(2.2+Math.sin(t+i)*.3));
    CTX.stroke();
  }
  // FULL RAINBOW — massive, multicolor, glowing arcs
  const rcx=W/2, rcy=GY+120;
  const rainbowColors=['#ff0000','#ff5500','#ffaa00','#ffff00','#44ff44','#0088ff','#4400ff','#8800cc'];
  // Outer glow halos first
  rainbowColors.forEach((c,i)=>{
    CTX.strokeStyle=c;CTX.lineWidth=38;CTX.globalAlpha=0.08+Math.sin(t*.4+i)*.03;
    CTX.beginPath();CTX.arc(rcx,rcy,160+i*58,Math.PI,2*Math.PI);CTX.stroke();
  });CTX.globalAlpha=1;
  // Main rainbow stripes
  rainbowColors.forEach((c,i)=>{
    CTX.strokeStyle=c;CTX.lineWidth=22;CTX.globalAlpha=0.65+Math.sin(t*.5+i)*.08;
    CTX.beginPath();CTX.arc(rcx,rcy,160+i*58,Math.PI,2*Math.PI);CTX.stroke();
  });CTX.globalAlpha=1;
  // Inner bright edge
  rainbowColors.forEach((c,i)=>{
    CTX.strokeStyle=c;CTX.lineWidth=4;CTX.globalAlpha=0.35;
    CTX.beginPath();CTX.arc(rcx,rcy,172+i*58,Math.PI,2*Math.PI);CTX.stroke();
  });CTX.globalAlpha=1;
  // Pot of gold at rainbow's end
  const pox=W*.5-160-(rainbowColors.length-1)*58*.5, poy=GY-8;
  CTX.fillStyle='#4a2800';CTX.beginPath();CTX.ellipse(pox,poy,28,22,0,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#1e1000';CTX.beginPath();CTX.ellipse(pox,poy-10,24,14,0,0,Math.PI,true);CTX.fill();
  // Gold in pot
  const potg=CTX.createRadialGradient(pox,poy-15,0,pox,poy-15,28);
  potg.addColorStop(0,'rgba(255,215,0,.9)');potg.addColorStop(.6,'rgba(200,160,0,.6)');potg.addColorStop(1,'transparent');
  CTX.fillStyle=potg;CTX.globalAlpha=0.7+Math.sin(t*1.5)*.15;
  CTX.beginPath();CTX.arc(pox,poy-15,24,0,Math.PI*2);CTX.fill();CTX.globalAlpha=1;
  // Ireland landscape below (patchwork)
  [[.68,'#223a10','#1c3008'],[.72,'#2a4a14','#203a10'],[.76,'#1e3a0e','#182e0a'],[.8,'#283a12','#1e2e0a']].forEach(([yf,c1,c2],li)=>{
    const yOff=GY*yf;
    const lg=CTX.createLinearGradient(0,yOff,0,GY);
    lg.addColorStop(0,c1);lg.addColorStop(1,c2);
    CTX.fillStyle=lg;CTX.beginPath();CTX.moveTo(0,GY);
    for(let x=0;x<=W;x+=W/18) CTX.lineTo(x,yOff+Math.sin(x/W*Math.PI*(2+li*.6)+li*1.8)*GY*0.04);
    CTX.lineTo(W,GY);CTX.closePath();CTX.fill();
    // Hedge lines
    if(li%2===0){
      CTX.strokeStyle='rgba(10,30,5,.5)';CTX.lineWidth=1.5;
      for(let hx=0;hx<W;hx+=W*.15){CTX.beginPath();CTX.moveTo(hx,yOff);CTX.lineTo(hx,GY);CTX.stroke();}
    }
  });
  // Fluffy clouds — layered and large
  for(let i=0;i<16;i++){
    const cx2=((i*280+t*12*(i%2===0?1:-1))%(W+380))-140, cy2=GY*(0.06+i*.035);
    const sc2=0.4+i*.12;
    CTX.fillStyle=i%3===0?'rgba(255,245,200,.85)':'rgba(255,255,255,.82)';
    CTX.globalAlpha=0.5+Math.sin(t*.8+i)*.1;
    CTX.save();CTX.translate(cx2,cy2);CTX.scale(sc2,sc2);
    CTX.beginPath();CTX.arc(0,0,50,0,Math.PI*2);CTX.arc(62,-20,40,0,Math.PI*2);
    CTX.arc(-54,-10,34,0,Math.PI*2);CTX.arc(105,5,28,0,Math.PI*2);CTX.arc(28,-36,32,0,Math.PI*2);CTX.fill();
    CTX.restore();
  }CTX.globalAlpha=1;
  // Shooting stars
  for(let i=0;i<4;i++){
    const sp=((t*50+i*200)%(W+150))-75;
    const sy2=GY*(0.03+i*.06);
    if(sp>0&&sp<W){
      CTX.strokeStyle=`rgba(255,255,200,.7)`;CTX.lineWidth=2;
      CTX.beginPath();CTX.moveTo(sp,sy2);CTX.lineTo(sp+40,sy2+14);CTX.stroke();
      CTX.fillStyle='rgba(255,255,220,.9)';CTX.beginPath();CTX.arc(sp,sy2,3,0,Math.PI*2);CTX.fill();
    }
  }
  // Prismatic light particles
  for(let i=0;i<50;i++){
    const px=(i*113+t*25)%W, py=GY*(0.04+(i*41%80)/100)+Math.sin(t*1.5+i)*18;
    const hue=(i*30+t*20)%360;
    CTX.globalAlpha=0.35+Math.abs(Math.sin(t*2+i*.6))*.5;
    CTX.fillStyle=`hsl(${hue},90%,70%)`;
    CTX.beginPath();CTX.arc(px,py,2.5,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  // Star sparkles
  for(let i=0;i<35;i++){
    const spx=(i*127+t*18)%W, spy=GY*(0.05+(i*51%70)/100);
    const al=Math.abs(Math.sin(t*2.5+i*.65));
    CTX.globalAlpha=al*.9;CTX.strokeStyle='#ffffff';CTX.lineWidth=1.8;
    const r2=2.5+al*4;
    CTX.beginPath();CTX.moveTo(spx,spy-r2);CTX.lineTo(spx,spy+r2);CTX.moveTo(spx-r2,spy);CTX.lineTo(spx+r2,spy);CTX.stroke();
    CTX.beginPath();CTX.moveTo(spx-r2*.7,spy-r2*.7);CTX.lineTo(spx+r2*.7,spy+r2*.7);CTX.moveTo(spx+r2*.7,spy-r2*.7);CTX.lineTo(spx-r2*.7,spy+r2*.7);CTX.stroke();
  }CTX.globalAlpha=1;
  // Gold coin waterfall
  for(let i=0;i<44;i++){
    const cx2=(i*74+t*18*(i%2?1:-1))%(W+80)-40, cy2=GY*(0.04+(i*35%78)/100)+Math.sin(t*1.3+i)*18;
    CTX.globalAlpha=.42+Math.abs(Math.sin(t*.8+i))*.52;
    CTX.fillStyle='#ffd700';CTX.beginPath();CTX.ellipse(cx2,cy2,7,5,t*.45+i*.28,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#ffe055';CTX.beginPath();CTX.arc(cx2-2,cy2-2,2.2,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#ffaa00';CTX.beginPath();CTX.ellipse(cx2,cy2,4,3,t*.45+i*.28,0,Math.PI*2);CTX.fill();
  }CTX.globalAlpha=1;
  drawCrowd(GY,60,t,[90,80,100]);
}

function drawGround(stage){
  const sg=CTX.createLinearGradient(0,GY-8,0,H);
  sg.addColorStop(0,'rgba(0,0,0,.65)');sg.addColorStop(.12,stage.groundColor);sg.addColorStop(1,'#000');
  CTX.fillStyle=sg;CTX.fillRect(0,GY,W,H-GY);
  CTX.strokeStyle=stage.groundTile;CTX.lineWidth=1;
  const tw=68;
  for(let x=0;x<W;x+=tw){CTX.beginPath();CTX.moveTo(x,GY);CTX.lineTo(x,H);CTX.stroke();}
  for(let y=GY;y<H;y+=tw){CTX.beginPath();CTX.moveTo(0,y);CTX.lineTo(W,y);CTX.stroke();}
  const ag=CTX.createLinearGradient(0,0,W,0);
  ag.addColorStop(0,'transparent');ag.addColorStop(.22,stage.floorAccent);ag.addColorStop(.78,stage.floorAccent);ag.addColorStop(1,'transparent');
  CTX.strokeStyle=ag;CTX.lineWidth=3.5;
  CTX.beginPath();CTX.moveTo(0,GY);CTX.lineTo(W,GY);CTX.stroke();
  const gg=CTX.createLinearGradient(0,GY-24,0,GY+10);
  gg.addColorStop(0,stage.floorAccent+'48');gg.addColorStop(1,'transparent');
  CTX.fillStyle=gg;CTX.fillRect(0,GY-24,W,34);
}

// ════════════════════════════════════════════════════════════════════
//  FIGHTER DRAWING — Fully articulated, state-aware
// ════════════════════════════════════════════════════════════════════
function drawFighter(f){
  const x=Math.round(f.x), y=Math.round(f.y);
  const t=f.animT;
  // Shadow
  CTX.fillStyle='rgba(0,0,0,.42)';
  CTX.beginPath();CTX.ellipse(x,y+3,34*f.bodyScale,9*f.bodyScale,0,0,Math.PI*2);CTX.fill();
  CTX.save();
  // SF-style black outline glow
  CTX.shadowColor='rgba(0,0,0,0.9)';CTX.shadowBlur=QUAL().glow?7*f.bodyScale:0;CTX.shadowOffsetX=0;CTX.shadowOffsetY=3*f.bodyScale;
  if(f.hurtFlash>0){CTX.shadowColor=f.roster.color;CTX.shadowBlur=28;CTX.globalAlpha=0.62+Math.sin(t*52)*.38;}
  if(f.blockFlash>0){CTX.shadowColor='#88aaff';CTX.shadowBlur=20;}
  if(f.exFlash>0){CTX.shadowColor='#ffee00';CTX.shadowBlur=34;}
  // Boss phase 2 aura
  if(!f.isPlayer && G.bossEntered2 && f.hp < f.maxHp*0.5){
    CTX.save();CTX.translate(x,y);
    const aura=CTX.createRadialGradient(0,-65*f.bodyScale,5*f.bodyScale,0,-65*f.bodyScale,98*f.bodyScale);
    aura.addColorStop(0,'rgba(255,80,0,0)');aura.addColorStop(0.55,'rgba(255,40,0,0.22)');aura.addColorStop(1,'rgba(255,80,0,0)');
    CTX.fillStyle=aura;CTX.globalAlpha=0.55+Math.sin(t*7)*0.25;
    CTX.beginPath();CTX.arc(0,-65*f.bodyScale,98*f.bodyScale,0,Math.PI*2);CTX.fill();
    for(let i=0;i<5;i++){
      const a=t*4.5+i*Math.PI*0.4;
      CTX.strokeStyle=`rgba(255,${60+i*24},0,0.72)`;CTX.lineWidth=1.8*f.bodyScale;
      CTX.globalAlpha=0.25+Math.sin(t*8+i)*0.28;
      CTX.beginPath();
      CTX.moveTo(Math.cos(a)*48*f.bodyScale,-65*f.bodyScale+Math.sin(a)*28*f.bodyScale);
      CTX.lineTo(Math.cos(a)*72*f.bodyScale,-65*f.bodyScale+Math.sin(a)*44*f.bodyScale);
      CTX.stroke();
    }
    CTX.globalAlpha=1;CTX.restore();
  }
  if(f.superFlash>0){
    CTX.shadowColor=f.roster.color;CTX.shadowBlur=52;
    CTX.globalAlpha=0.26+Math.sin(t*20)*.16;
    CTX.strokeStyle=f.roster.color;CTX.lineWidth=5;
    CTX.beginPath();CTX.arc(x,y-58*f.bodyScale,58*f.bodyScale+Math.sin(t*14)*8,0,Math.PI*2);CTX.stroke();
    CTX.globalAlpha=1;
  }
  if(f.invincible>0&&Math.floor(t*22)%2===0) CTX.globalAlpha=0.4;
  CTX.translate(x,y);
  if(f.facing<0) CTX.scale(-1,1);

  // ── Attack phase: 0..1 progress through the current move ──
  f.atkProg=0; f.atkE=1;
  if(['attack','special','super'].includes(f.state)&&f.currentMove&&!f.currentMove.isGrab){
    const m=f.currentMove, total=(m.startup+m.active+m.recover)/60;
    f.atkProg=Math.max(0,Math.min(1,1-(f.stateTimer/total)));
    f.atkE=atkExt(f.atkProg);
  }
  // ── Squash & stretch: land-squash, rise-stretch, attack lean ──
  {
    let sx=1, sy=1;
    if(f._landT>0){const k=f._landT/0.14;sy=1-0.10*k;sx=1+0.09*k;}
    else if(!f.onGround&&f.vy<-220){sy=1.06;sx=0.95;}
    else if(!f.onGround&&f.vy>320){sy=1.04;sx=0.97;}
    if(f.atkE>0.6) sx+=0.03*(f.atkE-0.6);
    if(sx!==1||sy!==1) CTX.scale(sx,sy);
  }

  // ── Rage aura ──
  if(f.raging){
    const sc=f.bodyScale,pulse=Math.sin(f.animT*9)*10;
    const rg=CTX.createRadialGradient(0,-65*sc,0,0,-65*sc,88*sc+pulse);
    rg.addColorStop(0,'rgba(255,70,0,0.42)');rg.addColorStop(0.55,'rgba(220,20,0,0.20)');rg.addColorStop(1,'transparent');
    CTX.globalAlpha=0.65+Math.sin(f.animT*8)*0.18;CTX.fillStyle=rg;
    CTX.beginPath();CTX.arc(0,-65*sc,88*sc+pulse,0,Math.PI*2);CTX.fill();
    CTX.globalAlpha=0.55+Math.sin(f.animT*12)*0.28;
    CTX.strokeStyle='rgba(255,90,0,0.88)';CTX.lineWidth=3.5*sc;
    CTX.beginPath();CTX.arc(0,-65*sc,(70+Math.sin(f.animT*10)*7)*sc,0,Math.PI*2);CTX.stroke();
    CTX.globalAlpha=0.30+Math.sin(f.animT*16)*0.18;
    CTX.strokeStyle='rgba(255,180,0,0.75)';CTX.lineWidth=1.8*sc;
    CTX.beginPath();CTX.arc(0,-65*sc,(50+Math.sin(f.animT*14)*5)*sc,0,Math.PI*2);CTX.stroke();
    // Flame streaks
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2+f.animT*3;CTX.globalAlpha=0.28+Math.sin(f.animT*8+i)*0.14;CTX.strokeStyle='rgba(255,120,0,0.7)';CTX.lineWidth=2*sc;CTX.beginPath();CTX.moveTo(Math.cos(a)*62*sc,-65*sc+Math.sin(a)*30*sc);CTX.lineTo(Math.cos(a)*82*sc,-65*sc+Math.sin(a)*40*sc);CTX.stroke();}
    CTX.globalAlpha=1;
  }
  // ── Equipped aura (customization) ──
  if(f.isPlayer && (AURAS[SET.aura]||AURAS[0]).c){
    const a=(AURAS[SET.aura]||AURAS[0]).c;
    const ac=a==='rainbow'?`hsl(${Math.floor((f.animT*140)%360)},100%,62%)`:a;
    const sc2=f.bodyScale, pls=Math.sin(f.animT*5)*6;
    CTX.globalAlpha=0.40+Math.sin(f.animT*4)*0.12;
    const ag2=CTX.createRadialGradient(0,-60*sc2,8*sc2,0,-60*sc2,(80*sc2)+pls);
    ag2.addColorStop(0,'transparent');ag2.addColorStop(0.7,colA(ac,0));ag2.addColorStop(0.85,ac);ag2.addColorStop(1,'transparent');
    CTX.fillStyle=ag2;CTX.beginPath();CTX.arc(0,-60*sc2,(80*sc2)+pls,0,Math.PI*2);CTX.fill();
    // ground ring
    CTX.globalAlpha=0.55+Math.sin(f.animT*6)*0.2;
    CTX.strokeStyle=ac;CTX.lineWidth=2.5*sc2;
    CTX.beginPath();CTX.ellipse(0,0,(40+Math.sin(f.animT*5)*4)*sc2,9*sc2,0,0,Math.PI*2);CTX.stroke();
    // rising sparkles
    for(let i=0;i<3;i++){
      const sy3=-((f.animT*60+i*45)%130)*sc2, sx3=Math.sin(f.animT*3+i*2.1)*30*sc2;
      CTX.globalAlpha=Math.max(0,0.7-(-sy3/(130*sc2))*0.7);
      CTX.fillStyle=ac;CTX.beginPath();CTX.arc(sx3,sy3,2.2*sc2,0,Math.PI*2);CTX.fill();
    }
    CTX.globalAlpha=1;
  }
  // ── Parry-ready glow (player only) ──
  if(f.parryTimer>0&&f.isPlayer){
    const frac=f.parryTimer/0.18;
    CTX.globalAlpha=frac*0.7;
    CTX.strokeStyle='#ffd700';CTX.lineWidth=4*f.bodyScale;
    CTX.beginPath();CTX.ellipse(0,-65*f.bodyScale,48*f.bodyScale,78*f.bodyScale,0,0,Math.PI*2);CTX.stroke();
    CTX.globalAlpha=1;
  }

  try{
    switch(f.id){
      case 'paddy':      drawPaddy(f,t);      break;
      case 'mcgregor':   drawMcGregor(f,t);   break;
      case 'badClover':  drawBadClover(f,t);  break;
      case 'darkLep':    drawDarkLep(f,t);    break;
      case 'banshee':    drawBanshee(f,t);    break;
      case 'pooka':      drawPooka(f,t);      break;
      case 'redcap':     drawRedcap(f,t);     break;
      case 'cuChulainn': drawCuChulainn(f,t); break;
      case 'riverWitch': drawRiverWitch(f,t); break;
      case 'fionnMacCool':drawFionnMacCool(f,t);break;
      case 'lepQueen':   drawLepQueen(f,t);   break;
      case 'dullahan':   drawDullahan(f,t);   break;
      case 'lepKing':    drawLepKing(f,t);    break;
      default:           drawGenericFighter(f,t);
    }
  }catch(err){
    // A throwing draw used to abort render() at the same point every
    // frame → 'background with only the villain'. Now: log once, pop
    // the likely-leaked save(), and fall back to a generic silhouette.
    if(!drawFighter._warned){console.error('Fighter draw failed for',f.id,err);drawFighter._warned=true;}
    try{CTX.restore();CTX.translate(Math.round(f.x),Math.round(f.y));if(f.facing<0)CTX.scale(-1,1);}catch(_){}
    try{drawGenericFighter(f,t);}catch(_){}
  }
  CTX.shadowColor='transparent';CTX.shadowBlur=0;CTX.shadowOffsetX=0;CTX.shadowOffsetY=0;
  CTX.restore();
  // ── Low-HP exhaustion: sweat drops flicking off the head ──
  if(f.hp>0&&f.hp<f.maxHp*0.25&&QUAL().partMul>0.5){
    const sw=Math.sin(t*5.2);
    if(sw>0.55){
      CTX.fillStyle='rgba(140,200,255,.85)';
      const sx3=x+f.facing*20*f.bodyScale, sy3=y-128*f.bodyScale+(1-sw)*30;
      CTX.beginPath();CTX.ellipse(sx3,sy3,2.4*f.bodyScale,3.6*f.bodyScale,0,0,Math.PI*2);CTX.fill();
      CTX.beginPath();CTX.ellipse(x-f.facing*14*f.bodyScale,sy3+8,1.8*f.bodyScale,2.8*f.bodyScale,0,0,Math.PI*2);CTX.fill();
    }
  }
  // Taunt flourish
  if(f.state==='taunt'){
    CTX.font=`${Math.floor(22*f.bodyScale)}px serif`;CTX.textAlign='center';
    CTX.fillText('☘',x+Math.sin(t*6)*10,y-138*f.bodyScale-Math.abs(Math.sin(t*4))*8);
    CTX.textAlign='left';
  }
  // Stun stars
  if(f.stunned){
    for(let i=0;i<3;i++){
      const sa=t*3+i*(Math.PI*2/3);
      const sx2=x+Math.cos(sa)*28*f.bodyScale, sy2=y-108*f.bodyScale+Math.sin(sa)*10*f.bodyScale;
      CTX.fillStyle='#ffdd00';CTX.font=`${Math.floor(19*f.bodyScale)}px serif`;
      CTX.textAlign='center';CTX.fillText('★',sx2,sy2);CTX.textAlign='left';
    }
  }
}

// ── colA: any hex/hsl/rgb color → same color at given alpha (0..1) ──
// Fixes the rainbow-aura crash: 'hsl(...)' + '00' is NOT a valid CSS
// color, so addColorStop threw every frame and the player never drew.
// ── Three-phase attack curve: wind-up (-) → snap (1) → retract ──
// prog 0..1 across startup+active+recover. Negative = anticipation pull-back.
function atkExt(prog){
  if(prog<0.22) return -0.38*(prog/0.22);              // anticipation: coil back
  if(prog<0.52) return -0.38+1.38*((prog-0.22)/0.30);  // strike: snap to full
  return 1.0-((prog-0.52)/0.48)*0.85;                  // recovery: retract
}

function colA(c, a){
  if (typeof c !== 'string') return `rgba(255,255,255,${a})`;
  if (c[0] === '#'){
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    return `rgba(${r},${g},${b},${a})`;
  }
  if (c.startsWith('hsl(')) return c.replace('hsl(','hsla(').replace(')',`,${a})`);
  if (c.startsWith('rgb(')) return c.replace('rgb(','rgba(').replace(')',`,${a})`);
  return c;
}

// ── roundRect helper ──────────────────────────────────────────────
function roundRect(ctx,x,y,w,h,r){
  if(r<0)r=0;ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}

// ════════════════════════════════════════════════════════════════════
//  PADDY O'FISTS — Muscular Leprechaun, red beard, green suit
// ════════════════════════════════════════════════════════════════════
function drawPaddy(f,t){
  const sc=f.bodyScale,state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isBlock=state==='block',isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*13)*3.5*sc:0;
  const breathe=Math.sin(t*2.0)*1.8*sc;
  const wk=isWalk?t*12:0, cOff=isCrouch?18*sc:0;
  // Palette & costume system
  const pal=f.isPlayer?PALETTES[G.palette]:PALETTES[0];
  const cos=f.isPlayer?COSTUMES[G.costume]:COSTUMES[0];
  const PC=pal.color, PD=pal.dark, SK=pal.skin, BD=pal.beard, SH=pal.shoe, BL=pal.belt, VS=pal.vest;

  CTX.save();
  if(isDead){CTX.rotate(Math.PI*0.46);CTX.translate(12*sc,-14*sc);}

  // Cape (costume option)
  if(cos.cape){
    const capeY=-80*sc+bob+breathe;
    CTX.fillStyle=f.isPlayer?'#cc2200':'#880000';
    CTX.beginPath();
    CTX.moveTo(-18*sc,capeY);
    CTX.quadraticCurveTo(-48*sc,capeY+30*sc,-38*sc,-30*sc+bob);
    CTX.quadraticCurveTo(-22*sc,-40*sc+bob,-16*sc,-22*sc+bob);
    CTX.lineTo(-18*sc,capeY);CTX.closePath();CTX.fill();
    CTX.fillStyle='#ff8800';
    CTX.beginPath();CTX.moveTo(-18*sc,capeY);CTX.lineTo(-18*sc,capeY+8*sc);
    CTX.quadraticCurveTo(-44*sc,capeY+36*sc,-36*sc,-26*sc+bob);
    CTX.quadraticCurveTo(-20*sc,-38*sc+bob,-16*sc,-22*sc+bob);CTX.closePath();CTX.fill();
  }

  // ── LEGS — palette-colored trousers ──
  const bLA=isWalk?Math.sin(wk)*.38:isJump?-0.35:isCrouch?.5:0;
  const fLA=isWalk?-Math.sin(wk)*.38:isJump?.3:isCrouch?.65:isKick?-1.0:0;
  CTX.fillStyle=PC;
  CTX.save();CTX.translate(-11*sc,-58*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-7*sc,0,15*sc,44*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle=SH;roundRect(CTX,-10*sc,42*sc-cOff,22*sc,12*sc,4*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-4*sc,43*sc-cOff,8*sc,5*sc,2*sc);CTX.fill();
  CTX.restore();
  CTX.fillStyle=PC;
  CTX.save();CTX.translate(11*sc,-58*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-7*sc,0,15*sc,44*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle=SH;roundRect(CTX,-4*sc,42*sc-cOff,22*sc,12*sc,4*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,0,43*sc-cOff,8*sc,5*sc,2*sc);CTX.fill();
  CTX.restore();

  // ── BODY — palette coat with waistcoat ──
  CTX.fillStyle=PC;
  roundRect(CTX,-24*sc,-104*sc+bob+breathe+cOff*.5,48*sc,52*sc-cOff*.4,9*sc);CTX.fill();
  // Waistcoat
  CTX.fillStyle=VS;
  roundRect(CTX,-14*sc,-100*sc+bob+breathe+cOff*.5,28*sc,42*sc-cOff*.3,5*sc);CTX.fill();
  // Vest buttons
  CTX.fillStyle='#ffd700';
  for(let i=0;i<4;i++){CTX.beginPath();CTX.arc(0,(-92+i*10)*sc+bob+breathe+cOff*.5,2.5*sc,0,Math.PI*2);CTX.fill();}
  // Coat lapels
  CTX.fillStyle=PD;
  CTX.beginPath();CTX.moveTo(-24*sc,-104*sc+bob+breathe+cOff*.5);CTX.lineTo(-14*sc,-92*sc+bob+breathe+cOff*.5);CTX.lineTo(-14*sc,-58*sc+bob+breathe+cOff*.5);CTX.lineTo(-24*sc,-52*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
  CTX.beginPath();CTX.moveTo(24*sc,-104*sc+bob+breathe+cOff*.5);CTX.lineTo(14*sc,-92*sc+bob+breathe+cOff*.5);CTX.lineTo(14*sc,-58*sc+bob+breathe+cOff*.5);CTX.lineTo(24*sc,-52*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
  // Belt
  CTX.fillStyle=BL;roundRect(CTX,-24*sc,-56*sc+bob+breathe+cOff*.5,48*sc,9*sc,3*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-7*sc,-56*sc+bob+breathe+cOff*.5,14*sc,9*sc,2*sc);CTX.fill();
  CTX.fillStyle='#cc8800';CTX.beginPath();CTX.arc(0,-51.5*sc+bob+breathe+cOff*.5,3*sc,0,Math.PI*2);CTX.fill();

  // ── ARMS — thick, muscular ──
  const bAS=isWalk?Math.sin(wk+Math.PI)*.30:0;
  const fAS=isWalk?-Math.sin(wk)*.30:0;
  // Back arm
  CTX.fillStyle=PC;
  CTX.save();CTX.translate(-30*sc,-96*sc+bob+breathe+cOff*.5);CTX.rotate(bAS);
  roundRect(CTX,-8*sc,0,17*sc,30*sc,7*sc);CTX.fill();
  CTX.fillStyle=SK;roundRect(CTX,-7*sc,28*sc,15*sc,14*sc,5*sc);CTX.fill();
  CTX.fillStyle=SK;roundRect(CTX,-9*sc,40*sc,18*sc,16*sc,6*sc);CTX.fill();
  CTX.restore();
  // Front arm — state dependent
  CTX.fillStyle=PC;
  if(isPunch){
    const fistBig=f.currentMove?.key==='hp'?1.25:1.0;
    // wind-up pulls the fist back, strike snaps it out, recovery retracts
    const e=Math.max(-0.38,f.atkE??1), ext=Math.max(0.12,e);
    CTX.save();CTX.translate((22+e*5)*sc,-96*sc+bob+breathe+cOff*.5);
    if(e<0) CTX.rotate(e*0.45);
    roundRect(CTX,-6*sc,-2*sc,(8+34*ext)*sc,16*sc,7*sc);CTX.fill();
    CTX.fillStyle=SK;roundRect(CTX,(34*ext)*sc,-7*sc,22*sc*fistBig,22*sc*fistBig,8*sc);CTX.fill();
    if(f.currentMove?.key==='hp'&&(f.atkE??1)>0.7){
      for(let i=0;i<6;i++){const ia=i/6*Math.PI*2;CTX.strokeStyle='rgba(255,200,50,.85)';CTX.lineWidth=2*sc;CTX.beginPath();CTX.moveTo(44*sc+Math.cos(ia)*10*sc,4*sc+Math.sin(ia)*10*sc);CTX.lineTo(44*sc+Math.cos(ia)*20*sc,4*sc+Math.sin(ia)*20*sc);CTX.stroke();}
    }
    CTX.restore();
  } else if(isKick){
    CTX.save();CTX.translate(28*sc,-96*sc+bob+breathe+cOff*.5);CTX.rotate(-0.5);
    roundRect(CTX,-7*sc,0,15*sc,28*sc,6*sc);CTX.fill();
    CTX.fillStyle=SK;roundRect(CTX,-7*sc,26*sc,15*sc,12*sc,5*sc);CTX.fill();CTX.restore();
  } else if(isBlock){
    CTX.save();CTX.translate(18*sc,-100*sc+bob);CTX.rotate(-0.62);
    roundRect(CTX,-6*sc,0,32*sc,14*sc,6*sc);CTX.fill();
    CTX.fillStyle=SK;roundRect(CTX,24*sc,-4*sc,14*sc,18*sc,6*sc);CTX.fill();CTX.restore();
    CTX.save();CTX.translate(22*sc,-88*sc+bob);CTX.rotate(-1.3);
    roundRect(CTX,-6*sc,0,14*sc,26*sc,6*sc);CTX.fill();CTX.restore();
  } else if(state==='idle'&&!isJump){
    // fighting guard stance: lead fist raised near the chin, bobbing
    const gb=Math.sin(t*3.2)*2*sc;
    CTX.save();CTX.translate(26*sc,-98*sc+bob+breathe+gb*0.4);CTX.rotate(-1.05);
    roundRect(CTX,-7*sc,0,15*sc,24*sc,6*sc);CTX.fill();CTX.restore();
    CTX.fillStyle=SK;roundRect(CTX,30*sc,-122*sc+bob+breathe+gb,17*sc,17*sc,6*sc);CTX.fill();
  } else {
    CTX.save();CTX.translate(30*sc,-96*sc+bob+breathe+cOff*.5);CTX.rotate(fAS);
    roundRect(CTX,-8*sc,0,17*sc,30*sc,7*sc);CTX.fill();
    CTX.fillStyle=SK;roundRect(CTX,-7*sc,28*sc,15*sc,14*sc,5*sc);CTX.fill();
    CTX.fillStyle=SK;roundRect(CTX,-9*sc,40*sc,18*sc,16*sc,6*sc);CTX.fill();CTX.restore();
  }
  // Kick leg
  if(isKick){
    const kBase=f.currentMove?.key==='hk'?-1.1:f.currentMove?.key==='mk'?-0.72:-0.48;
    const e=f.atkE??1;
    const kAmt=e<0 ? 0.28*(-e/0.38) : kBase*Math.max(0.1,e); // coil then swing
    CTX.fillStyle=PC;
    CTX.save();CTX.translate(11*sc,-58*sc+bob);CTX.rotate(kAmt);
    roundRect(CTX,-7*sc,0,15*sc,46*sc,6*sc);CTX.fill();
    CTX.fillStyle=SH;roundRect(CTX,-4*sc,44*sc,22*sc,12*sc,4*sc);CTX.fill();
    CTX.fillStyle='#ffd700';roundRect(CTX,0,45*sc,8*sc,5*sc,2*sc);CTX.fill();CTX.restore();
  }

  // ── NECK ──
  CTX.fillStyle=SK;roundRect(CTX,-9*sc,-112*sc+bob+cOff*.3,18*sc,14*sc,5*sc);CTX.fill();

  // ── HEAD — round, with beard in palette color ──
  const hb=isHurt?Math.sin(t*22)*4*sc:0;
  CTX.fillStyle=SK;CTX.beginPath();CTX.ellipse(hb/2,-126*sc+bob+cOff*.3,22*sc,22*sc,0,0,Math.PI*2);CTX.fill();
  // Rosy cheeks
  CTX.fillStyle='rgba(255,120,80,.28)';
  CTX.beginPath();CTX.arc(-14*sc+hb/2,-124*sc+bob+cOff*.3,5.5*sc,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.arc(14*sc+hb/2,-124*sc+bob+cOff*.3,5.5*sc,0,Math.PI*2);CTX.fill();
  // Bushy beard (palette color)
  CTX.fillStyle=BD;
  CTX.beginPath();CTX.moveTo(-22*sc,-118*sc+bob+cOff*.3+hb/2);CTX.quadraticCurveTo(-26*sc,-104*sc+bob,hb/2,-100*sc+bob+cOff*.3);CTX.quadraticCurveTo(26*sc,-104*sc+bob,22*sc,-118*sc+bob+cOff*.3+hb/2);CTX.fill();
  // Beard highlight
  CTX.fillStyle=BD+'aa';
  CTX.beginPath();CTX.moveTo(-18*sc,-118*sc+bob+cOff*.3+hb/2);CTX.quadraticCurveTo(-20*sc,-106*sc+bob,hb/2,-102*sc+bob+cOff*.3);CTX.quadraticCurveTo(20*sc,-106*sc+bob,18*sc,-118*sc+bob+cOff*.3+hb/2);CTX.fill();
  // Curly moustache
  CTX.strokeStyle=BD;CTX.lineWidth=3.5*sc;
  CTX.beginPath();CTX.moveTo(-12*sc+hb/2,-120*sc+bob+cOff*.3+hb/2);CTX.quadraticCurveTo(-18*sc+hb/2,-114*sc+bob,-10*sc+hb/2,-116*sc+bob+cOff*.3+hb/2);CTX.stroke();
  CTX.beginPath();CTX.moveTo(12*sc+hb/2,-120*sc+bob+cOff*.3+hb/2);CTX.quadraticCurveTo(18*sc+hb/2,-114*sc+bob,10*sc+hb/2,-116*sc+bob+cOff*.3+hb/2);CTX.stroke();
  // Eyes — blue, friendly
  const eyeY=-129*sc+bob+cOff*.3;
  if(isHurt){
    CTX.strokeStyle='#cc0000';CTX.lineWidth=2.5*sc;
    [[-9,0],[7,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+hb/2,eyeY-3*sc);CTX.lineTo((ex+5)*sc+hb/2,eyeY+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+hb/2,eyeY-3*sc);CTX.lineTo(ex*sc+hb/2,eyeY+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#fff';CTX.beginPath();CTX.ellipse(-9*sc+hb/2,eyeY,5.5*sc,6.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+hb/2,eyeY,5.5*sc,6.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#44aaee';CTX.beginPath();CTX.ellipse(-9*sc+hb/2,eyeY,3.5*sc,4.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+hb/2,eyeY,3.5*sc,4.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#111';CTX.beginPath();CTX.ellipse(-9*sc+hb/2,eyeY,2*sc,2.8*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+hb/2,eyeY,2*sc,2.8*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,255,255,.95)';CTX.beginPath();CTX.arc(-8.5*sc+hb/2,eyeY-2.5*sc,1.6*sc,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.arc(7.5*sc+hb/2,eyeY-2.5*sc,1.6*sc,0,Math.PI*2);CTX.fill();
    // Eyebrows (palette beard color)
    CTX.strokeStyle=BD;CTX.lineWidth=3.2*sc;
    CTX.beginPath();CTX.moveTo(-15*sc+hb/2,eyeY-7*sc);CTX.quadraticCurveTo(-9*sc+hb/2,eyeY-12*sc,-3*sc+hb/2,eyeY-7*sc);CTX.stroke();
    CTX.beginPath();CTX.moveTo(3*sc+hb/2,eyeY-7*sc);CTX.quadraticCurveTo(9*sc+hb/2,eyeY-12*sc,15*sc+hb/2,eyeY-7*sc);CTX.stroke();
  }
  // Big round nose
  CTX.fillStyle='#e8803a';CTX.beginPath();CTX.arc(hb/2,-121*sc+bob+cOff*.3,5*sc,0,Math.PI*2);CTX.fill();
  // Nostrils
  CTX.fillStyle='#aa4422';CTX.beginPath();CTX.arc(-2.5*sc+hb/2,-121*sc+bob+cOff*.3,1.8*sc,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.arc(2.5*sc+hb/2,-121*sc+bob+cOff*.3,1.8*sc,0,Math.PI*2);CTX.fill();
  // Big grin
  CTX.strokeStyle=isHurt?'#cc0000':'#553322';CTX.lineWidth=2*sc;
  const mY=-114*sc+bob+cOff*.3;
  CTX.beginPath();
  if(isHurt){CTX.arc(hb/2,mY-3*sc,5*sc,0,Math.PI);}
  else{CTX.arc(hb/2,mY-3*sc,7*sc,0.1,Math.PI-0.1,true);}
  CTX.stroke();
  // Ears
  CTX.fillStyle=SK;CTX.beginPath();CTX.ellipse(-22*sc+hb/2,-124*sc+bob+cOff*.3,5.5*sc,7*sc,0,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(22*sc+hb/2,-124*sc+bob+cOff*.3,5.5*sc,7*sc,0,0,Math.PI*2);CTX.fill();
  // Clay pipe
  if(!isHurt&&!isDead){
    CTX.strokeStyle='#d4a060';CTX.lineWidth=3*sc;
    CTX.beginPath();CTX.moveTo(12*sc+hb/2,mY-3*sc);CTX.bezierCurveTo(22*sc+hb/2,mY-3*sc,26*sc+hb/2,mY-8*sc,24*sc+hb/2,mY-14*sc);CTX.stroke();
    CTX.fillStyle='#c09050';CTX.beginPath();CTX.ellipse(24*sc+hb/2,mY-16*sc,5*sc,3.5*sc,0.3,0,Math.PI*2);CTX.fill();
    CTX.globalAlpha=0.28+Math.abs(Math.sin(t*1.5))*.28;
    CTX.fillStyle='#cccccc';
    CTX.beginPath();CTX.arc(26*sc+hb/2+Math.sin(t*2)*2*sc,mY-23*sc-Math.abs(Math.sin(t))*6*sc,3*sc,0,Math.PI*2);CTX.fill();
    CTX.globalAlpha=1;
  }

  // ── TOP HAT / CROWN (costume-aware) ──
  const hatTop=(-186+cOff*.3)*sc+bob;
  if(cos.crown){
    // Royal crown (gold)
    CTX.fillStyle='#cc7700';
    roundRect(CTX,-20*sc,hatTop+22*sc,40*sc,20*sc,4*sc);CTX.fill();
    CTX.fillStyle='#ffd700';
    // Crown points
    [[-14,0],[-5,-14],[5,-14],[14,0]].forEach(([cx,cy])=>{
      CTX.beginPath();CTX.arc(cx*sc,hatTop+20*sc+cy*sc,6*sc,0,Math.PI*2);CTX.fill();
    });
    roundRect(CTX,-20*sc,hatTop+26*sc,40*sc,16*sc,3*sc);CTX.fill();
    // Jewels
    [['#ff0000',-10],['#00ccff',0],['#ff0000',10]].forEach(([c,ox])=>{
      CTX.fillStyle=c;CTX.beginPath();CTX.arc(ox*sc,hatTop+33*sc,4*sc,0,Math.PI*2);CTX.fill();
    });
    CTX.strokeStyle='#886600';CTX.lineWidth=1.5*sc;CTX.strokeRect(-20*sc,hatTop+26*sc,40*sc,16*sc);
  } else {
    // Classic top hat (palette dark color)
    CTX.fillStyle=PD;
    roundRect(CTX,-22*sc,hatTop+38*sc,44*sc,12*sc,3*sc);CTX.fill();
    roundRect(CTX,-16*sc,hatTop,32*sc,40*sc,3*sc);CTX.fill();
    CTX.fillStyle='#ffd700';roundRect(CTX,-16*sc,hatTop+36*sc,32*sc,5*sc,1.5*sc);CTX.fill();
    CTX.fillStyle='#ffd700';roundRect(CTX,-6*sc,hatTop+34*sc,12*sc,10*sc,2*sc);CTX.fill();
    CTX.strokeStyle='#cc8800';CTX.lineWidth=1.5*sc;CTX.strokeRect(-6*sc,hatTop+34*sc,12*sc,10*sc);
    // Shamrock on hat
    CTX.fillStyle='#22cc22';
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2-Math.PI/2;CTX.beginPath();CTX.arc(Math.cos(a)*5*sc,hatTop+20*sc+Math.sin(a)*5*sc,4.5*sc,0,Math.PI*2);CTX.fill();}
    CTX.fillStyle='#22cc22';roundRect(CTX,-1*sc,hatTop+24*sc,2*sc,8*sc,1*sc);CTX.fill();
  }

  // Super rainbow aura
  if(isSuper){
    const rc=['#ff0000','#ff8800','#ffff00','#00ff00','#0088ff','#8800ff'];
    rc.forEach((c,i)=>{CTX.strokeStyle=c;CTX.lineWidth=4*sc;CTX.globalAlpha=0.4+Math.sin(t*10+i)*.3;CTX.beginPath();CTX.arc(0,-68*sc,58*sc+i*8*sc+Math.sin(t*8+i)*5*sc,0,Math.PI*2);CTX.stroke();});
    for(let i=0;i<8;i++){const a=t*4+i/8*Math.PI*2;CTX.fillStyle='#ffd700';CTX.globalAlpha=0.78;CTX.beginPath();CTX.ellipse(Math.cos(a)*62*sc,-68*sc+Math.sin(a)*36*sc,5.5*sc,3.8*sc,a,0,Math.PI*2);CTX.fill();}
    CTX.globalAlpha=1;
  }
  CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  McGREGOR — Real likeness: shirtless, MCGREGOR tattoo, blue eyes, beard
// ════════════════════════════════════════════════════════════════════
function drawMcGregor(f,t){
  const sc=f.bodyScale,state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isBlock=state==='block',isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*12)*2.5*sc:0;
  const breathe=Math.sin(t*2)*1.5*sc;
  const wk=isWalk?t*11:0, cOff=isCrouch?18*sc:0;

  CTX.save();
  if(isDead){CTX.rotate(Math.PI*.45);CTX.translate(8*sc,-12*sc);}

  // ── LEGS — UFC shorts navy blue ──
  const bLA=isWalk?Math.sin(wk)*.38:isJump?-0.35:isCrouch?.5:0;
  const fLA=isWalk?-Math.sin(wk)*.38:isJump?.28:isCrouch?.65:isKick?-0.9:0;
  CTX.fillStyle='#002266';
  CTX.save();CTX.translate(-11*sc,-55*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-7*sc,0,15*sc,40*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-7*sc,0,15*sc,5*sc,2*sc);CTX.fill();
  CTX.fillStyle='#d4956a';roundRect(CTX,-6*sc,38*sc-cOff,13*sc,16*sc,4*sc);CTX.fill();
  CTX.fillStyle='#222';roundRect(CTX,-8*sc,52*sc-cOff,20*sc,10*sc,3*sc);CTX.fill();CTX.restore();
  CTX.fillStyle='#002266';
  CTX.save();CTX.translate(11*sc,-55*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-7*sc,0,15*sc,40*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-7*sc,0,15*sc,5*sc,2*sc);CTX.fill();
  CTX.fillStyle='#d4956a';roundRect(CTX,-6*sc,38*sc-cOff,13*sc,16*sc,4*sc);CTX.fill();
  CTX.fillStyle='#222';roundRect(CTX,-3*sc,52*sc-cOff,22*sc,10*sc,3*sc);CTX.fill();CTX.restore();

  // ── BODY — muscular, shirtless, iconic tattoos ──
  CTX.fillStyle='#d4956a';
  roundRect(CTX,-22*sc,-100*sc+bob+breathe+cOff*.5,44*sc,52*sc-cOff*.4,7*sc);CTX.fill();
  // Pectoral muscles
  CTX.fillStyle='#c8855a';
  CTX.beginPath();CTX.ellipse(-10*sc,-82*sc+bob+breathe+cOff*.5,11*sc,12*sc,0,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(10*sc,-82*sc+bob+breathe+cOff*.5,11*sc,12*sc,0,0,Math.PI*2);CTX.fill();
  // Abs definition
  for(let row=0;row<3;row++) for(let col=0;col<2;col++){
    CTX.fillStyle='rgba(155,95,50,.48)';
    CTX.beginPath();CTX.ellipse((-5+col*10)*sc,(-68+row*11)*sc+bob+breathe+cOff*.5,4*sc,5*sc,0,0,Math.PI*2);CTX.fill();
  }
  // MAIN CHEST TATTOO — the gorilla/panther head (simplified but distinctive)
  // Wings (feather spread)
  CTX.strokeStyle='rgba(40,10,0,.75)';CTX.lineWidth=1.8*sc;
  for(let i=0;i<8;i++){
    const fa=(i/8*Math.PI)+Math.PI*.1;
    CTX.beginPath();CTX.moveTo(-8*sc,-88*sc+bob+breathe+cOff*.5);CTX.lineTo((-8-Math.cos(fa)*18)*sc,(-88-Math.sin(fa)*12)*sc+bob+breathe+cOff*.5);CTX.stroke();
    CTX.beginPath();CTX.moveTo(8*sc,-88*sc+bob+breathe+cOff*.5);CTX.lineTo((8+Math.cos(Math.PI-fa)*18)*sc,(-88-Math.sin(fa)*12)*sc+bob+breathe+cOff*.5);CTX.stroke();
  }
  // Central animal face
  CTX.fillStyle='rgba(80,20,0,.7)';CTX.beginPath();CTX.ellipse(0,-82*sc+bob+breathe+cOff*.5,10*sc,9*sc,0,0,Math.PI*2);CTX.fill();
  CTX.strokeStyle='rgba(180,60,0,.8)';CTX.lineWidth=1.2*sc;
  // Eyes of animal
  CTX.fillStyle='rgba(220,80,0,.8)';CTX.beginPath();CTX.ellipse(-4*sc,-84*sc+bob+breathe+cOff*.5,2.5*sc,2*sc,0,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(4*sc,-84*sc+bob+breathe+cOff*.5,2.5*sc,2*sc,0,0,Math.PI*2);CTX.fill();
  // MCGREGOR text tattoo on lower abdomen
  CTX.fillStyle='rgba(30,10,0,.7)';CTX.font=`bold ${Math.round(5.5*sc)}px serif`;CTX.textAlign='center';
  CTX.fillText('McGREGOR',0,-62*sc+bob+breathe+cOff*.5);CTX.textAlign='left';
  // Arm tattoos (roses on right/left)
  CTX.strokeStyle='rgba(40,0,80,.7)';CTX.lineWidth=1.5*sc;CTX.globalAlpha=0.8;
  CTX.beginPath();CTX.moveTo(-20*sc,-98*sc+bob+breathe);CTX.bezierCurveTo(-26*sc,-88*sc,-24*sc,-74*sc,-22*sc,-60*sc+bob+breathe);CTX.stroke();
  CTX.beginPath();CTX.moveTo(16*sc,-96*sc+bob+breathe);CTX.bezierCurveTo(22*sc,-86*sc,20*sc,-72*sc,18*sc,-58*sc+bob+breathe);CTX.stroke();
  CTX.globalAlpha=1;
  // UFC belt
  CTX.fillStyle='#8B6914';roundRect(CTX,-22*sc,-52*sc+bob+breathe+cOff*.5,44*sc,8*sc,2*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-8*sc,-52*sc+bob+breathe+cOff*.5,16*sc,8*sc,2*sc);CTX.fill();
  CTX.fillStyle='#000';CTX.font=`bold ${Math.round(5*sc)}px Exo 2,sans-serif`;CTX.textAlign='center';CTX.fillText('UFC',0,-46*sc+bob+breathe+cOff*.5);CTX.textAlign='left';
  // UFC shorts body
  CTX.fillStyle='#002266';roundRect(CTX,-22*sc,-48*sc+bob+cOff*.5,44*sc,12*sc,2*sc);CTX.fill();

  // ── ARMS — thick, athletic ──
  const bAA=isWalk?Math.sin(wk+Math.PI)*.28:0;
  const fAA=isWalk?-Math.sin(wk)*.28:0;
  // Back arm
  CTX.fillStyle='#d4956a';
  CTX.save();CTX.translate(-28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(bAA);
  roundRect(CTX,-6*sc,0,14*sc,28*sc,5*sc);CTX.fill();
  // Tattoo on back arm
  CTX.strokeStyle='rgba(40,0,80,.65)';CTX.lineWidth=1.2*sc;CTX.globalAlpha=0.8;
  CTX.beginPath();CTX.moveTo(-2*sc,4*sc);CTX.bezierCurveTo(-6*sc,12*sc,-4*sc,20*sc,-2*sc,26*sc);CTX.stroke();
  CTX.globalAlpha=1;
  // MMA glove
  CTX.fillStyle='#cc1100';CTX.beginPath();CTX.arc(1*sc,32*sc,10*sc,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#990000';CTX.beginPath();CTX.arc(1*sc,32*sc,7*sc,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#ddd';for(let kn=0;kn<4;kn++){CTX.beginPath();CTX.arc((-4+kn*3)*sc,29*sc,1.5*sc,0,Math.PI*2);CTX.fill();}
  CTX.restore();
  // Front arm — punch extended
  if(isPunch){
    CTX.fillStyle='#d4956a';
    CTX.save();CTX.translate(24*sc,-94*sc+bob+breathe+cOff*.5);
    roundRect(CTX,-5*sc,-2*sc,38*sc,14*sc,5*sc);CTX.fill();
    CTX.fillStyle='#cc1100';CTX.beginPath();CTX.arc(36*sc,5*sc,12*sc,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#990000';CTX.beginPath();CTX.arc(36*sc,5*sc,8*sc,0,Math.PI*2);CTX.fill();
    if(f.currentMove?.key==='hp'){
      for(let ii=0;ii<6;ii++){const ia=ii/6*Math.PI*2;CTX.strokeStyle='rgba(255,200,50,.78)';CTX.lineWidth=1.5*sc;CTX.beginPath();CTX.moveTo(36*sc+Math.cos(ia)*10*sc,5*sc+Math.sin(ia)*10*sc);CTX.lineTo(36*sc+Math.cos(ia)*20*sc,5*sc+Math.sin(ia)*20*sc);CTX.stroke();}
    }
    CTX.restore();
  } else if(isKick){
    CTX.fillStyle='#d4956a';
    CTX.save();CTX.translate(24*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(-0.45);
    roundRect(CTX,-5*sc,0,14*sc,28*sc,5*sc);CTX.fill();
    CTX.fillStyle='#cc1100';CTX.beginPath();CTX.arc(4*sc,31*sc,10*sc,0,Math.PI*2);CTX.fill();CTX.restore();
  } else if(isBlock){
    CTX.fillStyle='#d4956a';
    CTX.save();CTX.translate(20*sc,-98*sc+bob);CTX.rotate(-0.65);
    roundRect(CTX,-5*sc,0,30*sc,14*sc,5*sc);CTX.fill();
    CTX.fillStyle='#cc1100';CTX.beginPath();CTX.arc(28*sc,6*sc,10*sc,0,Math.PI*2);CTX.fill();CTX.restore();
  } else {
    CTX.fillStyle='#d4956a';
    CTX.save();CTX.translate(28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(fAA);
    roundRect(CTX,-6*sc,0,14*sc,28*sc,5*sc);CTX.fill();
    // Arm tattoo
    CTX.strokeStyle='rgba(40,0,80,.65)';CTX.lineWidth=1.2*sc;CTX.globalAlpha=0.8;
    CTX.beginPath();CTX.moveTo(2*sc,4*sc);CTX.bezierCurveTo(6*sc,12*sc,4*sc,20*sc,2*sc,26*sc);CTX.stroke();
    CTX.globalAlpha=1;
    CTX.fillStyle='#cc1100';CTX.beginPath();CTX.arc(1*sc,32*sc,10*sc,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#990000';CTX.beginPath();CTX.arc(1*sc,32*sc,7*sc,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#ddd';for(let kn=0;kn<4;kn++){CTX.beginPath();CTX.arc((-4+kn*3)*sc,29*sc,1.5*sc,0,Math.PI*2);CTX.fill();}
    CTX.restore();
  }
  if(isKick){
    const kAmt=f.currentMove?.key==='hk'?-1.15:f.currentMove?.key==='mk'?-0.8:-0.55;
    CTX.fillStyle='#002266';
    CTX.save();CTX.translate(11*sc,-55*sc+bob);CTX.rotate(kAmt);
    roundRect(CTX,-7*sc,0,15*sc,42*sc,5*sc);CTX.fill();
    CTX.fillStyle='#d4956a';roundRect(CTX,-6*sc,40*sc,13*sc,16*sc,4*sc);CTX.fill();
    CTX.fillStyle='#222';roundRect(CTX,-3*sc,54*sc,22*sc,10*sc,3*sc);CTX.fill();CTX.restore();
  }

  // ── NECK + HEAD ──
  CTX.fillStyle='#d4956a';roundRect(CTX,-9*sc,-112*sc+bob+cOff*.3,18*sc,14*sc,4*sc);CTX.fill();
  // Neck tattoo
  CTX.strokeStyle='rgba(40,0,80,.65)';CTX.lineWidth=1*sc;CTX.globalAlpha=0.7;
  CTX.beginPath();CTX.moveTo(-5*sc,-112*sc+bob);CTX.lineTo(-2*sc,-106*sc+bob);CTX.lineTo(0,-112*sc+bob);CTX.stroke();
  CTX.globalAlpha=1;
  const headBob=isHurt?Math.sin(t*22)*4*sc:0;
  CTX.fillStyle='#d4956a';CTX.beginPath();CTX.ellipse(headBob/2,-126*sc+bob+cOff*.3,20*sc,20*sc,0,0,Math.PI*2);CTX.fill();
  // Short hair — sandy/light brown, not too long
  CTX.fillStyle='#9a7040';CTX.beginPath();CTX.ellipse(headBob/2,-140*sc+bob+cOff*.3,18*sc,7*sc,0,0,Math.PI*2);CTX.fill();
  // Stubble beard (McGregor's signature look)
  CTX.fillStyle='#8a6030';
  CTX.beginPath();CTX.moveTo(-17*sc,-118*sc+bob+cOff*.3);CTX.quadraticCurveTo(-19*sc,-108*sc+bob,-17*sc,-102*sc+bob+cOff*.3);CTX.lineTo(headBob/2,-100*sc+bob+cOff*.3);CTX.lineTo(17*sc,-102*sc+bob+cOff*.3);CTX.quadraticCurveTo(19*sc,-108*sc+bob,17*sc,-118*sc+bob+cOff*.3);CTX.fill();
  // Moustache line
  CTX.strokeStyle='#7a5020';CTX.lineWidth=2.5*sc;
  CTX.beginPath();CTX.moveTo(-8*sc+headBob/2,-120*sc+bob+cOff*.3);CTX.quadraticCurveTo(0,-116*sc+bob,8*sc+headBob/2,-120*sc+bob+cOff*.3);CTX.stroke();
  // Eyes — the famous blue McGregor eyes
  const eyeY2=-128*sc+bob+cOff*.3;
  if(isHurt){
    CTX.strokeStyle='#cc0000';CTX.lineWidth=2*sc;
    [[-9,0],[7,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+headBob/2,eyeY2-3*sc);CTX.lineTo((ex+5)*sc+headBob/2,eyeY2+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+headBob/2,eyeY2-3*sc);CTX.lineTo(ex*sc+headBob/2,eyeY2+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#fff';CTX.beginPath();CTX.ellipse(-9*sc+headBob/2,eyeY2,5.5*sc,5.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+headBob/2,eyeY2,5.5*sc,5.5*sc,0,0,Math.PI*2);CTX.fill();
    // Famous blue irises
    CTX.fillStyle='#44aaff';CTX.beginPath();CTX.ellipse(-9*sc+headBob/2,eyeY2,3.5*sc,4*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+headBob/2,eyeY2,3.5*sc,4*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#111';CTX.beginPath();CTX.ellipse(-9*sc+headBob/2,eyeY2,2*sc,2.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(7*sc+headBob/2,eyeY2,2*sc,2.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,255,255,.92)';CTX.beginPath();CTX.arc(-8*sc+headBob/2,eyeY2-2*sc,1.3*sc,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.arc(8*sc+headBob/2,eyeY2-2*sc,1.3*sc,0,Math.PI*2);CTX.fill();
    // Intense furrowed brows
    CTX.strokeStyle='#6a4018';CTX.lineWidth=2.8*sc;
    CTX.beginPath();CTX.moveTo(-14*sc+headBob/2,eyeY2-6*sc);CTX.lineTo(-4*sc+headBob/2,eyeY2-3*sc);CTX.stroke();
    CTX.beginPath();CTX.moveTo(4*sc+headBob/2,eyeY2-3*sc);CTX.lineTo(14*sc+headBob/2,eyeY2-6*sc);CTX.stroke();
  }
  // Smirk / grimace
  CTX.strokeStyle=isHurt?'#cc0000':'#6a3a18';CTX.lineWidth=1.8*sc;
  const mY2=-114*sc+bob+cOff*.3;
  CTX.beginPath();
  if(isHurt){CTX.arc(headBob/2,mY2-4*sc,5*sc,0,Math.PI);}
  else{CTX.moveTo(-6*sc+headBob/2,mY2);CTX.quadraticCurveTo(0+headBob/2,mY2+3*sc,8*sc+headBob/2,mY2-1*sc);}
  CTX.stroke();
  // Ears
  CTX.fillStyle='#c4855a';CTX.beginPath();CTX.ellipse(-20*sc+headBob/2,-125*sc+bob+cOff*.3,5*sc,7*sc,0,0,Math.PI*2);CTX.fill();
  CTX.beginPath();CTX.ellipse(20*sc+headBob/2,-125*sc+bob+cOff*.3,5*sc,7*sc,0,0,Math.PI*2);CTX.fill();
  // Super: orange MMA energy burst
  if(isSuper){
    CTX.strokeStyle='#ff8800';CTX.lineWidth=4*sc;
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*3;CTX.globalAlpha=0.5+Math.sin(t*8+i)*.3;CTX.beginPath();CTX.moveTo(Math.cos(a)*45*sc,-60*sc);CTX.lineTo(Math.cos(a)*72*sc,-60*sc);CTX.stroke();}
    CTX.strokeStyle='#ffaa00';CTX.lineWidth=3*sc;CTX.globalAlpha=0.65;
    CTX.beginPath();CTX.arc(0,-60*sc,52*sc+Math.sin(t*12)*6*sc,0,Math.PI*2);CTX.stroke();
    CTX.globalAlpha=1;
  }
  CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  BAD CLOVER — cursed four-leaf shamrock monster
// ════════════════════════════════════════════════════════════════════
function drawBadClover(f,t){
  const sc=f.bodyScale,state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*11)*4*sc:0,breathe=Math.sin(t*1.8)*2.5*sc;
  const wk=isWalk?t*10:0,cOff=isCrouch?16*sc:0;
  CTX.save();if(isDead){CTX.rotate(Math.PI*.46);CTX.translate(10*sc,-14*sc);}
  // Vine legs
  const bLA=isWalk?Math.sin(wk)*.35:isKick?-0.85:0;
  const fLA=isWalk?-Math.sin(wk)*.35:isCrouch?.6:isKick?-1.0:0;
  CTX.fillStyle='#004400';
  CTX.save();CTX.translate(-12*sc,-58*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-7*sc,0,15*sc,44*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle='#006600';roundRect(CTX,-9*sc,42*sc-cOff,20*sc,10*sc,3*sc);CTX.fill();
  for(let i=0;i<3;i++){CTX.strokeStyle='#002200';CTX.lineWidth=2*sc;CTX.beginPath();CTX.moveTo((-6+i*5)*sc,50*sc-cOff);CTX.lineTo((-10+i*7)*sc,58*sc-cOff);CTX.stroke();}
  CTX.restore();
  CTX.fillStyle='#004400';
  CTX.save();CTX.translate(12*sc,-58*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-7*sc,0,15*sc,44*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle='#006600';roundRect(CTX,-5*sc,42*sc-cOff,20*sc,10*sc,3*sc);CTX.fill();
  for(let i=0;i<3;i++){CTX.strokeStyle='#002200';CTX.lineWidth=2*sc;CTX.beginPath();CTX.moveTo((-2+i*5)*sc,50*sc-cOff);CTX.lineTo((-4+i*7)*sc,58*sc-cOff);CTX.stroke();}
  CTX.restore();
  // Leafy body
  CTX.fillStyle='#005500';roundRect(CTX,-26*sc,-108*sc+bob+breathe+cOff*.5,52*sc,56*sc-cOff*.4,10*sc);CTX.fill();
  CTX.fillStyle='#006600';
  for(let i=0;i<4;i++){const ly=(-100+i*12)*sc+bob+breathe+cOff*.5;CTX.beginPath();CTX.ellipse(-8*sc,ly,12*sc,5*sc,0.3,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(8*sc,ly+3*sc,10*sc,4*sc,-0.3,0,Math.PI*2);CTX.fill();}
  // Thorns
  CTX.fillStyle='#002200';
  [[-20,-95],[-20,-75],[20,-85],[20,-65],[-26,-60],[26,-70]].forEach(([x,y])=>{
    CTX.beginPath();CTX.moveTo(x*sc,y*sc+bob+breathe+cOff*.5);CTX.lineTo((x-5)*sc,(y-10)*sc+bob+breathe+cOff*.5);CTX.lineTo((x+5)*sc,(y-10)*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
  });
  // Vine belt
  CTX.strokeStyle='#003300';CTX.lineWidth=5*sc;
  CTX.beginPath();CTX.moveTo(-26*sc,-54*sc+bob+breathe+cOff*.5);CTX.bezierCurveTo(-10*sc,-50*sc+bob,10*sc,-58*sc+bob,26*sc,-54*sc+bob+breathe+cOff*.5);CTX.stroke();
  // Arms
  const bAS=isWalk?Math.sin(wk+Math.PI)*.28:0,fAS2=isWalk?-Math.sin(wk)*.28:0;
  CTX.fillStyle='#004400';
  CTX.save();CTX.translate(-32*sc,-98*sc+bob+breathe+cOff*.5);CTX.rotate(bAS);
  roundRect(CTX,-8*sc,0,17*sc,32*sc,7*sc);CTX.fill();
  CTX.fillStyle='#006600';for(let i=0;i<4;i++){const a=i/4*Math.PI*2;CTX.beginPath();CTX.ellipse(Math.cos(a)*7*sc,30*sc+Math.sin(a)*5*sc,6*sc,4*sc,a,0,Math.PI*2);CTX.fill();}
  CTX.restore();
  if(isPunch){
    CTX.fillStyle='#004400';CTX.save();CTX.translate(26*sc,-98*sc+bob+breathe+cOff*.5);
    roundRect(CTX,-6*sc,-2*sc,44*sc,16*sc,7*sc);CTX.fill();
    CTX.fillStyle='#006600';CTX.beginPath();CTX.arc(40*sc,6*sc,13*sc,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#002200';for(let i=0;i<6;i++){const a=i/6*Math.PI*2;CTX.beginPath();CTX.moveTo(40*sc+Math.cos(a)*13*sc,6*sc+Math.sin(a)*13*sc);CTX.lineTo(40*sc+Math.cos(a)*21*sc,6*sc+Math.sin(a)*21*sc);CTX.stroke();}
    CTX.restore();
  } else {
    CTX.fillStyle='#004400';CTX.save();CTX.translate(32*sc,-98*sc+bob+breathe+cOff*.5);CTX.rotate(fAS2);
    roundRect(CTX,-8*sc,0,17*sc,32*sc,7*sc);CTX.fill();
    CTX.fillStyle='#006600';for(let i=0;i<4;i++){const a=i/4*Math.PI*2;CTX.beginPath();CTX.ellipse(Math.cos(a)*7*sc,30*sc+Math.sin(a)*5*sc,6*sc,4*sc,a,0,Math.PI*2);CTX.fill();}
    CTX.restore();
  }
  if(isKick){CTX.fillStyle='#004400';CTX.save();CTX.translate(12*sc,-58*sc+bob);CTX.rotate(-1.0);roundRect(CTX,-7*sc,0,15*sc,46*sc,6*sc);CTX.fill();CTX.fillStyle='#006600';roundRect(CTX,-5*sc,44*sc,20*sc,10*sc,3*sc);CTX.fill();CTX.restore();}
  // Neck stalk
  CTX.fillStyle='#005500';roundRect(CTX,-11*sc,-118*sc+bob+cOff*.3,22*sc,14*sc,5*sc);CTX.fill();
  // Head — four-leaf clover shape
  const hb2=isHurt?Math.sin(t*18)*5*sc:0;
  const hy=-132*sc+bob+cOff*.3;
  ['#006600','#005500','#007700','#004400'].forEach((c,i)=>{
    CTX.fillStyle=c;
    const [lx,ly]=[[-14,-10],[14,-10],[0,-22],[0,0]][i];
    CTX.beginPath();CTX.ellipse(lx*sc+hb2/2,hy+ly*sc,15*sc,12*sc,i*0.4,0,Math.PI*2);CTX.fill();
  });
  // Veins on leaves
  CTX.strokeStyle='rgba(0,30,0,.55)';CTX.lineWidth=1.5*sc;
  [[-14,-10],[14,-10],[0,-22],[0,0]].forEach(([lx,ly])=>{
    CTX.beginPath();CTX.moveTo(lx*sc+hb2/2,hy+ly*sc-12*sc);CTX.lineTo(lx*sc+hb2/2,hy+ly*sc+12*sc);CTX.stroke();
    CTX.beginPath();CTX.moveTo(lx*sc-15*sc+hb2/2,hy+ly*sc);CTX.lineTo(lx*sc+15*sc+hb2/2,hy+ly*sc);CTX.stroke();
  });
  // Glowing red eyes
  const eyeYC=hy-5*sc;
  if(isHurt){
    CTX.strokeStyle='#ff0000';CTX.lineWidth=3*sc;
    [[-8,0],[6,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+hb2/2,eyeYC-3*sc);CTX.lineTo((ex+5)*sc+hb2/2,eyeYC+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+hb2/2,eyeYC-3*sc);CTX.lineTo(ex*sc+hb2/2,eyeYC+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#ff3300';CTX.beginPath();CTX.ellipse(-8*sc+hb2/2,eyeYC,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(8*sc+hb2/2,eyeYC,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#aa0000';CTX.beginPath();CTX.ellipse(-8*sc+hb2/2,eyeYC,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.beginPath();CTX.ellipse(8*sc+hb2/2,eyeYC,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();
    const eg=CTX.createRadialGradient(-8*sc+hb2/2,eyeYC,0,-8*sc+hb2/2,eyeYC,10*sc);
    eg.addColorStop(0,'rgba(255,60,0,.5)');eg.addColorStop(1,'transparent');
    CTX.fillStyle=eg;CTX.beginPath();CTX.arc(-8*sc+hb2/2,eyeYC,10*sc,0,Math.PI*2);CTX.fill();
  }
  CTX.strokeStyle=isHurt?'#ff0000':'#001100';CTX.lineWidth=2*sc;
  CTX.beginPath();if(isHurt){CTX.arc(hb2/2,hy+4*sc,6*sc,0,Math.PI);}else{CTX.arc(hb2/2,hy+3*sc,7*sc,0,Math.PI,true);}CTX.stroke();
  // Thorns around head
  if(!isHurt){CTX.fillStyle='#002200';for(let i=0;i<8;i++){const a=i/8*Math.PI*2;CTX.beginPath();CTX.moveTo(Math.cos(a)*20*sc+hb2/2,hy+Math.sin(a)*18*sc);CTX.lineTo(Math.cos(a)*28*sc+hb2/2,hy+Math.sin(a)*28*sc);CTX.lineTo(Math.cos(a+0.15)*22*sc+hb2/2,hy+Math.sin(a+0.15)*20*sc);CTX.closePath();CTX.fill();}}
  if(isSuper){['#004400','#006600','#002200','#008800'].forEach((c,i)=>{CTX.strokeStyle=c;CTX.lineWidth=4*sc;CTX.globalAlpha=0.5+Math.sin(t*10+i)*.3;CTX.beginPath();CTX.arc(0,-70*sc,55*sc+i*8*sc,0,Math.PI*2);CTX.stroke();});CTX.globalAlpha=1;}
  CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  DARK LEPRECHAUN — Seamus Darkhat
// ════════════════════════════════════════════════════════════════════
function drawDarkLep(f,t){
  const sc=f.bodyScale,state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*14)*3*sc:0,breathe=Math.sin(t*2.2)*1.6*sc;
  const wk=isWalk?t*12:0,cOff=isCrouch?18*sc:0;
  CTX.save();if(isDead){CTX.rotate(Math.PI*.44);CTX.translate(9*sc,-13*sc);}
  // Black trousers + dark boots
  const bLA=isWalk?Math.sin(wk)*.38:isJump?-0.4:isCrouch?.5:0;
  const fLA=isWalk?-Math.sin(wk)*.38:isJump?.3:isCrouch?.65:isKick?-1.0:0;
  CTX.fillStyle='#111111';
  CTX.save();CTX.translate(-10*sc,-55*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-6*sc,0,13*sc,40*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle='#222222';roundRect(CTX,-8*sc,38*sc-cOff,20*sc,11*sc,4*sc);CTX.fill();
  CTX.fillStyle='#440055';roundRect(CTX,-4*sc,39*sc-cOff,7*sc,4*sc,1*sc);CTX.fill();
  CTX.restore();
  CTX.fillStyle='#111111';
  CTX.save();CTX.translate(10*sc,-55*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-6*sc,0,13*sc,40*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle='#222222';roundRect(CTX,-4*sc,38*sc-cOff,20*sc,11*sc,4*sc);CTX.fill();
  CTX.fillStyle='#440055';roundRect(CTX,0,39*sc-cOff,7*sc,4*sc,1*sc);CTX.fill();
  CTX.restore();
  // Black coat
  CTX.fillStyle='#111';roundRect(CTX,-22*sc,-102*sc+bob+breathe+cOff*.5,44*sc,50*sc-cOff*.4,8*sc);CTX.fill();
  CTX.fillStyle='#220033';roundRect(CTX,-20*sc,-100*sc+bob+breathe+cOff*.5,40*sc,46*sc-cOff*.3,6*sc);CTX.fill();
  // Ragged coat edges
  CTX.fillStyle='#111';for(let i=0;i<5;i++){const rx=(-22+i*11)*sc;CTX.beginPath();CTX.moveTo(rx,-52*sc+bob+breathe+cOff*.5);CTX.lineTo((rx-4*sc),-44*sc+bob+cOff*.5);CTX.lineTo((rx+4*sc),-44*sc+bob+cOff*.5);CTX.closePath();CTX.fill();}
  // Curse symbol on chest
  CTX.strokeStyle='rgba(150,0,255,.6)';CTX.lineWidth=1.5*sc;
  CTX.beginPath();CTX.moveTo(0,-90*sc+bob+breathe+cOff*.5);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2,r=(i%2===0?8:4)*sc;CTX.lineTo(Math.cos(a)*r,(-90+Math.sin(a)*r)*sc+bob+breathe+cOff*.5);}
  CTX.closePath();CTX.stroke();
  CTX.fillStyle='#222';roundRect(CTX,-22*sc,-54*sc+bob+breathe+cOff*.5,44*sc,7*sc,2*sc);CTX.fill();
  CTX.fillStyle='#440055';roundRect(CTX,-6*sc,-54*sc+bob+breathe+cOff*.5,12*sc,7*sc,2*sc);CTX.fill();
  // Dark arms
  const bAS=isWalk?Math.sin(wk+Math.PI)*.3:0,fAS=isWalk?-Math.sin(wk)*.3:0;
  CTX.fillStyle='#111';
  CTX.save();CTX.translate(-28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(bAS);
  roundRect(CTX,-6*sc,0,13*sc,28*sc,5*sc);CTX.fill();
  CTX.fillStyle='#f08840';roundRect(CTX,-6*sc,26*sc,13*sc,12*sc,4*sc);CTX.fill();
  CTX.strokeStyle='rgba(150,0,255,.7)';CTX.lineWidth=2*sc;
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2;CTX.beginPath();CTX.moveTo(Math.cos(a)*5*sc,32*sc+Math.sin(a)*5*sc);CTX.lineTo(Math.cos(a)*9*sc,32*sc+Math.sin(a)*9*sc);CTX.stroke();}
  CTX.restore();
  if(isPunch){
    CTX.fillStyle='#111';CTX.save();CTX.translate(22*sc,-94*sc+bob+breathe+cOff*.5);
    roundRect(CTX,-5*sc,-2*sc,40*sc,13*sc,5*sc);CTX.fill();
    const dg=CTX.createRadialGradient(38*sc,5*sc,0,38*sc,5*sc,15*sc);dg.addColorStop(0,'rgba(180,0,255,.9)');dg.addColorStop(1,'transparent');
    CTX.fillStyle=dg;CTX.beginPath();CTX.arc(38*sc,5*sc,15*sc,0,Math.PI*2);CTX.fill();CTX.restore();
  } else {
    CTX.fillStyle='#111';CTX.save();CTX.translate(28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(fAS);
    roundRect(CTX,-6*sc,0,13*sc,28*sc,5*sc);CTX.fill();
    CTX.fillStyle='#f08840';roundRect(CTX,-6*sc,26*sc,13*sc,12*sc,4*sc);CTX.fill();
    CTX.strokeStyle='rgba(150,0,255,.7)';CTX.lineWidth=2*sc;
    for(let i=0;i<4;i++){const a=i/4*Math.PI*2;CTX.beginPath();CTX.moveTo(Math.cos(a)*5*sc,32*sc+Math.sin(a)*5*sc);CTX.lineTo(Math.cos(a)*9*sc,32*sc+Math.sin(a)*9*sc);CTX.stroke();}
    CTX.restore();
  }
  if(isKick){CTX.fillStyle='#111';CTX.save();CTX.translate(10*sc,-55*sc+bob);CTX.rotate(-1.0);roundRect(CTX,-6*sc,0,13*sc,43*sc,5*sc);CTX.fill();CTX.fillStyle='#222';roundRect(CTX,-4*sc,41*sc,20*sc,11*sc,4*sc);CTX.fill();CTX.restore();}
  CTX.fillStyle='#f08840';roundRect(CTX,-8*sc,-110*sc+bob+cOff*.3,16*sc,14*sc,4*sc);CTX.fill();
  const hbD=isHurt?Math.sin(t*21)*4*sc:0;
  CTX.fillStyle='#f08840';CTX.beginPath();CTX.ellipse(hbD/2,-124*sc+bob+cOff*.3,20*sc,20*sc,0,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#111';CTX.beginPath();CTX.moveTo(-18*sc,-116*sc+bob+cOff*.3+hbD/2);CTX.quadraticCurveTo(-22*sc,-104*sc+bob,hbD/2,-100*sc+bob+cOff*.3);CTX.quadraticCurveTo(22*sc,-104*sc+bob,18*sc,-116*sc+bob+cOff*.3+hbD/2);CTX.fill();
  CTX.fillStyle='#111';CTX.beginPath();CTX.ellipse(hbD/2,-136*sc+bob+cOff*.3,18*sc,8*sc,0,0,Math.PI*2);CTX.fill();
  const eyeYD=-127*sc+bob+cOff*.3;
  if(isHurt){
    CTX.strokeStyle='#ff4400';CTX.lineWidth=2.5*sc;
    [[-8,0],[6,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+hbD/2,eyeYD-3*sc);CTX.lineTo((ex+5)*sc+hbD/2,eyeYD+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+hbD/2,eyeYD-3*sc);CTX.lineTo(ex*sc+hbD/2,eyeYD+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#ff6600';CTX.beginPath();CTX.ellipse(-8*sc+hbD/2,eyeYD,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(8*sc+hbD/2,eyeYD,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#cc2200';CTX.beginPath();CTX.ellipse(-8*sc+hbD/2,eyeYD,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(8*sc+hbD/2,eyeYD,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();
  }
  CTX.strokeStyle=isHurt?'#ff4400':'#553322';CTX.lineWidth=2*sc;
  CTX.beginPath();if(isHurt){CTX.arc(hbD/2,-113*sc+bob+cOff*.3,5*sc,0,Math.PI);}else{CTX.moveTo(-7*sc+hbD/2,-112*sc+bob+cOff*.3);CTX.quadraticCurveTo(0,-109*sc+bob,7*sc+hbD/2,-113*sc+bob+cOff*.3);}CTX.stroke();
  // DarkLep hat: head center=-124*sc, radius=20*sc, top=-144*sc
  const hatYD=(-180+cOff*.3)*sc+bob; // brim at hatYD+30 = -150, well above head top -144
  CTX.fillStyle='#111';roundRect(CTX,-20*sc,hatYD+30*sc,40*sc,10*sc,2*sc);CTX.fill();
  roundRect(CTX,-14*sc,hatYD,28*sc,32*sc,3*sc);CTX.fill();
  CTX.fillStyle='#440055';roundRect(CTX,-14*sc,hatYD+28*sc,28*sc,5*sc,1*sc);CTX.fill();
  // Inverted cursed shamrock
  CTX.strokeStyle='rgba(150,0,255,.8)';CTX.lineWidth=2*sc;
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2-Math.PI/2;CTX.beginPath();CTX.arc(Math.cos(a)*4*sc,hatYD+14*sc+Math.sin(a)*4*sc,3.5*sc,0,Math.PI*2);CTX.stroke();}
  if(isSuper){['#440055','#220033','#6600aa','#110022'].forEach((c,i)=>{CTX.strokeStyle=c;CTX.lineWidth=4*sc;CTX.globalAlpha=0.5+Math.sin(t*10+i)*.3;CTX.beginPath();CTX.arc(0,-70*sc,50*sc+i*9*sc,0,Math.PI*2);CTX.stroke();});for(let i=0;i<8;i++){const a=t*4+i/8*Math.PI*2;CTX.fillStyle='#aa44ff';CTX.globalAlpha=0.7;CTX.beginPath();CTX.arc(Math.cos(a)*55*sc,-70*sc+Math.sin(a)*30*sc,4*sc,0,Math.PI*2);CTX.fill();}CTX.globalAlpha=1;}
  CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  GENERIC FIGHTER — used for Banshee, Pooka, Redcap, CuChulainn,
//  RiverWitch, FionnMacCool, LepQueen, Dullahan + fallback
// ════════════════════════════════════════════════════════════════════
function drawGenericFighter(f,t,opts={}){
  const sc=f.bodyScale,r=f.roster;
  const state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*12)*3*sc:0,breathe=Math.sin(t*2)*1.5*sc;
  const wk=isWalk?t*11:0,cOff=isCrouch?16*sc:0;
  const {
    legColor=r.dark, shoeColor='#333', bodyColor=r.color, bodyDark=r.dark,
    skinColor=r.skin||'#c8a060', eyeColor=r.eyeColor||'#111',
    headShape='round', // 'round'|'square'|'wide'
    accessory='none', // 'crown'|'hat'|'hood'|'helmet'|'none'
    accessoryColor=r.color,
    beardColor=null, beardStyle='none', // 'none'|'full'|'stubble'|'white'
    extraDraw=null,
  } = opts;

  CTX.save();
  if(isDead){CTX.rotate(Math.PI*.46);CTX.translate(10*sc,-14*sc);}

  const bLA=isWalk?Math.sin(wk)*.35:isJump?-0.38:isCrouch?.55:0;
  const _ke=f.atkE??1;
  const fLA=isWalk?-Math.sin(wk)*.35:isJump?.28:isCrouch?.65:isKick?(_ke<0?0.26*(-_ke/0.38):-0.95*Math.max(0.1,_ke)):0;
  CTX.fillStyle=legColor;
  CTX.save();CTX.translate(-11*sc,-56*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-7*sc,0,14*sc,42*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle=shoeColor;roundRect(CTX,-9*sc,40*sc-cOff,20*sc,10*sc,3*sc);CTX.fill();
  CTX.restore();
  CTX.fillStyle=legColor;
  CTX.save();CTX.translate(11*sc,-56*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-7*sc,0,14*sc,42*sc-cOff,5*sc);CTX.fill();
  CTX.fillStyle=shoeColor;roundRect(CTX,-4*sc,40*sc-cOff,20*sc,10*sc,3*sc);CTX.fill();
  CTX.restore();

  CTX.fillStyle=bodyColor;roundRect(CTX,-22*sc,-102*sc+bob+breathe+cOff*.5,44*sc,50*sc-cOff*.4,8*sc);CTX.fill();
  CTX.fillStyle=bodyDark;roundRect(CTX,-22*sc,-102*sc+bob+breathe+cOff*.5,44*sc,22*sc,7*sc);CTX.fill();

  const bAS=isWalk?Math.sin(wk+Math.PI)*.28:0,fAS=isWalk?-Math.sin(wk)*.28:0;
  CTX.fillStyle=skinColor;
  CTX.save();CTX.translate(-28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(bAS);
  roundRect(CTX,-6*sc,0,13*sc,28*sc,5*sc);CTX.fill();
  CTX.fillStyle=skinColor;roundRect(CTX,-8*sc,26*sc,16*sc,14*sc,5*sc);CTX.fill();CTX.restore();
  CTX.fillStyle=skinColor;
  if(isPunch){
    const e=Math.max(-0.38,f.atkE??1), ext=Math.max(0.12,e);
    CTX.save();CTX.translate((22+e*5)*sc,-94*sc+bob+breathe+cOff*.5);
    if(e<0) CTX.rotate(e*0.45);
    roundRect(CTX,-5*sc,-2*sc,(7+33*ext)*sc,14*sc,5*sc);CTX.fill();
    roundRect(CTX,(34*ext)*sc,-6*sc,16*sc,18*sc,5*sc);CTX.fill();CTX.restore();
  } else {
    CTX.save();CTX.translate(28*sc,-94*sc+bob+breathe+cOff*.5);CTX.rotate(fAS);
    roundRect(CTX,-6*sc,0,13*sc,28*sc,5*sc);CTX.fill();
    CTX.fillStyle=skinColor;roundRect(CTX,-8*sc,26*sc,16*sc,14*sc,5*sc);CTX.fill();CTX.restore();
  }
  if(isKick){
    CTX.fillStyle=legColor;CTX.save();CTX.translate(11*sc,-56*sc+bob);CTX.rotate(-0.9);
    roundRect(CTX,-7*sc,0,14*sc,44*sc,5*sc);CTX.fill();
    CTX.fillStyle=shoeColor;roundRect(CTX,-4*sc,42*sc,20*sc,10*sc,3*sc);CTX.fill();CTX.restore();
  }

  CTX.fillStyle=skinColor;roundRect(CTX,-9*sc,-112*sc+bob+cOff*.3,18*sc,13*sc,4*sc);CTX.fill();
  const hbG=isHurt?Math.sin(t*20)*4*sc:0;
  const headW=headShape==='wide'?26:headShape==='square'?22:21;
  CTX.fillStyle=skinColor;CTX.beginPath();CTX.ellipse(hbG/2,-126*sc+bob+cOff*.3,headW*sc,21*sc,0,0,Math.PI*2);CTX.fill();

  if(beardStyle==='full'||beardStyle==='white'){
    const bc=beardStyle==='white'?'#eeeeee':(beardColor||'#4a2a0a');
    CTX.fillStyle=bc;CTX.beginPath();CTX.moveTo(-18*sc,-118*sc+bob+cOff*.3+hbG/2);CTX.quadraticCurveTo(-22*sc,-104*sc+bob,hbG/2,-98*sc+bob+cOff*.3);CTX.quadraticCurveTo(22*sc,-104*sc+bob,18*sc,-118*sc+bob+cOff*.3+hbG/2);CTX.fill();
    if(beardStyle==='white'){CTX.fillStyle='#dddddd';CTX.beginPath();CTX.moveTo(-12*sc,-118*sc+bob+cOff*.3+hbG/2);CTX.quadraticCurveTo(-16*sc,-108*sc+bob,hbG/2,-100*sc+bob+cOff*.3);CTX.quadraticCurveTo(16*sc,-108*sc+bob,12*sc,-118*sc+bob+cOff*.3+hbG/2);CTX.fill();}
  }

  const eyeYG=-129*sc+bob+cOff*.3;
  if(isHurt){
    CTX.strokeStyle='#cc0000';CTX.lineWidth=2.5*sc;
    [[-9,0],[6,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+hbG/2,eyeYG-3*sc);CTX.lineTo((ex+5)*sc+hbG/2,eyeYG+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+hbG/2,eyeYG-3*sc);CTX.lineTo(ex*sc+hbG/2,eyeYG+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#fff';CTX.beginPath();CTX.ellipse(-9*sc+hbG/2,eyeYG,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(7*sc+hbG/2,eyeYG,5*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle=eyeColor;CTX.beginPath();CTX.ellipse(-9*sc+hbG/2,eyeYG,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(7*sc+hbG/2,eyeYG,3*sc,3.5*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#111';CTX.beginPath();CTX.ellipse(-9*sc+hbG/2,eyeYG,1.8*sc,2.2*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(7*sc+hbG/2,eyeYG,1.8*sc,2.2*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,255,255,.85)';CTX.beginPath();CTX.arc(-8*sc+hbG/2,eyeYG-1.5*sc,1.2*sc,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.arc(8*sc+hbG/2,eyeYG-1.5*sc,1.2*sc,0,Math.PI*2);CTX.fill();
  }
  CTX.strokeStyle=isHurt?'#cc0000':'#333';CTX.lineWidth=2*sc;
  CTX.beginPath();if(isHurt){CTX.arc(hbG/2,-118*sc+bob+cOff*.3,5*sc,0,Math.PI);}else{CTX.arc(hbG/2,-117*sc+bob+cOff*.3,6*sc,0,Math.PI,true);}CTX.stroke();
  CTX.fillStyle=skinColor;CTX.beginPath();CTX.ellipse(-22*sc+hbG/2,-124*sc+bob+cOff*.3,5.5*sc,7*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(22*sc+hbG/2,-124*sc+bob+cOff*.3,5.5*sc,7*sc,0,0,Math.PI*2);CTX.fill();

  // Accessory
  if(accessory==='crown'){
    CTX.fillStyle=accessoryColor;
    const crY=-150*sc+bob+cOff*.3;
    roundRect(CTX,-22*sc,crY+14*sc,44*sc,10*sc,3*sc);CTX.fill();
    [-18,-9,0,9,18].forEach((cx,i)=>{
      CTX.beginPath();CTX.moveTo(cx*sc,crY+14*sc);CTX.lineTo((cx+4.5)*sc,crY+(i===2?-4:2)*sc);CTX.lineTo((cx+9)*sc,crY+14*sc);CTX.closePath();CTX.fill();
      const gems=['#ff0000','#0088ff','#00ff88','#0088ff','#ff0000'];
      CTX.fillStyle=gems[i];CTX.beginPath();CTX.arc((cx+4.5)*sc,crY+(i===2?-4:2)*sc,3.5*sc,0,Math.PI*2);CTX.fill();
      CTX.fillStyle=accessoryColor;
    });
  } else if(accessory==='hat'){
    const hatY=(-183+cOff*.3)*sc+bob; // well above head (top=-147*sc)
    CTX.fillStyle=accessoryColor;
    roundRect(CTX,-20*sc,hatY+28*sc,40*sc,10*sc,2*sc);CTX.fill();
    roundRect(CTX,-14*sc,hatY,28*sc,30*sc,3*sc);CTX.fill();
    CTX.fillStyle='rgba(255,255,255,.25)';roundRect(CTX,-14*sc,hatY+26*sc,28*sc,4*sc,1*sc);CTX.fill();
  } else if(accessory==='helmet'){
    CTX.fillStyle=accessoryColor;roundRect(CTX,-22*sc,-150*sc+bob+cOff*.3,44*sc,28*sc,8*sc);CTX.fill();
    CTX.fillStyle=r.dark;roundRect(CTX,-10*sc,-146*sc+bob+cOff*.3,20*sc,18*sc,2*sc);CTX.fill();
  } else if(accessory==='hood'){
    CTX.fillStyle=accessoryColor;CTX.beginPath();CTX.arc(0,-128*sc+bob+cOff*.3,28*sc,Math.PI,2*Math.PI);CTX.fill();
    roundRect(CTX,-28*sc,-140*sc+bob+cOff*.3,56*sc,15*sc,0);CTX.fill();
  }

  if(extraDraw) extraDraw(sc,bob,breathe,cOff,hbG,t);

  if(isSuper){
    const rc=['#ff0000','#ff8800','#ffff00','#00ff00','#0088ff','#8800ff'];
    rc.forEach((c,i)=>{CTX.strokeStyle=c;CTX.lineWidth=4*sc;CTX.globalAlpha=0.45+Math.sin(t*10+i)*.28;CTX.beginPath();CTX.arc(0,-68*sc,55*sc+i*7*sc,0,Math.PI*2);CTX.stroke();});
    CTX.globalAlpha=1;
  }
  CTX.restore();
}

// ── Specific fighter wrappers using generic system ────────────────
function drawBanshee(f,t){
  drawGenericFighter(f,t,{
    legColor:'#334488',shoeColor:'#112244',bodyColor:'#aaccff',bodyDark:'#334488',
    skinColor:'#ddeeff',eyeColor:'#88ccff',headShape:'round',
    accessory:'hood',accessoryColor:'rgba(150,180,255,.7)',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Ghostly wisps around body
      for(let i=0;i<5;i++){
        const a=t2*2+i/5*Math.PI*2;
        CTX.globalAlpha=0.3+Math.sin(t2*3+i)*.2;CTX.fillStyle='#aaccff';
        CTX.beginPath();CTX.ellipse(Math.cos(a)*30*sc,-80*sc+bob+Math.sin(a*2)*15*sc,6*sc,3*sc,a,0,Math.PI*2);CTX.fill();
      }CTX.globalAlpha=1;
    }
  });
}
function drawPooka(f,t){
  drawGenericFighter(f,t,{
    legColor:'#0a0a1a',shoeColor:'#050508',bodyColor:'#111122',bodyDark:'#080810',
    skinColor:'#1a1a2e',eyeColor:'#4466aa',headShape:'wide',
    accessory:'none',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Horse mane
      CTX.fillStyle='#0a0a18';CTX.beginPath();
      for(let i=0;i<6;i++) CTX.arc((-10+i*5)*sc,-148*sc+bob+cOff*.3+Math.sin(t2*2+i)*3*sc,6*sc,0,Math.PI*2);
      CTX.fill();
    }
  });
}
function drawRedcap(f,t){
  drawGenericFighter(f,t,{
    legColor:'#330000',shoeColor:'#1a0000',bodyColor:'#662200',bodyDark:'#330000',
    skinColor:'#d48060',eyeColor:'#cc0000',headShape:'round',
    accessory:'hat',accessoryColor:'#cc0000',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Dripping blood drops from hat
      CTX.fillStyle='rgba(180,0,0,.7)';
      for(let i=0;i<4;i++){
        const bx=(-12+i*8)*sc+hb/2, by=-138*sc+bob+cOff*.3;
        CTX.beginPath();CTX.arc(bx,by+Math.abs(Math.sin(t2*2+i))*8*sc,2*sc,0,Math.PI*2);CTX.fill();
      }
    }
  });
}
function drawCuChulainn(f,t){
  drawGenericFighter(f,t,{
    legColor:'#442200',shoeColor:'#221100',bodyColor:'#884400',bodyDark:'#552200',
    skinColor:'#c87840',eyeColor:'#cc6600',headShape:'round',
    accessory:'helmet',accessoryColor:'#884400',beardStyle:'full',beardColor:'#4a2800',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Spear in back arm
      CTX.strokeStyle='#8B4513';CTX.lineWidth=3*sc;
      CTX.beginPath();CTX.moveTo(-28*sc,-94*sc+bob+breathe+cOff*.5);CTX.lineTo(-28*sc,-160*sc+bob);CTX.stroke();
      CTX.fillStyle='#888';
      CTX.beginPath();CTX.moveTo(-28*sc,-160*sc+bob);CTX.lineTo(-22*sc,-148*sc+bob);CTX.lineTo(-34*sc,-148*sc+bob);CTX.closePath();CTX.fill();
    }
  });
}
function drawRiverWitch(f,t){
  drawGenericFighter(f,t,{
    legColor:'#003344',shoeColor:'#001a22',bodyColor:'#006688',bodyDark:'#003344',
    skinColor:'#80b8c8',eyeColor:'#00aadd',headShape:'round',
    accessory:'none',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Water swirls around body
      CTX.strokeStyle='rgba(0,180,220,.5)';CTX.lineWidth=2*sc;
      for(let i=0;i<3;i++){
        const wr=28*sc+i*6*sc,wa=t2*1.5+i;
        CTX.beginPath();CTX.arc(0,-80*sc+bob+breathe+cOff*.5,wr,wa,wa+Math.PI*1.4);CTX.stroke();
      }
      // Long grey hair
      CTX.fillStyle='#aabbcc';CTX.beginPath();
      CTX.moveTo(-20*sc,-140*sc+bob+cOff*.3);CTX.bezierCurveTo(-35*sc,-110*sc,-32*sc,-80*sc,-28*sc,-50*sc+bob);CTX.lineTo(-22*sc,-50*sc+bob);CTX.lineTo(-18*sc,-102*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
      CTX.beginPath();
      CTX.moveTo(20*sc,-140*sc+bob+cOff*.3);CTX.bezierCurveTo(35*sc,-110*sc,32*sc,-80*sc,28*sc,-50*sc+bob);CTX.lineTo(22*sc,-50*sc+bob);CTX.lineTo(18*sc,-102*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
    }
  });
}
function drawFionnMacCool(f,t){
  drawGenericFighter(f,t,{
    legColor:'#4a2a0a',shoeColor:'#221208',bodyColor:'#885522',bodyDark:'#4a2a0a',
    skinColor:'#c88850',eyeColor:'#884422',headShape:'wide',headScale:1.3,
    accessory:'none',beardStyle:'full',beardColor:'#6a4020',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // GIANT scale — extra size cues
      CTX.fillStyle='rgba(255,180,80,.08)';CTX.beginPath();CTX.arc(0,-80*sc+bob,70*sc,0,Math.PI*2);CTX.fill();
    }
  });
}
function drawLepQueen(f,t){
  drawGenericFighter(f,t,{
    legColor:'#664400',shoeColor:'#331a00',bodyColor:'#cc8800',bodyDark:'#664400',
    skinColor:'#f0b870',eyeColor:'#ffd700',headShape:'round',
    accessory:'crown',accessoryColor:'#ffd700',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Gold coin aura
      for(let i=0;i<5;i++){const a=t2*2+i/5*Math.PI*2;CTX.globalAlpha=0.5+Math.sin(t2*3+i)*.3;CTX.fillStyle='#ffd700';CTX.beginPath();CTX.ellipse(Math.cos(a)*38*sc,-78*sc+bob+Math.sin(a)*22*sc,5*sc,3.5*sc,a,0,Math.PI*2);CTX.fill();}CTX.globalAlpha=1;
      // Scepter
      CTX.strokeStyle='#ffd700';CTX.lineWidth=3*sc;
      CTX.beginPath();CTX.moveTo(28*sc,-94*sc+bob+breathe+cOff*.5);CTX.lineTo(28*sc,-150*sc+bob);CTX.stroke();
      CTX.fillStyle='#ffd700';CTX.beginPath();CTX.arc(28*sc,-150*sc+bob,8*sc,0,Math.PI*2);CTX.fill();
      CTX.fillStyle='#ff4400';CTX.beginPath();CTX.arc(28*sc,-150*sc+bob,4*sc,0,Math.PI*2);CTX.fill();
    }
  });
}
function drawDullahan(f,t){
  drawGenericFighter(f,t,{
    legColor:'#220000',shoeColor:'#110000',bodyColor:'#440000',bodyDark:'#220000',
    skinColor:'#331111',eyeColor:'#ff0000',headShape:'round',
    accessory:'hood',accessoryColor:'rgba(30,0,0,.9)',
    extraDraw:(sc,bob,breathe,cOff,hb,t2)=>{
      // Severed head held in hand (carried like a weapon)
      CTX.save();CTX.translate(-28*sc,-60*sc+bob+breathe+cOff*.5);
      CTX.fillStyle='#331111';CTX.beginPath();CTX.arc(0,0,14*sc,0,Math.PI*2);CTX.fill();
      CTX.fillStyle='#ff0000';CTX.beginPath();CTX.ellipse(-4*sc,-3*sc,4*sc,4.5*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(4*sc,-3*sc,4*sc,4.5*sc,0,0,Math.PI*2);CTX.fill();
      CTX.fillStyle='#880000';CTX.beginPath();CTX.arc(0,4*sc,5*sc,0,Math.PI,true);CTX.stroke();
      // Glowing eyes
      const eg=CTX.createRadialGradient(-4*sc,-3*sc,0,-4*sc,-3*sc,8*sc);
      eg.addColorStop(0,'rgba(255,0,0,.6)');eg.addColorStop(1,'transparent');
      CTX.fillStyle=eg;CTX.beginPath();CTX.arc(-4*sc,-3*sc,8*sc,0,Math.PI*2);CTX.fill();
      CTX.restore();
      // Black horse hooves visible at feet
      CTX.fillStyle='#0a0000';
      CTX.beginPath();CTX.ellipse(-11*sc,0,12*sc,6*sc,0,0,Math.PI*2);CTX.fill();
      CTX.beginPath();CTX.ellipse(11*sc,0,12*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    }
  });
}

// ════════════════════════════════════════════════════════════════════
//  LEPRECHAUN KING — King Fionn Mór (Final Boss)
// ════════════════════════════════════════════════════════════════════
function drawLepKing(f,t){
  const sc=f.bodyScale,state=f.state;
  const isWalk=state==='walk',isAtk=['attack','special','super'].includes(state);
  const isCrouch=state==='crouch',isHurt=state==='hurt'||state==='knockdown';
  const isDead=state==='dead',isJump=!f.onGround;
  const isKick=isAtk&&['lk','mk','hk'].includes(f.currentMove?.key);
  const isPunch=isAtk&&!isKick,isSuper=state==='super';
  const bob=isWalk?Math.sin(t*10)*3.5*sc:0,breathe=Math.sin(t*1.6)*2.2*sc;
  const wk=isWalk?t*9:0,cOff=isCrouch?18*sc:0;
  CTX.save();if(isDead){CTX.rotate(Math.PI*.46);CTX.translate(12*sc,-16*sc);}
  CTX.shadowColor='#ffd700';CTX.shadowBlur=12*sc;
  // Royal breeches
  const bLA=isWalk?Math.sin(wk)*.32:isKick?-0.88:0;
  const fLA=isWalk?-Math.sin(wk)*.32:isCrouch?.56:isKick?-1.05:0;
  CTX.fillStyle='#0a4a00';
  CTX.save();CTX.translate(-14*sc,-62*sc+bob+cOff);CTX.rotate(bLA);
  roundRect(CTX,-8*sc,0,17*sc,46*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-8*sc,0,17*sc,5*sc,2*sc);CTX.fill();
  CTX.fillStyle='#6b3a1a';roundRect(CTX,-10*sc,44*sc-cOff,22*sc,12*sc,4*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-5*sc,45*sc-cOff,10*sc,5*sc,2*sc);CTX.fill();
  CTX.restore();
  CTX.fillStyle='#0a4a00';
  CTX.save();CTX.translate(14*sc,-62*sc+bob+cOff);CTX.rotate(fLA);
  roundRect(CTX,-8*sc,0,17*sc,46*sc-cOff,6*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-8*sc,0,17*sc,5*sc,2*sc);CTX.fill();
  CTX.fillStyle='#6b3a1a';roundRect(CTX,-6*sc,44*sc-cOff,22*sc,12*sc,4*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-1*sc,45*sc-cOff,10*sc,5*sc,2*sc);CTX.fill();
  CTX.restore();
  // Royal cape
  CTX.fillStyle='#880000';CTX.beginPath();CTX.moveTo(-28*sc,-108*sc+bob+breathe+cOff*.5);CTX.quadraticCurveTo(-50*sc,-70*sc,-42*sc,-48*sc+cOff*.5);CTX.lineTo(-30*sc,-48*sc+cOff*.5);CTX.lineTo(-24*sc,-58*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
  CTX.fillStyle='#cc9900';CTX.beginPath();CTX.moveTo(-28*sc,-104*sc+bob+breathe+cOff*.5);CTX.quadraticCurveTo(-46*sc,-70*sc,-40*sc,-50*sc+cOff*.5);CTX.lineTo(-32*sc,-50*sc+cOff*.5);CTX.lineTo(-26*sc,-56*sc+bob+breathe+cOff*.5);CTX.closePath();CTX.fill();
  // Grand body
  CTX.fillStyle='#1a6010';roundRect(CTX,-26*sc,-110*sc+bob+breathe+cOff*.5,52*sc,58*sc-cOff*.4,9*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-10*sc,-108*sc+bob+breathe+cOff*.5,20*sc,54*sc-cOff*.3,4*sc);CTX.fill();
  CTX.fillStyle='#cc8800';for(let i=0;i<5;i++){CTX.beginPath();CTX.arc(0,(-100+i*11)*sc+bob+breathe+cOff*.5,3.5*sc,0,Math.PI*2);CTX.fill();}
  CTX.fillStyle='#ffd700';roundRect(CTX,-30*sc,-110*sc+bob+breathe+cOff*.5,14*sc,8*sc,3*sc);CTX.fill();roundRect(CTX,16*sc,-110*sc+bob+breathe+cOff*.5,14*sc,8*sc,3*sc);CTX.fill();
  CTX.fillStyle='#cc0000';roundRect(CTX,-26*sc,-58*sc+bob+breathe+cOff*.5,52*sc,10*sc,2*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-8*sc,-58*sc+bob+breathe+cOff*.5,16*sc,10*sc,2*sc);CTX.fill();
  // Arms with golden gauntlets
  const bAS=isWalk?Math.sin(wk+Math.PI)*.26:0,fAS=isWalk?-Math.sin(wk)*.26:0;
  CTX.fillStyle='#1a6010';
  CTX.save();CTX.translate(-32*sc,-100*sc+bob+breathe+cOff*.5);CTX.rotate(bAS);
  roundRect(CTX,-8*sc,0,16*sc,30*sc,6*sc);CTX.fill();
  CTX.fillStyle='#ffd700';roundRect(CTX,-10*sc,28*sc,20*sc,14*sc,5*sc);CTX.fill();
  CTX.fillStyle='#cc8800';roundRect(CTX,-8*sc,29*sc,6*sc,5*sc,1*sc);CTX.fill();roundRect(CTX,2*sc,29*sc,6*sc,5*sc,1*sc);CTX.fill();
  CTX.restore();
  if(isPunch){
    CTX.fillStyle='#1a6010';CTX.save();CTX.translate(26*sc,-100*sc+bob+breathe+cOff*.5);
    roundRect(CTX,-6*sc,-2*sc,46*sc,16*sc,7*sc);CTX.fill();
    CTX.fillStyle='#ffd700';roundRect(CTX,38*sc,-6*sc,18*sc,18*sc,6*sc);CTX.fill();
    const rg=CTX.createRadialGradient(47*sc,4*sc,0,47*sc,4*sc,20*sc);rg.addColorStop(0,'rgba(255,255,100,.8)');rg.addColorStop(1,'transparent');
    CTX.fillStyle=rg;CTX.beginPath();CTX.arc(47*sc,4*sc,20*sc,0,Math.PI*2);CTX.fill();
    for(let i=0;i<6;i++){const ia=i/6*Math.PI*2;CTX.strokeStyle='#ffd700';CTX.lineWidth=2*sc;CTX.beginPath();CTX.moveTo(47*sc+Math.cos(ia)*14*sc,4*sc+Math.sin(ia)*14*sc);CTX.lineTo(47*sc+Math.cos(ia)*24*sc,4*sc+Math.sin(ia)*24*sc);CTX.stroke();}
    CTX.restore();
  } else {
    CTX.fillStyle='#1a6010';CTX.save();CTX.translate(32*sc,-100*sc+bob+breathe+cOff*.5);CTX.rotate(fAS);
    roundRect(CTX,-8*sc,0,16*sc,30*sc,6*sc);CTX.fill();
    CTX.fillStyle='#ffd700';roundRect(CTX,-10*sc,28*sc,20*sc,14*sc,5*sc);CTX.fill();CTX.restore();
  }
  if(isKick){CTX.fillStyle='#0a4a00';CTX.save();CTX.translate(14*sc,-62*sc+bob);CTX.rotate(-1.0);roundRect(CTX,-8*sc,0,17*sc,50*sc,6*sc);CTX.fill();CTX.fillStyle='#6b3a1a';roundRect(CTX,-6*sc,48*sc,22*sc,12*sc,4*sc);CTX.fill();CTX.fillStyle='#ffd700';roundRect(CTX,-1*sc,49*sc,10*sc,5*sc,2*sc);CTX.fill();CTX.restore();}
  // Neck + magnificent head
  CTX.fillStyle='#e8b870';roundRect(CTX,-11*sc,-120*sc+bob+cOff*.3,22*sc,14*sc,5*sc);CTX.fill();
  const hbK=isHurt?Math.sin(t*18)*4.5*sc:0;
  CTX.fillStyle='#e8b870';CTX.beginPath();CTX.ellipse(hbK/2,-136*sc+bob+cOff*.3,24*sc,22*sc,0,0,Math.PI*2);CTX.fill();
  // White magnificent beard
  CTX.fillStyle='#eeeeee';CTX.beginPath();CTX.moveTo(-22*sc,-126*sc+bob+cOff*.3+hbK/2);CTX.bezierCurveTo(-28*sc,-110*sc+bob,-30*sc,-90*sc+bob,hbK/2,-84*sc+bob+cOff*.3);CTX.bezierCurveTo(30*sc,-90*sc+bob,28*sc,-110*sc+bob,22*sc,-126*sc+bob+cOff*.3+hbK/2);CTX.fill();
  CTX.fillStyle='#dddddd';CTX.beginPath();CTX.moveTo(-12*sc,-126*sc+bob+cOff*.3+hbK/2);CTX.bezierCurveTo(-16*sc,-112*sc+bob,-18*sc,-94*sc+bob,hbK/2,-86*sc+bob+cOff*.3);CTX.bezierCurveTo(18*sc,-94*sc+bob,16*sc,-112*sc+bob,12*sc,-126*sc+bob+cOff*.3+hbK/2);CTX.fill();
  CTX.fillStyle='#eeeeee';CTX.beginPath();CTX.moveTo(-14*sc,-128*sc+bob+cOff*.3+hbK/2);CTX.bezierCurveTo(-20*sc,-122*sc+bob,-18*sc,-120*sc+bob,-10*sc,-124*sc+bob+cOff*.3+hbK/2);CTX.fill();CTX.beginPath();CTX.moveTo(14*sc,-128*sc+bob+cOff*.3+hbK/2);CTX.bezierCurveTo(20*sc,-122*sc+bob,18*sc,-120*sc+bob,10*sc,-124*sc+bob+cOff*.3+hbK/2);CTX.fill();
  CTX.fillStyle='rgba(220,120,60,.32)';CTX.beginPath();CTX.arc(-16*sc+hbK/2,-132*sc+bob+cOff*.3,6*sc,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.arc(16*sc+hbK/2,-132*sc+bob+cOff*.3,6*sc,0,Math.PI*2);CTX.fill();
  CTX.fillStyle='#d4956a';CTX.beginPath();CTX.arc(hbK/2,-133*sc+bob+cOff*.3,5.5*sc,0,Math.PI*2);CTX.fill();
  const eyeYK=-140*sc+bob+cOff*.3;
  if(isHurt){
    CTX.strokeStyle='#cc0000';CTX.lineWidth=2.5*sc;
    [[-10,0],[8,0]].forEach(([ex])=>{CTX.beginPath();CTX.moveTo(ex*sc+hbK/2,eyeYK-3*sc);CTX.lineTo((ex+5)*sc+hbK/2,eyeYK+3*sc);CTX.stroke();CTX.beginPath();CTX.moveTo((ex+5)*sc+hbK/2,eyeYK-3*sc);CTX.lineTo(ex*sc+hbK/2,eyeYK+3*sc);CTX.stroke();});
  } else {
    CTX.fillStyle='#ffffcc';CTX.beginPath();CTX.ellipse(-10*sc+hbK/2,eyeYK,5.5*sc,6*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(8*sc+hbK/2,eyeYK,5.5*sc,6*sc,0,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='#fff';CTX.beginPath();CTX.ellipse(-10*sc+hbK/2,eyeYK,3.5*sc,4*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(8*sc+hbK/2,eyeYK,3.5*sc,4*sc,0,0,Math.PI*2);CTX.fill();
    const eg=CTX.createRadialGradient(-10*sc+hbK/2,eyeYK,0,-10*sc+hbK/2,eyeYK,12*sc);
    eg.addColorStop(0,'rgba(255,255,200,.7)');eg.addColorStop(1,'transparent');
    CTX.fillStyle=eg;CTX.beginPath();CTX.arc(-10*sc+hbK/2,eyeYK,12*sc,0,Math.PI*2);CTX.fill();
    const eg2=CTX.createRadialGradient(8*sc+hbK/2,eyeYK,0,8*sc+hbK/2,eyeYK,12*sc);
    eg2.addColorStop(0,'rgba(255,255,200,.7)');eg2.addColorStop(1,'transparent');
    CTX.fillStyle=eg2;CTX.beginPath();CTX.arc(8*sc+hbK/2,eyeYK,12*sc,0,Math.PI*2);CTX.fill();
  }
  CTX.strokeStyle=isHurt?'#cc0000':'#886622';CTX.lineWidth=2*sc;
  CTX.beginPath();CTX.arc(hbK/2,-126*sc+bob+cOff*.3,6*sc,0,Math.PI,isHurt?false:true);CTX.stroke();
  // Enormous jeweled crown
  const crY=-162*sc+bob+cOff*.3;
  CTX.fillStyle='#ffd700';roundRect(CTX,-26*sc,crY+20*sc,52*sc,12*sc,4*sc);CTX.fill();
  [-22,-13,-4,5,14,22].forEach((cx,i)=>{
    const h=[14,20,26,24,18,12][i];
    CTX.fillStyle='#ffd700';CTX.beginPath();CTX.moveTo(cx*sc,crY+20*sc);CTX.lineTo((cx+4)*sc,crY+(20-h)*sc);CTX.lineTo((cx+8)*sc,crY+20*sc);CTX.closePath();CTX.fill();
    const gems=['#ff0000','#00ff88','#0088ff','#ff8800','#cc44ff','#ff0044'];
    CTX.fillStyle=gems[i];CTX.beginPath();CTX.arc((cx+4)*sc,(crY+20-h)*sc,4.5*sc,0,Math.PI*2);CTX.fill();
    CTX.fillStyle='rgba(255,255,255,.7)';CTX.beginPath();CTX.arc((cx+3)*sc,(crY+19-h)*sc,2*sc,0,Math.PI*2);CTX.fill();
  });
  CTX.fillStyle='#d4a870';CTX.beginPath();CTX.ellipse(-24*sc+hbK/2,-134*sc+bob+cOff*.3,6*sc,8*sc,0,0,Math.PI*2);CTX.fill();CTX.beginPath();CTX.ellipse(24*sc+hbK/2,-134*sc+bob+cOff*.3,6*sc,8*sc,0,0,Math.PI*2);CTX.fill();
  // Final boss super
  if(isSuper){
    const rc=['#ff0000','#ff6600','#ffff00','#00ff00','#0088ff','#8800ff'];
    rc.forEach((c,i)=>{CTX.strokeStyle=c;CTX.lineWidth=5*sc;CTX.globalAlpha=0.5+Math.sin(t*8+i)*.3;CTX.beginPath();CTX.arc(0,-70*sc,62*sc+i*9*sc,Math.PI,2*Math.PI);CTX.stroke();});
    for(let i=0;i<14;i++){const a=t*3.5+i/14*Math.PI*2;CTX.fillStyle='#ffd700';CTX.globalAlpha=0.75;CTX.beginPath();CTX.ellipse(Math.cos(a)*70*sc,-70*sc+Math.sin(a)*40*sc,5.5*sc,4*sc,a,0,Math.PI*2);CTX.fill();}
    CTX.globalAlpha=1;
  }
  CTX.shadowBlur=0;
  CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  PROJECTILE + HIT FX
// ════════════════════════════════════════════════════════════════════
function drawProjectile(pb){
  CTX.save();CTX.translate(pb.x,pb.y);CTX.rotate(pb.angle||0);
  const pg=CTX.createRadialGradient(0,0,2,0,0,pb.w);
  pg.addColorStop(0,'#ffffff');pg.addColorStop(.4,pb.color||'#ff8800');pg.addColorStop(1,'transparent');
  CTX.fillStyle=pg;CTX.globalAlpha=0.9;CTX.beginPath();CTX.arc(0,0,pb.w,0,Math.PI*2);CTX.fill();
  // Shamrock symbol for Paddy's fireball
  if(pb.color==='#22aa00'||pb.color==='#1a7010'){
    CTX.globalAlpha=0.8;CTX.fillStyle='#00dd44';
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2-Math.PI/2;CTX.beginPath();CTX.arc(Math.cos(a)*5,Math.sin(a)*5,5,0,Math.PI*2);CTX.fill();}
  }
  CTX.globalAlpha=1;CTX.restore();
}

function drawHitFX(fx){
  CTX.save();CTX.translate(fx.x,fx.y);
  const alpha=Math.max(0,fx.life*2.8);CTX.globalAlpha=alpha;
  if(fx.type==='hit'||fx.type==='super'){
    // spark color/size tiers: light=icy white, med=gold, heavy=orange, super=fire
    const c=fx.type==='super'?'#ffaa00':fx.heavy?'#ffb347':fx.tier==='light'?'#cfe8ff':'#ffe066';
    const n=fx.type==='super'?14:fx.heavy?10:fx.tier==='light'?6:8;
    for(let i=0;i<n;i++){
      const a=(i/n)*Math.PI*2,r=fx.size*(1-fx.life*1.8);
      CTX.strokeStyle=i%2===0?c:'#ffdd44';CTX.lineWidth=fx.type==='super'?3.5:2;
      CTX.beginPath();CTX.moveTo(Math.cos(a)*5,Math.sin(a)*5);CTX.lineTo(Math.cos(a)*r,Math.sin(a)*r);CTX.stroke();
    }
    const fg=CTX.createRadialGradient(0,0,0,0,0,fx.size*.45);
    fg.addColorStop(0,'rgba(255,255,200,.95)');fg.addColorStop(1,'transparent');
    CTX.fillStyle=fg;CTX.beginPath();CTX.arc(0,0,fx.size*.45,0,Math.PI*2);CTX.fill();
    // Expanding impact shockwave ring (MK style)
    const ringR=fx.size*1.7*(1-fx.life*(fx.type==='super'?1.6:2.6));
    if(ringR>4){
      CTX.strokeStyle=fx.type==='super'?'rgba(255,180,40,'+alpha*0.9+')':'rgba(255,255,255,'+alpha*0.8+')';
      CTX.lineWidth=fx.type==='super'?4:2.5;
      CTX.beginPath();CTX.arc(0,0,ringR,0,Math.PI*2);CTX.stroke();
      CTX.strokeStyle='rgba(255,220,80,'+alpha*0.4+')';CTX.lineWidth=1.5;
      CTX.beginPath();CTX.arc(0,0,ringR*0.72,0,Math.PI*2);CTX.stroke();
    }
    // Heavy hits: horizontal anime speed lines bursting from impact
    if(fx.heavy){
      const prog=1-fx.life*2.6;
      for(let i=0;i<7;i++){
        const ly=(i-3)*9, len=(46+i%3*26)*(0.4+prog), off=24+prog*70;
        CTX.strokeStyle=i%2?'rgba(255,255,255,'+(alpha*0.85)+')':'rgba(255,224,120,'+(alpha*0.7)+')';
        CTX.lineWidth=i%3===0?3:1.7;
        CTX.beginPath();CTX.moveTo(off,ly);CTX.lineTo(off+len,ly*1.25);CTX.stroke();
        CTX.beginPath();CTX.moveTo(-off,ly);CTX.lineTo(-off-len,ly*1.25);CTX.stroke();
      }
    }
  } else if(fx.type==='block'){
    CTX.strokeStyle='#88aaff';CTX.lineWidth=2;
    for(let i=0;i<6;i++){const a=(i/6)*Math.PI*2;CTX.beginPath();CTX.moveTo(0,0);CTX.lineTo(Math.cos(a)*fx.size,Math.sin(a)*fx.size);CTX.stroke();}
    CTX.fillStyle='rgba(136,170,255,.3)';CTX.beginPath();CTX.arc(0,0,fx.size*.5,0,Math.PI*2);CTX.fill();
  }
  CTX.globalAlpha=1;CTX.restore();
}

// ════════════════════════════════════════════════════════════════════
//  GLOBAL LEADERBOARD — JSONBin.io live worldwide top 10
// ════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════
//  SECURITY: the old build shipped the JSONBin MASTER KEY to every
//  visitor's browser — anyone could wipe the global board with one
//  fetch() from dev tools. The key is GONE from the client. Writes
//  now go through a server-side proxy that holds the key privately.
//
//  TO ENABLE THE GLOBAL LEADERBOARD:
//   1. Deploy leaderboard-worker.js to Cloudflare Workers (free tier)
//   2. Set env secrets JSONBIN_KEY + JSONBIN_BIN_ID on the worker
//      (and ROTATE the old key on jsonbin.io — it's public now!)
//   3. Paste your worker URL below.
//  Until then, the Hall of Glory runs in local-only mode.
// ════════════════════════════════════════════════════════════════════
const LB_PROXY_URL = 'https://dry-cake-a7ef.axelblazedev.workers.dev/'; // e.g. 'https://rbf-leaderboard.yourname.workers.dev'
const LB_CACHE_KEY = 'rbf_lb_cache';

// ── Player profile ─────────────────────────────────────────────────
let _playerName     = localStorage.getItem('rbf_player_name') || '';
let _playerBest     = parseInt(localStorage.getItem('rbf_player_best')||'0',10);
let _playerBestStages = parseInt(localStorage.getItem('rbf_player_best_stages')||'0',10);

function _savePlayerBest(score, stages){
  if(score > _playerBest){
    _playerBest = score;
    _playerBestStages = stages;
    localStorage.setItem('rbf_player_best', score);
    localStorage.setItem('rbf_player_best_stages', stages);
  }
}

// ════════════════════════════════════════════════════════════════════
//  ANTI-HACK SYSTEM
//  Tracks: session timing, score-per-second rate, stage progression,
//  combo plausibility, hash chain validation.
//  Hackers who inject G.score directly will fail the hash check.
// ════════════════════════════════════════════════════════════════════
const AH = {
  sessionStart: 0,       // when the run started
  scoreLog:     [],      // [{ts, pts, stage}]  every addScore call
  stageTimings: [],      // ms spent on each stage
  stageStart:   0,
  lastHash:     0,       // rolling hash of score events
  violations:   0,       // accumulated suspicion count
  blocked:      false,   // hard ban for this session

  // Called when a new game run begins
  startRun(){
    this.sessionStart = performance.now();
    this.scoreLog     = [];
    this.stageTimings = [];
    this.stageStart   = performance.now();
    this.lastHash     = (0xcafe1234 ^ (Date.now() & 0xffffff)) >>> 0;
    this.violations   = 0;
    this.blocked      = false;
  },

  // Called on every addScore — builds rolling hash
  recordScore(pts, stage){
    const ts = performance.now();
    this.scoreLog.push({ts, pts, stage});
    // Rolling hash: XOR + rotate with pts and ts
    const v = (pts & 0xffff) ^ ((ts|0) & 0xffff) ^ ((stage+1) * 0x9e37);
    this.lastHash = (((this.lastHash << 5) | (this.lastHash >>> 27)) ^ v) >>> 0;
  },

  // Called when advancing a stage — logs time spent
  recordStageComplete(stageIdx){
    const elapsed = performance.now() - this.stageStart;
    this.stageTimings.push({stageIdx, ms: elapsed});
    this.stageStart = performance.now();
  },

  // Final validation before submitting to leaderboard
  validate(score, stagesCleared){
    if(this.blocked) return {ok:false, reason:'session_blocked'};

    const totalMs = performance.now() - this.sessionStart;

    // 1. Minimum total time — at least 18s per stage cleared (very lenient)
    const minMsPerStage = 18000;
    if(stagesCleared > 0 && totalMs / stagesCleared < minMsPerStage){
      this.violations += 5;
      if(this.violations >= 5) return {ok:false, reason:'speed_hack'};
    }

    // 2. Score-per-second ceiling — generous ceiling of 1200 pts/s
    // (real max is ~400/s in perfect play, but be lenient to avoid false positives)
    const totalSec = totalMs / 1000;
    const ptsPerSec = score / Math.max(totalSec, 1);
    if(ptsPerSec > 1200){
      this.violations += 4;
      if(this.violations >= 4) return {ok:false, reason:'score_rate'};
    }

    // 3. Score must roughly match sum of logged events (25% tolerance — lenient)
    const loggedTotal = this.scoreLog.reduce((s,e)=>s+e.pts,0);
    if(loggedTotal > 0){
      const drift = Math.abs(score - loggedTotal) / Math.max(score, 1);
      if(drift > 0.25){
        this.violations += 6;
        return {ok:false, reason:'score_mismatch'};
      }
    }

    // 4. Absolute max score ceiling per stage (very generous)
    const maxPerStage = 120000;
    if(score > maxPerStage * stagesCleared){
      return {ok:false, reason:'score_ceiling'};
    }

    return {ok:true, hash: this.lastHash};
  },
};

// Wrap addScore to feed anti-hack
function addScore(pts){
  const rounded = Math.floor(pts);
  G.score += rounded;
  AH.recordScore(rounded, G.stageIdx);
}

// ── JSONBin helpers ─────────────────────────────────────────────────
async function fetchGlobalLB(){
  if(!LB_PROXY_URL){
    // Local-only mode — no proxy configured
    try{ return JSON.parse(localStorage.getItem(LB_CACHE_KEY)||'{}').scores||[]; }
    catch(_){ return []; }
  }
  try{
    const r = await fetch(LB_PROXY_URL+'/scores');
    if(!r.ok) throw new Error();
    const data = await r.json();
    const scores = (data.scores||[]).slice(0,10);
    localStorage.setItem(LB_CACHE_KEY, JSON.stringify({scores, ts:Date.now()}));
    return scores;
  } catch(_){
    try{ return JSON.parse(localStorage.getItem(LB_CACHE_KEY)||'{}').scores||[]; }
    catch(_){ return []; }
  }
}

async function submitGlobalScore(name, score, stagesCleared, hash){
  const cleanName = name.substring(0,18).replace(/[<>]/g,'');
  if(!LB_PROXY_URL){
    // Local-only mode: keep a local top-10 so the Hall still works
    _saveLocalFallback(cleanName, score);
    try{
      const c=JSON.parse(localStorage.getItem(LB_CACHE_KEY)||'{"scores":[]}');
      return (c.scores||[]).some(e=>e.score===score&&e.name===cleanName);
    }catch(_){ return false; }
  }
  try{
    const r = await fetch(LB_PROXY_URL+'/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({name:cleanName, score, stages:stagesCleared, hash:(hash>>>0).toString(16)}),
    });
    if(!r.ok) throw new Error();
    const data = await r.json();
    if(data.scores) localStorage.setItem(LB_CACHE_KEY, JSON.stringify({scores:data.scores,ts:Date.now()}));
    return !!data.entered;
  } catch(_){
    _saveLocalFallback(cleanName, score);
    return false;
  }
}

function _saveLocalFallback(name, score){
  try{
    const c = JSON.parse(localStorage.getItem(LB_CACHE_KEY)||'{"scores":[]}');
    c.scores.push({name,score,ts:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'})});
    c.scores.sort((a,b)=>b.score-a.score);
    c.scores = c.scores.slice(0,10);
    localStorage.setItem(LB_CACHE_KEY,JSON.stringify(c));
  } catch(_){}
}

function getCachedLB(){
  try{ return JSON.parse(localStorage.getItem(LB_CACHE_KEY)||'{}').scores||[]; }
  catch(_){ return []; }
}

// ── saveScore — legacy fallback (per-stage saving now handles everything) ──
function saveScore(score){
  // Score is saved after each stage in showStageWin().
  // This is kept as a fallback in case showWin() is called
  // without going through showStageWin (shouldn't happen).
  _savePlayerBest(score, G.stageIdx+1);
  G._pendingScore  = score;
  G._pendingStages = G.stageIdx+1;
}

function _doSaveScore(name, score){
  if(G._scoreBlocked) return;
  _playerName = name;
  localStorage.setItem('rbf_player_name', name);
  _savePlayerBest(score, G._pendingStages||1);
  submitGlobalScore(name, score, G._pendingStages||1, G._scoreHash||0)
    .then(madeIt=>{ if(madeIt) _showNewRecordFlash(); });
}

function _showNewRecordFlash(){
  const d=document.createElement('div');
  d.className='new-record-flash';
  d.innerHTML='🌍 NEW WORLD RECORD ENTRY!';
  document.body.appendChild(d);
  setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d);},3200);
}

// ════════════════════════════════════════════════════════════════════
//  FIGHTER PROFILE SCREEN
//  Shown when player hits STORY MODE — cool visual, name input,
//  personal best displayed, then launches game
// ════════════════════════════════════════════════════════════════════
function showFighterProfile(){
  G.state='profile';
  const hasBest = _playerBest > 0;
  const hasName = !!_playerName;

  OVL.innerHTML=`
  <div class="profile-screen" id="profile-screen">
    <canvas class="profile-canvas" id="prof-canvas"></canvas>
    <!-- Animated rainbow arc at top -->
    <div class="profile-rainbow-arc"></div>

    <div class="profile-card">
      <!-- Left: Paddy portrait area -->
      <div class="profile-portrait-col">
        <canvas class="profile-fighter-canvas" id="prof-fighter" width="220" height="320"></canvas>
        <div class="profile-fighter-label">PADDY O'FISTS</div>
        <div class="profile-fighter-title">The Mightiest Leprechaun</div>
      </div>

      <!-- Right: name + stats -->
      <div class="profile-info-col">
        <div class="profile-heading">
          <span class="profile-shamrock">🍀</span>
          <span class="profile-heading-text">FIGHTER PROFILE</span>
          <span class="profile-shamrock">🍀</span>
        </div>

        <div class="profile-name-section">
          <label class="profile-label">YOUR FIGHTER NAME</label>
          <div class="profile-input-wrap">
            <input id="prof-name-input" class="profile-name-input"
              type="text" maxlength="18"
              placeholder="Enter your name…"
              value="${_playerName}"
              autocomplete="off" spellcheck="false"/>
            <div class="profile-input-glow"></div>
          </div>
          <div class="profile-name-hint">Name saved · shown on global leaderboard</div>
        </div>

        ${hasBest ? `
        <div class="profile-stats-grid">
          <div class="profile-stat">
            <div class="profile-stat-icon">🏆</div>
            <div class="profile-stat-label">PERSONAL BEST</div>
            <div class="profile-stat-val gold">${_playerBest.toLocaleString()}</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-icon">⚔️</div>
            <div class="profile-stat-label">STAGES REACHED</div>
            <div class="profile-stat-val">${_playerBestStages} / 12</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat-icon">🌍</div>
            <div class="profile-stat-label">GLOBAL RANK</div>
            <div class="profile-stat-val" id="prof-rank">…</div>
          </div>
        </div>
        ` : `
        <div class="profile-first-time">
          <div class="profile-ft-icon">🍀</div>
          <div class="profile-ft-text">First run!<br>Beat all 12 bosses to claim the gold.</div>
        </div>
        `}

        <div class="profile-btn-row">
          <button class="btn gold-btn profile-play-btn" onclick="profileStartGame()">
            ⚔️ ENTER THE FIGHT
          </button>
          <button class="btn profile-lb-btn" onclick="profileViewLB()">
            🏆 HALL OF FAME
          </button>
        </div>

        <div class="profile-stage-count">
          <span class="profile-stage-dot"></span>
          12 STAGES · 12 BOSSES · 1 POT OF GOLD
          <span class="profile-stage-dot"></span>
        </div>
      </div>
    </div>
  </div>`;
  OVL.style.display='flex';

  // Wire up input — save name on change
  const inp = document.getElementById('prof-name-input');
  if(inp){
    inp.focus();
    inp.addEventListener('input',()=>{
      _playerName = inp.value.trim();
      if(_playerName) localStorage.setItem('rbf_player_name',_playerName);
    });
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter') profileStartGame(); });
  }

  // Draw Paddy on the mini canvas
  _drawProfileFighter();

  // Start background particles
  _startProfileParticles();

  // Fetch global rank if they have a best score
  if(hasBest && _playerName){
    fetchGlobalLB().then(scores=>{
      const rank = scores.findIndex(r=>r.name===_playerName);
      const el = document.getElementById('prof-rank');
      if(el) el.textContent = rank>=0 ? `#${rank+1}` : 'Unranked';
    });
  }
}

function _drawProfileFighter(){
  const cv = document.getElementById('prof-fighter'); if(!cv) return;
  const cx = cv.getContext('2d');
  const W2=cv.width, H2=cv.height;
  let t=0;
  function frame(){
    if(G.state!=='profile') return;
    t += 0.016;
    cx.clearRect(0,0,W2,H2);
    // Shadow
    cx.fillStyle='rgba(0,0,0,.35)';
    cx.beginPath();cx.ellipse(W2/2,H2-12,38,10,0,0,Math.PI*2);cx.fill();
    // Draw Paddy centred at bottom
    cx.save();cx.translate(W2/2,H2-8);
    // Fake a fighter object for drawPaddy
    const fakeF={
      bodyScale:1.45,
      state:'idle',
      onGround:true,
      animT:t,
      currentMove:null,
      facing:1,
      roster:ROSTER.paddy,
    };
    drawPaddy(fakeF,t);
    cx.restore();
    // Golden glow under feet
    const grd=cx.createRadialGradient(W2/2,H2-8,0,W2/2,H2-8,55);
    grd.addColorStop(0,'rgba(255,215,0,.18)');grd.addColorStop(1,'transparent');
    cx.fillStyle=grd;cx.beginPath();cx.arc(W2/2,H2-8,55,0,Math.PI*2);cx.fill();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function _startProfileParticles(){
  const cv=document.getElementById('prof-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const pts=[];
  // Shamrocks + gold coins rising from bottom
  const cols=['#00ff88','#ffd700','#44ffaa','#ffee44','#ffffff'];
  for(let i=0;i<70;i++){
    pts.push({
      x:Math.random()*cv.width,
      y:cv.height*(0.3+Math.random()*0.7),
      vx:(Math.random()-.5)*22,
      vy:-(12+Math.random()*38),
      r:2+Math.random()*5,
      col:cols[Math.floor(Math.random()*cols.length)],
      life:2.5+Math.random()*2.5,
      maxLife:5,
      type:Math.random()<0.35?'shamrock':'star',
      rot:Math.random()*Math.PI*2,
      rotV:(Math.random()-.5)*1.5,
      tw:Math.random()*Math.PI*2,
    });
  }
  let last=performance.now();
  function frame(now){
    if(G.state!=='profile') return;
    const dt=Math.min((now-last)/1000,.05); last=now;
    cx.clearRect(0,0,cv.width,cv.height);
    for(const p of pts){
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.rotV*dt; p.tw+=dt*1.8; p.life-=dt;
      if(p.life<=0){ p.x=Math.random()*cv.width; p.y=cv.height+10; p.life=p.maxLife; continue; }
      const a=Math.max(0,p.life/p.maxLife)*(0.35+Math.sin(p.tw)*.2);
      cx.globalAlpha=a; cx.fillStyle=p.col;
      cx.save(); cx.translate(p.x,p.y); cx.rotate(p.rot);
      if(p.type==='shamrock'){
        for(let j=0;j<3;j++){const ang=j/3*Math.PI*2-Math.PI/2;cx.beginPath();cx.arc(Math.cos(ang)*p.r*.7,Math.sin(ang)*p.r*.7,p.r*.7,0,Math.PI*2);cx.fill();}
        cx.fillRect(-p.r*.1,0,p.r*.2,p.r);
      } else {
        // Star
        cx.beginPath();
        for(let s=0;s<5;s++){const sa=s/5*Math.PI*2-Math.PI/2,ia=(s+.5)/5*Math.PI*2-Math.PI/2;cx.lineTo(Math.cos(sa)*p.r,Math.sin(sa)*p.r);cx.lineTo(Math.cos(ia)*p.r*.45,Math.sin(ia)*p.r*.45);}
        cx.closePath();cx.fill();
      }
      cx.restore();
    }
    cx.globalAlpha=1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.profileStartGame = function(){
  const inp=document.getElementById('prof-name-input');
  if(inp && inp.value.trim()){
    _playerName=inp.value.trim();
    localStorage.setItem('rbf_player_name',_playerName);
  }
  if(!_playerName) _playerName='Anonymous Fighter';
  // Start anti-hack tracker
  AH.startRun();
  G.state='vsScreen';
  showVsScreen();
};

window.profileViewLB = function(){
  const inp=document.getElementById('prof-name-input');
  if(inp && inp.value.trim()){
    _playerName=inp.value.trim();
    localStorage.setItem('rbf_player_name',_playerName);
  }
  showLeaderboard();
};

// ── showNameEntry — shown only on game win if name not set ─────────
function showNameEntry(score){
  // With the profile screen, name is always set before playing.
  // This is a lightweight fallback just in case.
  _doSaveScore(_playerName||'Anonymous Fighter', score);
  showWin();
}

window.submitName = function(){
  const inp=document.getElementById('ne-input');
  const name=(inp?inp.value.trim():'')||'Anonymous Fighter';
  _doSaveScore(name,G._pendingScore||G.score);
  showWin();
};
window.skipName = function(){
  _doSaveScore(_playerName||'Anonymous Fighter',G._pendingScore||G.score);
  showWin();
};

// ── showLeaderboard ────────────────────────────────────────────────
function showLeaderboard(){
  G.state='leaderboard';
  _renderLeaderboard(getCachedLB(),true);
  fetchGlobalLB().then(scores=>_renderLeaderboard(scores,false));
}

function _renderLeaderboard(scores,isLoading){
  const medals=['🥇','🥈','🥉'];
  const rows=scores.length
    ? scores.map((r,i)=>{
        const isTop3=i<3;
        const medal=medals[i]||`<span class="lb-rank-num">#${i+1}</span>`;
        const bar=Math.max(4,Math.round((r.score/(scores[0]?.score||1))*100));
        return `<tr class="lb-row ${isTop3?'lb-top3':''} ${i===0?'lb-gold':i===1?'lb-silver':i===2?'lb-bronze':''}" style="--bar:${bar}%;--delay:${i*0.06}s">
          <td class="lb-rank-cell">${medal}</td>
          <td class="lb-name-cell"><span class="lb-name">${r.name||'???'}</span>${r.ts?`<span class="lb-date">${r.ts}</span>`:''}</td>
          <td class="lb-stages-cell">${r.stages?`${r.stages}/12 ⚔️`:''}</td>
          <td class="lb-score-cell"><div class="lb-score-bar-wrap"><div class="lb-score-bar"></div><span class="lb-score-num">${(r.score||0).toLocaleString()}</span></div></td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="4" class="lb-empty">${isLoading?'⏳ Loading global scores…':'No scores yet — be the first!'}</td></tr>`;

  const myRank=scores.findIndex(r=>r.name===_playerName);
  OVL.innerHTML=`
  <div class="hof-screen">
    <canvas class="hof-canvas" id="hof-canvas"></canvas>
    <div class="victory-rays" style="opacity:.4"></div>
    <div class="hof-content">
      <div class="hof-header">
        <div class="hof-crown">👑</div>
        <div class="hof-title">HALL OF FAME</div>
        <div class="hof-subtitle">🌍 Top 10 Fighters Worldwide</div>
      </div>
      <div class="hof-table-wrap">
        <table class="hof-table">
          <thead><tr><th class="hof-th">#</th><th class="hof-th">FIGHTER</th><th class="hof-th">STAGES</th><th class="hof-th">SCORE</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      ${myRank>=0?`<div class="hof-my-rank">Your rank: <span>#${myRank+1}</span> as <b>${_playerName}</b></div>`:''}
      <div class="hof-footer">
        <div class="hof-live-dot ${isLoading?'hof-loading':''}"></div>
        <span class="hof-live-text">${isLoading?'Loading…':'Live · Updates on every new record'}</span>
        <button class="btn hof-refresh-btn" onclick="showLeaderboard()">↺ Refresh</button>
      </div>
      <div class="hof-btn-row">
        <button class="btn" onclick="showTitle()">← BACK</button>
        <button class="btn gold-btn" onclick="startGame()">▶ PLAY</button>
      </div>
    </div>
  </div>`;
  OVL.style.display='flex';
  _startHofParticles();
}

function _startHofParticles(){
  const cv=document.getElementById('hof-canvas'); if(!cv) return;
  cv.width=window.innerWidth; cv.height=window.innerHeight;
  const cx=cv.getContext('2d');
  const pts=[];
  const cols=['#ffd700','#00ff88','#ffffff','#ffaa44'];
  for(let i=0;i<55;i++) pts.push({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*18,vy:-(6+Math.random()*20),r:1+Math.random()*2.5,col:cols[i%cols.length],life:3+Math.random()*3,maxLife:6,tw:Math.random()*Math.PI*2});
  let last=performance.now();
  function frame(now){
    if(G.state!=='leaderboard') return;
    const dt=Math.min((now-last)/1000,.05); last=now;
    cx.clearRect(0,0,cv.width,cv.height);
    for(const p of pts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.tw+=dt*2;p.life-=dt;if(p.life<=0){p.x=Math.random()*cv.width;p.y=cv.height+10;p.life=p.maxLife;}const a=Math.max(0,p.life/p.maxLife)*(0.4+Math.sin(p.tw)*.28);cx.globalAlpha=a;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fill();}
    cx.globalAlpha=1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ════════════════════════════════════════════════════════════════════
//  TOUCH CONTROLS
// ════════════════════════════════════════════════════════════════════
function addTouchControls(){
  if(!('ontouchstart' in window)) return;
  const pad=document.createElement('div');pad.id='touch-pad';document.body.appendChild(pad);
  const btns=[
    {label:'←',key:'ArrowLeft',left:8,bottom:130},{label:'→',key:'ArrowRight',left:90,bottom:130},
    {label:'↑',key:'ArrowUp',left:50,bottom:194},{label:'↓',key:'ArrowDown',left:50,bottom:66},
    {label:'LP',key:'KeyZ',right:280,bottom:185},{label:'MP',key:'KeyX',right:210,bottom:185},
    {label:'HP',key:'KeyC',right:140,bottom:185},{label:'LK',key:'KeyA',right:280,bottom:112},
    {label:'MK',key:'KeyS',right:210,bottom:112},{label:'HK',key:'KeyD',right:140,bottom:112},
    {label:'SP',key:'KeyQ',right:70,bottom:185},{label:'SP2',key:'KeyW',right:70,bottom:112},
    {label:'BLK',key:'KeyR',right:8,bottom:185},{label:'SUP',key:'KeyE',right:8,bottom:112},
    {label:'GRB',key:'KeyF',right:140,bottom:185},
  ];
  btns.forEach(b=>{
    const el=document.createElement('div');el.className='tpad-btn';el.textContent=b.label;
    el.style.bottom=b.bottom+'px';
    if(b.left!==undefined)el.style.left=b.left+'px';else el.style.right=b.right+'px';
    el.addEventListener('touchstart',e=>{e.preventDefault();KEYS[b.key]=true;PRESSED[b.key]=true;},{passive:false});
    el.addEventListener('touchend',e=>{e.preventDefault();KEYS[b.key]=false;},{passive:false});
    pad.appendChild(el);
  });
}

// ════════════════════════════════════════════════════════════════════
//  BOOT
// ════════════════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded',()=>{
  resize();
  applyCB();
  addTouchControls();
  document.getElementById('mute-btn').addEventListener('click',toggleMute);
  showTitle();
  requestAnimationFrame(update);
  const unlock=()=>{
    if(AC&&AC.state==='suspended') AC.resume();
    if(musicOn){curTrack=null;playTrack('title');}
    document.removeEventListener('keydown',unlock);
    document.removeEventListener('click',unlock);
    document.removeEventListener('touchstart',unlock);
  };
  document.addEventListener('keydown',unlock);
  document.addEventListener('click',unlock);
  document.addEventListener('touchstart',unlock);
});

window._cycleQ=()=>{SET.quality=(SET.quality+1)%QUALITIES.length;saveSettings();resize();_bgStageId=null;if(G.paused)pauseGame();};
window.startGame=startGame;window.startFight=startFight;window.showTitle=showTitle;
window.startSurvival=startSurvival;
window.showLeaderboard=showLeaderboard;window.showVsScreen=showVsScreen;
window.nextStage=nextStage;window.retryStage=retryStage;
window.resumeGame=resumeGame;window.showWin=showWin;
window.showCustomize=showCustomize;