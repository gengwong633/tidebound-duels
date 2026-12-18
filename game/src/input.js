// Mouse + keyboard input. Hit geometry comes from the render modules so what
// you see is exactly what you can click.
import { H, W } from './config.js';
import { handCardRect, laneRect } from './render-table.js';
import { END_TURN_RECT, HELP_RECT, MUTE_RECT } from './render-hud.js';
import { AGAIN_RECT, CALM_RECT, STORM_RECT, TITLE_RECT } from './render-screens.js';

export function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function buttonAt(state, x, y) {
  if (state.screen === 'title') {
    if (inside(x, y, CALM_RECT)) return 'calm';
    if (inside(x, y, STORM_RECT)) return 'storm';
    return null;
  }
  if (state.screen === 'win' || state.screen === 'loss') {
    if (inside(x, y, AGAIN_RECT)) return 'again';
    if (inside(x, y, TITLE_RECT)) return 'title';
    return null;
  }
  if (inside(x, y, MUTE_RECT)) return 'mute';
  if (inside(x, y, HELP_RECT)) return 'help';
  if (inside(x, y, END_TURN_RECT)) return 'end';
  return null;
}

export function handAt(state, x, y) {
  for (let i = state.player.hand.length - 1; i >= 0; i--) {
    const r = handCardRect(i, state.player.hand.length);
    const lift = state.selected === i ? -26 : 0;
    if (inside(x, y, { ...r, y: r.y + lift })) return i;
  }
  return -1;
}

export function laneAt(x, y) {
  for (let i = 0; i < 3; i++) if (inside(x, y, laneRect(i))) return i;
  return -1;
}

export function attachInput(canvas, state, actions) {
  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGame(event);
    actions.hover(x, y);
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = toGame(event);
    actions.click(x, y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ') event.preventDefault();
    actions.key(key);
  });
}
