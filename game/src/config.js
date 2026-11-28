// Gobble Run: tuning constants for the turkey escape.
// One place holds every number the world and the renderer agree on, so a
// balance change never has to chase two files.
export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 668;
export const STEP = 1 / 60;

// The run is 1000 metres of fleeing, split into four zones. Each zone has
// its own palette key, its own name on the HUD and its own hazard mix.
export const RUN_LENGTH = 1000;
export const STAGES = [
  { from: 0, to: 250, name: 'FARMYARD', sky: '#f7b267', far: '#e07a3f', near: '#a34d1e' },
  { from: 250, to: 500, name: 'THE BARN', sky: '#e8905a', far: '#b4552d', near: '#7c3315' },
  { from: 500, to: 750, name: 'THE KITCHEN', sky: '#d97b4f', far: '#8f3d22', near: '#5f2412' },
  { from: 750, to: 1000, name: 'FOREST EDGE', sky: '#f2a65a', far: '#7a5c2e', near: '#4c3a1c' },
];

export const TURKEY = {
  x: 300,
  width: 74,
  height: 78,
  runSpeed: 300,
  jumpSpeed: 900,
  doubleJumpSpeed: 780,
  gravity: 2100,
  dashSpeed: 620,
  dashTime: 0.22,
  dashCooldown: 1.1,
  slideTime: 0.55,
  stumbleTime: 0.7,
};

export const FARMER = {
  width: 92,
  height: 132,
  // How far behind the turkey Bram starts, in metres of gap.
  startGap: 90,
  // Bram gains this much gap whenever Tilly stumbles, and loses it when
  // she hides or grabs a golden feather.
  stumbleGain: 22,
  hideGain: 55,
  featherGain: 34,
  // Bram slowly closes in on his own; the turkey must keep moving.
  creepPerSecond: 1.3,
  catchGap: 0,
};

export const LIVES = 3;
export const BEST_KEY = 'gobble-run-best';

// Points: distance is worth 1 a metre, corn 10, a golden feather 50.
export const SCORE = { perMetre: 1, corn: 10, feather: 50, stageBonus: 100 };

// Spawn pacing: the gap between hazards shrinks as the run goes on.
export function hazardGap(distance, random) {
  const t = Math.min(1, distance / RUN_LENGTH);
  const base = 470 - t * 150 + random() * 170;
  return Math.max(300, base);
}
export const CORN_GAP = 260;
export const HIDE_GAP = 900;

export const KNIFE = { width: 26, height: 96, swingSeconds: 1.5 };
export const OVEN = { width: 150, height: 118 };
