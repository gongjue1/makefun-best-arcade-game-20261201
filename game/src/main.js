// Mothlight — entry point. One job: run the game. It wires the canvas, the
// input and the world together, steps the world in fixed slices, and draws.
// With ?shot=cover|play|swarm|over&seed=N it stages one deterministic scene
// instead, draws it once and sets window.__shotReady for the screenshot tool.
import { FIELD, STEP } from './config.js';
import { makeInput } from './input.js';
import { makeWorld, EVENT_OVER } from './world.js';
import { draw, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'mothlight-best';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // A browser that refuses storage still plays; the best just resets.
  }
}

function fitCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}

// Canvas (CSS) pixels to field coordinates, for the mouse.
function toField(cssX, cssY) {
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  const scale = Math.min(cw / FIELD.width, ch / FIELD.height);
  const ox = (cw - FIELD.width * scale) / 2;
  const oy = (ch - FIELD.height * scale) / 2;
  return { x: (cssX - ox) / scale, y: (cssY - oy) / scale };
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 7;
const world = makeWorld(seed);
world.state.best = readBest();
const input = makeInput(canvas);
fitCanvas();
window.addEventListener('resize', fitCanvas);

if (shot) {
  // Staged scene: play the real rules forward, draw once, signal ready.
  const staged = stageShot(shot, world);
  world.state.best = Math.max(world.state.best, staged.best);
  draw(ctx, canvas, world, staged.screen);
  window.__shotReady = true;
} else {
  // Normal play: title, then the game, then game over, then again.
  let screen = SCREEN_TITLE;
  let last = performance.now();
  let acc = 0;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    if (screen === SCREEN_TITLE) {
      if (input.consumePressed()) {
        world.reset();
        world.state.best = readBest();
        screen = SCREEN_PLAY;
      }
    } else if (screen === SCREEN_PLAY) {
      while (acc >= STEP) {
        const events = world.step(STEP, input.direction(toField));
        acc -= STEP;
        if (events & EVENT_OVER) {
          screen = SCREEN_OVER;
          if (world.state.score > world.state.best) {
            world.state.best = world.state.score;
            saveBest(world.state.best);
          }
          break;
        }
      }
    } else if (screen === SCREEN_OVER) {
      if (input.consumePressed()) {
        world.reset();
        world.state.best = readBest();
        screen = SCREEN_PLAY;
      }
    }
    draw(ctx, canvas, world, screen);
    window.__shotReady = true;
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
