// Boot and the one loop: Mara walks toward where she was sent, the
// renderer paints what is there, and the input layer feeds clicks in.
//
// ?seed=N fixes the painted texture. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { ACTION_CONFIRM, ACTION_DESELECT, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void seed;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
window.__game = world; // test hook: lets a playtest read screen/scene/solved.
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  stageShot(name, world);
  world.state.time = 1.0;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world.state.screen, null, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let lastSolved = world.state.solved;
  let lastInventory = world.state.inventory.length;
  let lastScreen = world.state.screen;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_RESTART) {
      world.restart();
      announce('A new night. The lamp is dark.');
      return;
    }
    if (actions & ACTION_DESELECT) {
      world.state.selected = null;
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (world.state.screen === 'title') {
        world.state.screen = 'play';
        announce('Playing. Find what you need and light the lamp.');
      } else if (world.state.screen === 'win' || world.state.screen === 'fail') {
        world.restart();
        announce('A new night. The lamp is dark.');
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    world.state.time += dt;
    handleActions();

    // Mara walks toward where she was sent.
    const mara = world.state.mara;
    const dx = mara.targetX - mara.x;
    if (Math.abs(dx) > 2) {
      mara.x += Math.sign(dx) * Math.min(Math.abs(dx), 240 * dt);
      mara.facing = dx > 0 ? 1 : -1;
    }

    // Sounds for what just happened.
    if (world.state.solved > lastSolved) audio.solve();
    else if (world.state.inventory.length > lastInventory) audio.pickup();
    if (world.state.screen === 'win' && lastScreen !== 'win') audio.win();
    if (world.state.screen === 'fail' && lastScreen !== 'fail') audio.error();
    lastSolved = world.state.solved;
    lastInventory = world.state.inventory.length;
    lastScreen = world.state.screen;

    const focusList = world.hotspots();
    const focus = world.state.focusIndex >= 0 ? focusList[world.state.focusIndex] ?? null : null;
    renderer.draw(world.state, world.state.screen, input.hover, focus);
  }

  announce("The Lighthouse Keeper's Last Night. Click to begin.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
