// Mothlight — keyboard and mouse. One job: turn what the player does into a
// movement direction and start/restart presses. The game reads only this.
export function makeInput(canvas) {
  const keys = new Set();
  let mouse = { x: 0, y: 0, down: false };
  let pressed = false; // Enter, Space or a click: start / restart

  function keyName(event) {
    const k = event.key;
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight' || k === ' ') {
      event.preventDefault();
    }
    return k.length === 1 ? k.toLowerCase() : k;
  }

  window.addEventListener('keydown', (event) => {
    const k = keyName(event);
    keys.add(k);
    if (k === 'Enter' || k === ' ') pressed = true;
  });
  window.addEventListener('keyup', (event) => keys.delete(keyName(event)));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    mouse.down = true;
    mouse.x = event.offsetX;
    mouse.y = event.offsetY;
    pressed = true;
  });
  canvas.addEventListener('pointermove', (event) => {
    mouse.x = event.offsetX;
    mouse.y = event.offsetY;
  });
  window.addEventListener('pointerup', () => {
    mouse.down = false;
  });

  // Direction the moth should move this step, in field coordinates.
  // Keyboard wins; while the mouse is held the moth steers toward it.
  // `toField` converts a canvas point to field coordinates (the canvas
  // letterboxes the fixed field, so the mapping is a scale + offset).
  function direction(toField) {
    let dx = 0;
    let dy = 0;
    if (keys.has('a') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('d') || keys.has('ArrowRight')) dx += 1;
    if (keys.has('w') || keys.has('ArrowUp')) dy -= 1;
    if (keys.has('s') || keys.has('ArrowDown')) dy += 1;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { x: dx / len, y: dy / len };
    }
    if (mouse.down && toField) {
      const p = toField(mouse.x, mouse.y);
      return { x: p.x, y: p.y, mouse: true };
    }
    return { x: 0, y: 0 };
  }

  function consumePressed() {
    const was = pressed;
    pressed = false;
    return was;
  }

  return { direction, consumePressed };
}
