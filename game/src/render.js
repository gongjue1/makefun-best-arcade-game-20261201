// Mothlight — drawing. One job: turn a world state into a picture. It never
// changes the world; the screens (title, play, over) are drawn over it.
import { BAT, COLORS, FIELD, LAMP, MOTH, ORB } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawLamp(ctx, lamp, time) {
  if (lamp.lit) {
    glow(ctx, lamp.x, lamp.y, 90, COLORS.lampGlow);
    ctx.fillStyle = COLORS.lampLit;
    circle(ctx, lamp.x, lamp.y, LAMP.radius);
    ctx.fillStyle = COLORS.orbCore;
    circle(ctx, lamp.x, lamp.y, LAMP.radius * 0.45);
    // The lamp post.
    ctx.fillStyle = '#2c2417';
    ctx.fillRect(lamp.x - 2, lamp.y + LAMP.radius, 4, 26);
  } else {
    ctx.fillStyle = COLORS.lampUnlit;
    circle(ctx, lamp.x, lamp.y, LAMP.radius);
    ctx.fillStyle = '#20262e';
    circle(ctx, lamp.x, lamp.y, LAMP.radius * 0.55);
    ctx.fillStyle = '#2c2417';
    ctx.fillRect(lamp.x - 2, lamp.y + LAMP.radius, 4, 26);
  }
}

function drawOrb(ctx, orb, time) {
  const pulse = 1 + 0.15 * Math.sin(time * 3 + orb.x * 0.05 + orb.y * 0.03);
  glow(ctx, orb.x, orb.y, 34 * pulse, 'rgba(255, 215, 106, 0.20)');
  ctx.fillStyle = COLORS.orb;
  circle(ctx, orb.x, orb.y, ORB.radius * pulse);
  ctx.fillStyle = COLORS.orbCore;
  circle(ctx, orb.x, orb.y, ORB.radius * 0.45 * pulse);
}

function drawBat(ctx, bat, time) {
  const flap = Math.sin(time * 10 + bat.x * 0.02) * 0.5;
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.rotate(bat.angle);
  // A faint rim so the silhouette reads against the dark garden.
  glow(ctx, 0, 0, 34, 'rgba(107, 74, 138, 0.20)');
  ctx.fillStyle = COLORS.bat;
  ctx.strokeStyle = COLORS.batRim;
  ctx.lineWidth = 1.4;
  // Wings, flapping.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-16, -14 - flap * 10);
  ctx.lineTo(-4, -4);
  ctx.lineTo(-16, 14 + flap * 10);
  ctx.lineTo(-4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Red eyes at the front.
  ctx.fillStyle = COLORS.batEye;
  circle(ctx, 8, -3, 1.8);
  circle(ctx, 8, 3, 1.8);
  ctx.restore();
}

function drawMoth(ctx, moth, time) {
  // Fading light trail.
  const trail = moth.trail;
  for (let i = 0; i < trail.length; i += 1) {
    const p = trail[i];
    const f = (i + 1) / trail.length;
    ctx.fillStyle = `rgba(242, 234, 216, ${(f * 0.16).toFixed(3)})`;
    circle(ctx, p.x, p.y, MOTH.radius * 0.7 * f);
  }
  // Heading from the last trail segment; a still moth keeps facing up.
  let heading = -Math.PI / 2;
  if (trail.length >= 2) {
    const a = trail[trail.length - 2];
    const b = trail[trail.length - 1];
    if (Math.hypot(b.x - a.x, b.y - a.y) > 0.5) heading = Math.atan2(b.y - a.y, b.x - a.x);
  }
  const blink = moth.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(moth.x, moth.y);
  ctx.rotate(heading + Math.PI / 2);
  if (!blink) {
    glow(ctx, 0, 0, 46, COLORS.mothGlow);
    const flap = Math.sin(time * 22) * 0.45;
    // Wings.
    ctx.fillStyle = COLORS.mothWing;
    ctx.beginPath();
    ctx.ellipse(-9, -2, 11, 6 + flap * 6, -0.5 - flap * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(9, -2, 11, 6 + flap * 6, 0.5 + flap * 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.fillStyle = COLORS.moth;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Antennae.
    ctx.strokeStyle = COLORS.moth;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, -9);
    ctx.lineTo(-6, -16);
    ctx.moveTo(2, -9);
    ctx.lineTo(6, -16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, s) {
  const mult = 1 + Math.floor(s.combo / 4) + s.lampBonus;
  const shown = Math.min(mult, 5);
  ctx.textBaseline = 'top';
  // Score, top left.
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${s.score}`, 20, 14);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText(`BEST ${s.best}`, 20, 50);
  if (s.combo > 1) {
    ctx.fillStyle = COLORS.orb;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`COMBO ${s.combo}  ×${shown}`, 20, 76);
  }
  // Wave, top centre.
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`WAVE ${s.wave}`, FIELD.width / 2, 16);
  const lit = s.lamps.filter((l) => l.lit).length;
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`LAMPS ${lit}/${s.lamps.length}`, FIELD.width / 2, 48);
  // Lives, top right.
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < s.lives ? '♥' : '♡';
  ctx.fillText(hearts, FIELD.width - 20, 16);
  ctx.textAlign = 'left';
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(4, 6, 4, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawTitle(ctx, s) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.title;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('MOTHLIGHT', FIELD.width / 2, 150);
  ctx.fillStyle = COLORS.hud;
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText('Eat the light. Wake the dark.', FIELD.width / 2, 250);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('WASD / arrows or mouse — fly', FIELD.width / 2, 330);
  ctx.fillText('Eat glow-orbs to build a combo. Light all 5 lamps to clear the wave —', FIELD.width / 2, 364);
  ctx.fillText('each lamp wakes a bat. A bat\u2019s touch costs one of your 3 lives.', FIELD.width / 2, 392);
  ctx.fillStyle = COLORS.orb;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to start', FIELD.width / 2, 470);
  ctx.textAlign = 'left';
}

function drawOver(ctx, s) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('GAME OVER', FIELD.width / 2, 170);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE ${s.score}`, FIELD.width / 2, 280);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`BEST ${s.best}   ·   WAVE ${s.wave}`, FIELD.width / 2, 330);
  ctx.fillStyle = COLORS.orb;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press Enter to play again', FIELD.width / 2, 410);
  ctx.textAlign = 'left';
}

// Draw one frame. The canvas is scaled to fit the field, letterboxed.
export function draw(ctx, canvas, world, screen) {
  const s = world.state;
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const ox = (canvas.width - FIELD.width * scale) / 2;
  const oy = (canvas.height - FIELD.height * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);

  // Garden floor: a soft radial glow in the middle, faint grass dots.
  const g = ctx.createRadialGradient(
    FIELD.width / 2, FIELD.height / 2, 60,
    FIELD.width / 2, FIELD.height / 2, 620,
  );
  g.addColorStop(0, '#101a10');
  g.addColorStop(1, COLORS.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  for (const lamp of s.lamps) drawLamp(ctx, lamp, s.time);
  for (const orb of s.orbs) {
    if (orb.respawn <= 0) drawOrb(ctx, orb, s.time);
  }
  for (const bat of s.bats) drawBat(ctx, bat, s.time);
  drawMoth(ctx, s.moth, s.time);
  drawHud(ctx, s);
  if (screen === SCREEN_TITLE) drawTitle(ctx, s);
  if (screen === SCREEN_OVER) drawOver(ctx, s);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
