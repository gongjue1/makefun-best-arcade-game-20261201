// Mothlight — tuning constants. One clear job: every number the game plays by.
// The garden is a fixed logical field; the canvas scales it to the window.
export const FIELD = { width: 1040, height: 720 };
export const STEP = 1 / 60;

export const MOTH = {
  radius: 11,
  speed: 285,          // px per second
  trail: 14,           // fading trail dots kept
  invulnerableSeconds: 2,
};

export const ORB = {
  radius: 7,
  count: 14,           // orbs alive at once
  points: 10,
  comboWindow: 2.5,    // seconds to chain orbs into a combo
  comboEvery: 4,       // orbs per multiplier step
  maxMultiplier: 5,
  respawnSeconds: 0.8,
};

export const LAMP = {
  radius: 16,
  perWave: 5,
  points: 50,
  wakeBat: true,       // lighting a lamp wakes one bat
};

export const BAT = {
  radius: 13,
  baseSpeed: 120,
  speedPerWave: 14,
  baseCount: 1,        // bats at the start of a wave, before lamps wake more
  turn: 2.4,           // radians per second of steering
  catchDistance: 26,   // moth touch distance (moth radius + bat radius + slack)
};

export const WAVE = {
  clearBonus: 100,
  maxWave: 9,
};

export const LIVES = 3;

// Palette: a near-black garden, warm light against it. The moth is pale,
// the bats are dark silhouettes with red eyes, so the nearest threat is
// always obvious at a glance.
export const COLORS = {
  background: '#070a07',
  ground: '#0b120c',
  orb: '#ffd76a',
  orbCore: '#fff3c4',
  lampLit: '#ffbf3d',
  lampUnlit: '#3a4550',
  lampGlow: 'rgba(255, 191, 61, 0.16)',
  moth: '#f2ead8',
  mothWing: '#e8ddc0',
  mothGlow: 'rgba(242, 234, 216, 0.20)',
  bat: '#2e2138',
  batRim: '#6b4a8a',
  batEye: '#ff4d4d',
  hud: '#f5efdd',
  hudDim: '#9aa58f',
  title: '#ffe9a8',
};
