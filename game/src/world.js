// The world: scenes, hotspots, inventory and puzzles for
// "The Lighthouse Keeper's Last Night".
//
// You are Mara, keeper of the lighthouse on Gull Rock. The lamp has gone
// dark, a ship is coming at dawn, and the light must be lit again. To win:
// find the brass key, unlock the cliff gate, pull the fuse down with the
// rope, fit the fuse, find the crank handle, fill the lamp with oil, wind
// the crank and light the lamp with a match.
//
// A hotspot is { id, label, x, y, w, h, hint, onClick, use }:
//  - onClick runs when the player clicks it with no item selected.
//  - use(itemId) runs when the player clicks it with that item selected;
//    it returns true when the item was used.
import { ITEMS, SCENES } from './config.js';

export function createWorld() {
  const state = freshState();
  state.hotspots = () => hotspots(state.scene);
  const api = { state, clickAt, selectItem, restart, hotspotAt, useSelected, hotspots: () => hotspots(state.scene) };

  function freshState() {
    return {
      screen: 'title', // title | play | win | fail
      scene: 'cottage',
      flags: {
        keyTaken: false,
        oilTaken: false,
        matchesTaken: false,
        gateUnlocked: false,
        ropeTaken: false,
        fuseTaken: false,
        fuseInserted: false,
        crankTaken: false,
        crankInstalled: false,
        crankWound: false,
        lampOiled: false,
        lit: false,
        matchesLeft: 0,
      },
      inventory: [],
      selected: null,
      dialogue: 'The lamp is dark, and a ship is coming at dawn.',
      speaker: 'Mara',
      mara: { x: 640, y: 470, targetX: 640, facing: 1 },
      moves: 0,
      solved: 0,
      hover: null,
      focusIndex: -1,
      time: 0,
    };
  }

  function restart() {
    const keep = state.screen;
    Object.assign(state, freshState());
    state.screen = keep === 'title' ? 'title' : 'play';
    state.dialogue = 'A new night. The lamp is dark, and a ship is coming at dawn.';
    state.speaker = 'Mara';
  }

  function say(speaker, line) {
    state.speaker = speaker;
    state.dialogue = line;
  }

  function give(id) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
    if (id === 'matches') state.flags.matchesLeft = 3;
  }

  function take(id) {
    state.inventory = state.inventory.filter((i) => i !== id);
    if (state.selected === id) state.selected = null;
  }

  function solve() {
    state.solved += 1;
  }

  // ---- hotspots, one list per scene. Coordinates are logical 1280x720. ----
  function hotspots(scene) {
    const f = state.flags;
    switch (scene) {
      case 'cottage':
        return [
          {
            id: 'desk', label: 'Desk drawer', x: 180, y: 380, w: 190, h: 130,
            hint: 'The desk drawer. Something rattles inside.',
            onClick() {
              if (!f.keyTaken) {
                f.keyTaken = true;
                give('key');
                solve();
                say('Mara', 'The brass key to the cliff gate. I knew I left it somewhere safe.');
              } else say('Mara', 'Just old charts and a cold cup of tea now.');
            },
          },
          {
            id: 'oil', label: 'Oil can', x: 430, y: 330, w: 110, h: 90,
            hint: 'A can of lamp oil on the shelf.',
            onClick() {
              if (!f.oilTaken) {
                f.oilTaken = true;
                give('oil');
                solve();
                say('Mara', 'Lamp oil, nearly full. The lamp drinks a lot on a stormy night.');
              } else say('Mara', 'The shelf is empty now.');
            },
          },
          {
            id: 'matches', label: 'Matches', x: 620, y: 420, w: 110, h: 70,
            hint: 'A box of matches on the table.',
            onClick() {
              if (!f.matchesTaken) {
                f.matchesTaken = true;
                give('matches');
                solve();
                say('Mara', 'Three matches left. I must not waste them.');
              } else say('Mara', 'The matchbox is empty.');
            },
          },
          {
            id: 'note', label: 'Pinned note', x: 830, y: 210, w: 130, h: 110,
            hint: 'A note pinned to the wall.',
            onClick() { say('Note', '"Ship due at dawn. Keep the light burning. — The Harbourmaster"'); },
          },
          {
            id: 'bed', label: 'Bed', x: 1010, y: 400, w: 190, h: 130,
            hint: 'Your narrow bed. No time to sleep.',
            onClick() { say('Mara', 'Sleep can wait. The ship cannot.'); },
          },
          {
            id: 'door', label: 'Door to the cliff path', x: 1150, y: 300, w: 90, h: 230,
            navigates: true,
            hint: 'The door out to the cliff path.',
            onClick() {
              state.scene = 'cliff';
              state.mara.x = 120;
              state.mara.targetX = 120;
              say('Mara', 'Rain on the wind. The lighthouse stands black against the sky.');
            },
          },
        ];
      case 'cliff':
        return [
          {
            id: 'gate', label: 'Iron gate', x: 560, y: 280, w: 160, h: 250,
            navigates: true,
            hint: 'The iron gate to the lighthouse. It is locked.',
            onClick() {
              if (!f.gateUnlocked) say('Mara', 'Locked tight. The brass key must open it.');
              else {
                state.scene = 'base';
                state.mara.x = 640;
                state.mara.targetX = 640;
                say('Mara', 'Inside at last. It smells of salt, oil and old stone.');
              }
            },
            use(item) {
              if (item === 'key' && !f.gateUnlocked) {
                f.gateUnlocked = true;
                solve();
                say('Mara', 'The key turns with a rusty groan. The gate is open.');
                return true;
              }
              return false;
            },
          },
          {
            id: 'rope', label: 'Coiled rope', x: 180, y: 470, w: 130, h: 70,
            hint: 'A coil of rope by the path.',
            onClick() {
              if (!f.ropeTaken) {
                f.ropeTaken = true;
                give('rope');
                solve();
                say('Mara', 'Good rope, still strong. Useful for pulling things down.');
              } else say('Mara', 'Nothing left but wet grass.');
            },
          },
          {
            id: 'lanternbox', label: 'Lantern box', x: 880, y: 180, w: 130, h: 120,
            hint: 'A supply box stuck high on the lantern post.',
            onClick() {
              if (f.fuseTaken) say('Mara', 'The box hangs open and empty.');
              else if (!f.ropeTaken) say('Mara', 'A supply box, stuck fast high on the post. Too high to reach.');
              else say('Mara', 'Stuck fast. If I had something to pull it down with…');
            },
            use(item) {
              if (item === 'rope' && !f.fuseTaken && f.ropeTaken) {
                f.fuseTaken = true;
                give('fuse');
                solve();
                say('Mara', 'The rope yanks the box down — and a spare fuse tumbles out!');
                return true;
              }
              return false;
            },
          },
          {
            id: 'gull', label: 'Seagull', x: 1010, y: 300, w: 120, h: 80,
            hint: 'A seagull sheltering from the storm.',
            onClick() { say('Gull', '"Kree! Kree!" Even the birds know the light is out.'); },
          },
          {
            id: 'back', label: 'Path back to the cottage', x: 40, y: 300, w: 90, h: 230,
            navigates: true,
            hint: 'The path back down to the cottage.',
            onClick() {
              state.scene = 'cottage';
              state.mara.x = 1150;
              state.mara.targetX = 1150;
              say('Mara', 'Back in the warm. The lamp still waits.');
            },
          },
          {
            id: 'lighthouse', label: 'Lighthouse door', x: 760, y: 330, w: 110, h: 200,
            navigates: true,
            hint: 'The lighthouse door, past the gate.',
            onClick() {
              if (!f.gateUnlocked) say('Mara', 'The gate blocks the way to the lighthouse.');
              else {
                state.scene = 'base';
                state.mara.x = 640;
                state.mara.targetX = 640;
                say('Mara', 'Inside at last. It smells of salt, oil and old stone.');
              }
            },
          },
        ];
      case 'base':
        return [
          {
            id: 'cupboard', label: 'Cupboard', x: 180, y: 300, w: 170, h: 220,
            hint: 'A cupboard full of spare parts.',
            onClick() {
              if (!f.crankTaken) {
                f.crankTaken = true;
                give('crank');
                solve();
                say('Mara', 'The crank handle! It came off the winding gear last winter.');
              } else say('Mara', 'Only rags and rust now.');
            },
          },
          {
            id: 'fusebox', label: 'Fuse box', x: 480, y: 260, w: 150, h: 140,
            hint: 'The fuse box. Its fuse is missing.',
            onClick() {
              if (f.fuseInserted) say('Mara', 'The fuse hums. Power is back.');
              else if (!f.fuseTaken) say('Mara', 'Dead. The fuse is missing — I need a spare.');
              else say('Mara', 'The fuse is in my pocket. I should fit it into the box.');
            },
            use(item) {
              if (item === 'fuse' && !f.fuseInserted) {
                f.fuseInserted = true;
                take('fuse');
                solve();
                say('Mara', 'The fuse clicks in — and the lamps along the stair flicker back to life!');
                return true;
              }
              return false;
            },
          },
          {
            id: 'stairs', label: 'Stairs to the lamp room', x: 780, y: 220, w: 170, h: 310,
            navigates: true,
            hint: 'The winding stairs up to the lamp room.',
            onClick() {
              if (!f.fuseInserted) say('Mara', 'Too dark to climb safely. The stair lamps are dead.');
              else {
                state.scene = 'lamp';
                state.mara.x = 300;
                state.mara.targetX = 300;
                say('Mara', 'The lamp room. The great lens waits, dark and patient.');
              }
            },
          },
          {
            id: 'door', label: 'Door to the cliff path', x: 1060, y: 300, w: 90, h: 230,
            navigates: true,
            hint: 'The door back out to the cliff path.',
            onClick() {
              state.scene = 'cliff';
              state.mara.x = 700;
              state.mara.targetX = 700;
              say('Mara', 'Rain on the wind. The lighthouse stands black against the sky.');
            },
          },
        ];
      case 'lamp':
        return [
          {
            id: 'lamp', label: 'The great lamp', x: 520, y: 150, w: 240, h: 220,
            hint: 'The great lamp. It needs oil, winding and a match.',
            onClick() {
              if (f.lit) say('Mara', 'Burning bright. The ship will see it for miles.');
              else if (!f.lampOiled) say('Mara', 'The lamp is dry as a bone. It needs oil first.');
              else if (!f.crankWound) say('Mara', 'The lamp is full, but the lens is not wound. It needs the crank.');
              else say('Mara', 'Oil in, lens wound. One match should do it.');
            },
            use(item) {
              if (item === 'oil' && !f.lampOiled) {
                f.lampOiled = true;
                take('oil');
                solve();
                say('Mara', 'Oil glugs into the lamp. Full to the brim.');
                return true;
              }
              if (item === 'matches' && f.lampOiled && f.crankWound) {
                f.lit = true;
                state.screen = 'win';
                say('Mara', 'The light is back!');
                return true;
              }
              if (item === 'matches' && !f.lampOiled) {
                f.matchesLeft -= 1;
                if (f.matchesLeft <= 0) {
                  state.screen = 'fail';
                  say('Mara', 'The last match hisses out. The dark wins… for now.');
                } else {
                  say('Mara', `The match flares and dies on the dry wick. ${f.matchesLeft} match${f.matchesLeft === 1 ? '' : 'es'} left — do not waste them.`);
                }
                return true;
              }
              return false;
            },
          },
          {
            id: 'crank', label: 'Winding crank', x: 820, y: 330, w: 130, h: 130,
            hint: 'The winding crank for the lens.',
            onClick() {
              if (f.crankWound) say('Mara', 'The lens turns smoothly now.');
              else if (!f.crankInstalled) say('Mara', 'The crank handle is missing. The gear will not turn.');
              else say('Mara', 'The handle is on. Give it a good wind.');
            },
            use(item) {
              if (item === 'crank' && !f.crankInstalled) {
                f.crankInstalled = true;
                take('crank');
                solve();
                say('Mara', 'The handle slots onto the gear. Now wind it.');
                return true;
              }
              return false;
            },
          },
          {
            id: 'wind', label: 'Wind the lens', x: 950, y: 200, w: 120, h: 120,
            hint: 'Turn the lens by hand.',
            onClick() {
              if (!f.crankInstalled) say('Mara', 'The gear will not turn without its handle.');
              else if (!f.crankWound) {
                f.crankWound = true;
                solve();
                say('Mara', 'Round and round… the great lens turns, ready to throw the light.');
              } else say('Mara', 'The lens is wound and ready.');
            },
          },
          {
            id: 'lens', label: 'The great lens', x: 300, y: 180, w: 150, h: 180,
            hint: 'The great Fresnel lens.',
            onClick() { say('Mara', 'Prisms of glass, each one polished by my own hand.'); },
          },
          {
            id: 'window', label: 'Window to the sea', x: 80, y: 150, w: 150, h: 200,
            hint: 'A window looking out to the sea.',
            onClick() { say('Mara', 'Out there, past the rain, a ship is waiting for my light.'); },
          },
          {
            id: 'stairsdown', label: 'Stairs down', x: 1120, y: 350, w: 110, h: 180,
            navigates: true,
            hint: 'The stairs back down.',
            onClick() {
              state.scene = 'base';
              state.mara.x = 800;
              state.mara.targetX = 800;
              say('Mara', 'Down the winding stair, back to the cold stone.');
            },
          },
        ];
      default:
        return [];
    }
  }

  function hotspotAt(x, y) {
    const list = hotspots(state.scene);
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function useSelected(hotspot) {
    if (!state.selected) return false;
    const used = hotspot.use ? hotspot.use(state.selected) : false;
    if (!used) {
      say('Mara', `That does not work here. The ${ITEMS[state.selected]} belongs somewhere else.`);
    }
    return used;
  }

  function clickAt(x, y) {
    if (state.screen === 'title') {
      state.screen = 'play';
      say('Mara', 'The lamp is dark, and a ship is coming at dawn. I must light it.');
      return;
    }
    if (state.screen === 'win' || state.screen === 'fail') {
      // Buttons are handled by the input layer via clickAtButton; a plain
      // click anywhere on the end screen restarts the game.
      restart();
      return;
    }
    state.moves += 1;
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      state.mara.targetX = Math.max(60, Math.min(1220, hotspot.x + hotspot.w / 2));
      state.mara.facing = state.mara.targetX >= state.mara.x ? 1 : -1;
      if (state.selected) {
        const used = useSelected(hotspot);
        // A door or stairway is still a way through even when the item in
        // hand does not fit it: fall back to its normal behaviour.
        if (!used && hotspot.navigates) {
          state.selected = null;
          hotspot.onClick();
        }
      } else hotspot.onClick();
    } else if (state.selected) {
      state.selected = null;
      say('Mara', 'Nothing to use that on here.');
    }
  }

  function selectItem(id) {
    if (!state.inventory.includes(id)) return;
    state.selected = state.selected === id ? null : id;
  }

  return api;
}
