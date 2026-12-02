// Mothlight — screenshot scenes behind ?shot=cover|play|swarm|over. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot, so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { EVENT_OVER, EVENT_WAVE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { STEP } from './config.js';

const COVER_SECONDS = 5;
const PLAY_SECONDS = 26;
const SWARM_SECONDS = 30;
const OVER_LIMIT_SECONDS = 600;
const SAMPLE = STEP;

/** Nearest live orb to the moth, or null when none is on the field. */
function nearestOrb(s) {
  let best = null;
  let bestD = Infinity;
  for (const orb of s.orbs) {
    if (orb.respawn > 0) continue;
    const d = Math.hypot(orb.x - s.moth.x, orb.y - s.moth.y);
    if (d < bestD) {
      bestD = d;
      best = orb;
    }
  }
  return best;
}

/** Nearest bat to the moth, or null when the garden is bat-free. */
function nearestBat(s) {
  let best = null;
  let bestD = Infinity;
  for (const bat of s.bats) {
    const d = Math.hypot(bat.x - s.moth.x, bat.y - s.moth.y);
    if (d < bestD) {
      bestD = d;
      best = bat;
    }
  }
  return best;
}

/**
 * The careful pilot: chase the nearest orb or unlit lamp (lamps count
 * closer, they pay more and clear the wave), but lean away from any bat
 * close enough to matter. Returns a unit direction for one step.
 */
function carefulPilot(s) {
  const moth = s.moth;
  let dx = 0;
  let dy = 0;
  const orb = nearestOrb(s);
  let tx = null;
  let ty = null;
  let td = Infinity;
  if (orb) {
    td = Math.hypot(orb.x - moth.x, orb.y - moth.y);
    tx = orb.x;
    ty = orb.y;
  }
  for (const lamp of s.lamps) {
    if (lamp.lit) continue;
    // A lamp counts closer than it is: lighting one pays and advances the wave.
    const d = Math.hypot(lamp.x - moth.x, lamp.y - moth.y) * 0.7;
    if (d < td) {
      td = d;
      tx = lamp.x;
      ty = lamp.y;
    }
  }
  if (tx !== null) {
    const d = Math.max(1, Math.hypot(tx - moth.x, ty - moth.y));
    dx += (tx - moth.x) / d;
    dy += (ty - moth.y) / d;
  }
  for (const bat of s.bats) {
    const d = Math.hypot(bat.x - moth.x, bat.y - moth.y);
    if (d < 150) {
      const w = (150 - d) / 150;
      dx += ((moth.x - bat.x) / Math.max(1, d)) * w * 2.2;
      dy += ((moth.y - bat.y) / Math.max(1, d)) * w * 2.2;
    }
  }
  const len = Math.hypot(dx, dy);
  if (len < 0.001) return { x: 0, y: 0 };
  return { x: dx / len, y: dy / len };
}

/**
 * The reckless pilot: fly straight at the nearest bat. Used for the game
 * over scene, where the moth is meant to be caught, as a hurried player is.
 */
function recklessPilot(s) {
  const moth = s.moth;
  const bat = nearestBat(s);
  if (!bat) {
    const orb = nearestOrb(s);
    if (!orb) return { x: 0, y: 0 };
    const d = Math.max(1, Math.hypot(orb.x - moth.x, orb.y - moth.y));
    return { x: (orb.x - moth.x) / d, y: (orb.y - moth.y) / d };
  }
  const d = Math.max(1, Math.hypot(bat.x - moth.x, bat.y - moth.y));
  return { x: (bat.x - moth.x) / d, y: (bat.y - moth.y) / d };
}

function playFor(world, seconds, pilot) {
  let events = 0;
  const steps = Math.floor(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    events = world.step(SAMPLE, pilot(world.state));
    if (events & EVENT_OVER) break;
  }
  return events;
}

/**
 * Set the world to the named scene (cover, play, swarm or over; any other
 * name is cover) and return the screen to draw over it and the best score
 * to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'over') {
    // Play well first, so the final score is a real one, then get careless.
    playFor(world, 20, carefulPilot);
    playFor(world, OVER_LIMIT_SECONDS, recklessPilot);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  if (name === 'swarm') {
    world.startWave(3);
    playFor(world, SWARM_SECONDS, carefulPilot);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play') {
    playFor(world, PLAY_SECONDS, carefulPilot);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  playFor(world, COVER_SECONDS, carefulPilot);
  return { screen: SCREEN_TITLE, best: 0 };
}
