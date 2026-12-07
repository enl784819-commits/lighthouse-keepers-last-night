// The screenshot scenes behind ?shot=start|play|end. Each one stages a
// real, reachable game state (the same flags a player would have after
// playing that far), so the frame is what the game really looks like and
// the same seed always gives the same frame.
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'play') {
    // Mid-game, in the lamp room: fuse fitted, crank on and wound, lamp
    // full of oil, one match away from the light.
    s.screen = 'play';
    s.scene = 'lamp';
    Object.assign(s.flags, {
      keyTaken: true, oilTaken: true, matchesTaken: true, gateUnlocked: true,
      ropeTaken: true, fuseTaken: true, fuseInserted: true, crankTaken: true,
      crankInstalled: true, crankWound: true, lampOiled: true, matchesLeft: 3,
    });
    s.inventory = ['key', 'matches'];
    s.selected = 'matches';
    s.solved = 9;
    s.dialogue = 'Oil in, lens wound. One match should do it.';
    s.speaker = 'Mara';
    s.mara.x = 430;
    s.mara.targetX = 430;
    s.mara.facing = 1;
    return;
  }
  if (name === 'end') {
    // The win screen: the lamp is lit and dawn is breaking.
    Object.assign(s.flags, {
      keyTaken: true, oilTaken: true, matchesTaken: true, gateUnlocked: true,
      ropeTaken: true, fuseTaken: true, fuseInserted: true, crankTaken: true,
      crankInstalled: true, crankWound: true, lampOiled: true, lit: true, matchesLeft: 2,
    });
    s.screen = 'win';
    s.scene = 'lamp';
    s.inventory = ['oil', 'matches'];
    s.solved = 11;
    s.moves = 24;
    s.dialogue = 'The light is back!';
    s.speaker = 'Mara';
    return;
  }
  // start: early game in the cottage, matches and oil already picked up,
  // the key still waiting in the desk drawer.
  s.screen = 'play';
  s.scene = 'cottage';
  Object.assign(s.flags, { oilTaken: true, matchesTaken: true, matchesLeft: 3 });
  s.inventory = ['matches', 'oil'];
  s.solved = 2;
  s.dialogue = 'The lamp is dark, and a ship is coming at dawn. I must light it — oil, a fuse, and the crank.';
  s.speaker = 'Mara';
  s.mara.x = 320;
  s.mara.targetX = 320;
  s.mara.facing = 1;
}
