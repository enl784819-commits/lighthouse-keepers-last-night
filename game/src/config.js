// The Lighthouse Keeper's Last Night — a point-and-click adventure.
// Canvas is 1280x720 logical pixels. Scene area is y 0..600, dialogue bar
// y 600..660, inventory strip y 660..720.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 560;
export const STEP = 1 / 60;

// Item ids and their plain-English names (shown in the inventory strip).
export const ITEMS = {
  key: 'Brass Key',
  oil: 'Oil Can',
  matches: 'Matches',
  rope: 'Rope',
  fuse: 'Fuse',
  crank: 'Crank Handle',
};

// Scene names and objectives (shown in the top bar).
export const SCENES = {
  cottage: { name: 'The Cottage', objective: 'Find what you need, then head for the lighthouse.' },
  cliff: { name: 'The Cliff Path', objective: 'Get through the gate to the lighthouse.' },
  base: { name: 'Lighthouse Base', objective: 'Restore power, then climb to the lamp room.' },
  lamp: { name: 'The Lamp Room', objective: 'Fill the lamp, wind the crank, light it.' },
};

// Colours used across scenes (a painted, slightly muted night palette).
export const PALETTE = {
  nightSkyTop: '#1b2a4a',
  nightSkyBottom: '#3a4a6b',
  dawnSkyTop: '#f7b267',
  dawnSkyBottom: '#e07a5f',
  sea: '#22384f',
  cottageWall: '#8a6a4b',
  cottageFloor: '#6b4e33',
  woodDark: '#4a3220',
  woodLight: '#a97e50',
  stone: '#5d6470',
  stoneDark: '#434a56',
  brass: '#d9a441',
  lampGlow: '#ffd97a',
};
