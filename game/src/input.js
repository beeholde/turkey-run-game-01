// Keyboard and mouse state for the run. The turkey reads held keys each step;
// one-shot presses (dash, pause, restart) are queued so a tap is never lost
// between frames, and a mouse click carries its canvas position for decoys.

export function makeInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const input = {
    held,
    mouse: { x: 0, y: 0, down: false, clicked: false, clickX: 0, clickY: 0 },
    axisX() {
      let x = 0;
      if (held.has('arrowleft') || held.has('a')) x -= 1;
      if (held.has('arrowright') || held.has('d')) x += 1;
      return x;
    },
    axisY() {
      let y = 0;
      if (held.has('arrowup') || held.has('w')) y -= 1;
      if (held.has('arrowdown') || held.has('s')) y += 1;
      return y;
    },
    sprinting() {
      return held.has('shift');
    },
    takePress(key) {
      if (!pressed.has(key)) return false;
      pressed.delete(key);
      return true;
    },
    takeClick() {
      if (!input.mouse.clicked) return null;
      input.mouse.clicked = false;
      return { x: input.mouse.clickX, y: input.mouse.clickY };
    },
    clearPresses() {
      pressed.clear();
      input.mouse.clicked = false;
    },
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (!held.has(key)) pressed.add(key === ' ' ? 'space' : key);
    held.add(key === ' ' ? 'space' : key);
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    held.delete(key === ' ' ? 'space' : key);
  });

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(event);
    input.mouse.x = point.x;
    input.mouse.y = point.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toCanvas(event);
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.mouse.clickX = point.x;
    input.mouse.clickY = point.y;
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
  return input;
}
