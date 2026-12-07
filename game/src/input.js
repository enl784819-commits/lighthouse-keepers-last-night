// Mouse, touch and keyboard input. Click coordinates are converted from
// the canvas's on-screen box to the 1280x720 logical space.
import { W, H } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_DESELECT = 4;

export function createInput(canvas, world) {
  const actions = { queue: [] };
  let hover = null;
  let lastMouse = { x: 0, y: 0 };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  function updateHover(point) {
    lastMouse = point;
    if (world.state.screen !== 'play') {
      hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    // Restart button.
    if (point.x >= 1160 && point.x <= 1264 && point.y >= 8 && point.y <= 36) {
      hover = { id: '__restart', label: 'Restart the night' };
      canvas.style.cursor = 'pointer';
      return;
    }
    // Inventory slots.
    if (point.y >= 668 && point.y <= 714) {
      const index = Math.floor((point.x - 150) / 96);
      if (index >= 0 && index < world.state.inventory.length) {
        const id = world.state.inventory[index];
        hover = { id: `__item:${id}`, label: `Use ${id}` };
        canvas.style.cursor = 'pointer';
        return;
      }
    }
    const hotspot = world.hotspotAt(point.x, point.y);
    hover = hotspot;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  }

  function click(point) {
    if (world.state.screen === 'title' || world.state.screen === 'win' || world.state.screen === 'fail') {
      actions.queue.push(ACTION_CONFIRM);
      return;
    }
    if (point.x >= 1160 && point.x <= 1264 && point.y >= 8 && point.y <= 36) {
      actions.queue.push(ACTION_RESTART);
      return;
    }
    if (point.y >= 668 && point.y <= 714) {
      const index = Math.floor((point.x - 150) / 96);
      if (index >= 0 && index < world.state.inventory.length) {
        world.selectItem(world.state.inventory[index]);
        return;
      }
    }
    world.clickAt(point.x, point.y);
  }

  canvas.addEventListener('click', (event) => click(toLogical(event)));
  canvas.addEventListener('mousemove', (event) => updateHover(toLogical(event)));
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    updateHover(toLogical(touch));
  }, { passive: true });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') actions.queue.push(ACTION_DESELECT);
    else if (event.key === 'r' || event.key === 'R') actions.queue.push(ACTION_RESTART);
    else if (event.key === 'Enter' || event.key === ' ') {
      if (world.state.screen !== 'play') actions.queue.push(ACTION_CONFIRM);
      else if (world.state.focusIndex >= 0) {
        const list = world.hotspots();
        const hotspot = list[world.state.focusIndex];
        if (hotspot) world.clickAt(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2);
      }
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const list = world.hotspots();
      if (list.length > 0) world.state.focusIndex = (world.state.focusIndex + 1) % list.length;
    } else if (/^[1-6]$/.test(event.key)) {
      const index = Number.parseInt(event.key, 10) - 1;
      if (index < world.state.inventory.length) world.selectItem(world.state.inventory[index]);
    }
  });

  return {
    takeActions() {
      const out = actions.queue.reduce((a, b) => a | b, 0);
      actions.queue.length = 0;
      return out;
    },
    get hover() {
      return hover;
    },
    get mouse() {
      return lastMouse;
    },
  };
}
