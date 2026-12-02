// Mothlight — the world: moth, bats, orbs, lamps, waves and scoring. One job:
// the rules. It knows nothing about drawing or input devices; it steps in
// fixed slices and reports what happened, so the same seed always plays out
// the same way.
import { BAT, COLORS, FIELD, LAMP, LIVES, MOTH, ORB, STEP, WAVE } from './config.js';
import { makeRandom, range } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_OVER = 1;
export const EVENT_WAVE = 2;

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function makeWorld(seed) {
  const rng = makeRandom(seed);
  const world = {
    seed,
    time: 0,
    score: 0,
    best: 0,
    combo: 0,
    comboTimer: 0,
    lampBonus: 0, // +1 per lamp lit this wave; survives a dropped combo
    wave: 1,
    lives: LIVES,
    moth: { x: FIELD.width / 2, y: FIELD.height / 2, trail: [], invulnerable: 0 },
    orbs: [],
    lamps: [],
    bats: [],
  };

  function freeSpot(margin) {
    return {
      x: range(rng, margin, FIELD.width - margin),
      y: range(rng, margin, FIELD.height - margin),
    };
  }

  function placeLamps() {
    // Five lamps spread over the garden, jittered, never on the moth.
    const spots = [
      [0.2, 0.22], [0.8, 0.22], [0.5, 0.5], [0.2, 0.78], [0.8, 0.78],
    ];
    world.lamps = spots.map(([fx, fy]) => ({
      x: clamp(FIELD.width * fx + range(rng, -40, 40), 40, FIELD.width - 40),
      y: clamp(FIELD.height * fy + range(rng, -30, 30), 40, FIELD.height - 40),
      lit: false,
    }));
  }

  function spawnOrb() {
    const p = freeSpot(30);
    return { x: p.x, y: p.y, respawn: 0 };
  }

  function spawnBat(x, y) {
    const speed = BAT.baseSpeed + BAT.speedPerWave * (world.wave - 1);
    return {
      x: clamp(x, 20, FIELD.width - 20),
      y: clamp(y, 20, FIELD.height - 20),
      angle: range(rng, 0, Math.PI * 2),
      speed: speed * range(rng, 0.9, 1.1),
    };
  }

  // The score multiplier: combo steps (+1 per 4 chained orbs) plus one per
  // lamp lit this wave, capped. A dropped combo falls back to the lamp bonus.
  function multiplier() {
    return Math.min(1 + Math.floor(world.combo / ORB.comboEvery) + world.lampBonus, ORB.maxMultiplier);
  }

  function startWave(n) {
    world.wave = n;
    world.lampBonus = 0;
    placeLamps();
    world.bats = [];
    for (let i = 0; i < BAT.baseCount + Math.min(n - 1, 4); i += 1) {
      const edge = Math.floor(rng() * 4);
      const p = edge === 0 ? { x: range(rng, 40, FIELD.width - 40), y: 30 }
        : edge === 1 ? { x: range(rng, 40, FIELD.width - 40), y: FIELD.height - 30 }
        : edge === 2 ? { x: 30, y: range(rng, 40, FIELD.height - 40) }
        : { x: FIELD.width - 30, y: range(rng, 40, FIELD.height - 40) };
      world.bats.push(spawnBat(p.x, p.y));
    }
  }

  function reset() {
    world.time = 0;
    world.score = 0;
    world.combo = 0;
    world.comboTimer = 0;
    world.lampBonus = 0;
    world.lives = LIVES;
    world.moth.x = FIELD.width / 2;
    world.moth.y = FIELD.height / 2;
    world.moth.trail = [];
    world.moth.invulnerable = 0;
    world.orbs = [];
    for (let i = 0; i < ORB.count; i += 1) world.orbs.push(spawnOrb());
    startWave(1);
  }

  function eatOrb(orb) {
    world.combo += 1;
    world.comboTimer = ORB.comboWindow;
    world.score += ORB.points * multiplier();
    orb.respawn = ORB.respawnSeconds;
    orb.x = -100;
    orb.y = -100;
  }

  function lightLamp(lamp) {
    lamp.lit = true;
    world.score += LAMP.points;
    world.lampBonus = Math.min(world.lampBonus + 1, ORB.maxMultiplier - 1);
    if (LAMP.wakeBat) {
      // The bat wakes at the lamp, but a little way off, away from the
      // moth — never on top of it, or lighting a lamp would be a free catch.
      const moth = world.moth;
      const d = Math.max(1, Math.hypot(lamp.x - moth.x, lamp.y - moth.y));
      const bx = lamp.x + ((lamp.x - moth.x) / d) * 130;
      const by = lamp.y + ((lamp.y - moth.y) / d) * 130;
      world.bats.push(spawnBat(bx, by));
    }
    if (world.lamps.every((l) => l.lit)) {
      world.score += WAVE.clearBonus;
      startWave(Math.min(world.wave + 1, WAVE.maxWave));
      return EVENT_WAVE;
    }
    return EVENT_NONE;
  }

  function step(dt, input) {
    const moth = world.moth;
    let events = EVENT_NONE;
    world.time += dt;

    // Move the moth. Keyboard gives a unit direction; the mouse gives a
    // target point to steer toward (and stops when it arrives).
    let dx = input.x;
    let dy = input.y;
    if (input.mouse) {
      const tx = input.x - moth.x;
      const ty = input.y - moth.y;
      const d = Math.hypot(tx, ty);
      if (d < 8) {
        dx = 0;
        dy = 0;
      } else {
        dx = tx / d;
        dy = ty / d;
      }
    }
    moth.x = clamp(moth.x + dx * MOTH.speed * dt, MOTH.radius, FIELD.width - MOTH.radius);
    moth.y = clamp(moth.y + dy * MOTH.speed * dt, MOTH.radius, FIELD.height - MOTH.radius);
    moth.trail.push({ x: moth.x, y: moth.y });
    if (moth.trail.length > MOTH.trail) moth.trail.shift();
    if (moth.invulnerable > 0) moth.invulnerable -= dt;

    // Combo decays when the moth stops eating; the lamp bonus stays.
    if (world.comboTimer > 0) {
      world.comboTimer -= dt;
      if (world.comboTimer <= 0) world.combo = 0;
    }

    // Orbs: eat, then respawn elsewhere after a beat.
    for (const orb of world.orbs) {
      if (orb.respawn > 0) {
        orb.respawn -= dt;
        if (orb.respawn <= 0) {
          const p = freeSpot(30);
          orb.x = p.x;
          orb.y = p.y;
        }
        continue;
      }
      if (dist(moth.x, moth.y, orb.x, orb.y) < MOTH.radius + ORB.radius) eatOrb(orb);
    }

    // Lamps: light one by touching it; lighting the last clears the wave.
    for (const lamp of world.lamps) {
      if (!lamp.lit && dist(moth.x, moth.y, lamp.x, lamp.y) < MOTH.radius + LAMP.radius) {
        events |= lightLamp(lamp);
      }
    }

    // Bats hunt: steer toward the moth with a limited turn, then advance.
    for (const bat of world.bats) {
      const want = Math.atan2(moth.y - bat.y, moth.x - bat.x);
      let diff = want - bat.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turn = clamp(diff, -BAT.turn * dt, BAT.turn * dt);
      bat.angle += turn;
      bat.x = clamp(bat.x + Math.cos(bat.angle) * bat.speed * dt, BAT.radius, FIELD.width - BAT.radius);
      bat.y = clamp(bat.y + Math.sin(bat.angle) * bat.speed * dt, BAT.radius, FIELD.height - BAT.radius);
      if (moth.invulnerable <= 0 && dist(moth.x, moth.y, bat.x, bat.y) < BAT.catchDistance) {
        world.lives -= 1;
        world.combo = 0;
        world.comboTimer = 0;
        moth.invulnerable = MOTH.invulnerableSeconds;
        // Shove the moth clear of the bat that caught it.
        const away = Math.atan2(moth.y - bat.y, moth.x - bat.x);
        moth.x = clamp(moth.x + Math.cos(away) * 48, MOTH.radius, FIELD.width - MOTH.radius);
        moth.y = clamp(moth.y + Math.sin(away) * 48, MOTH.radius, FIELD.height - MOTH.radius);
        if (world.lives <= 0) {
          if (world.score > world.best) world.best = world.score;
          return events | EVENT_OVER;
        }
      }
    }

    return events;
  }

  reset();
  return { state: world, reset, step, startWave };
}
