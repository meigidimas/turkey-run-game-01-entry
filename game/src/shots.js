// The screenshot scenes behind ?shot=title|play|kitchen|escaped|caught.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (jump when a low obstacle
// is close, duck under a swinging knife, grab corn when it is safe), so the
// frame is what a real game looks like and the same seed always gives the
// same frame. The end scenes steer badly on purpose, so the turkey is
// caught the way a hurried player is.
import { GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_OVER, EVENT_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = 1 / 30;

/** The control the autopilot wants this step, from the world in front of it. */
export function autopilot(state, careless) {
  const box = state.turkey;
  // Jump late: a jump carries Tilly about 280 px of scroll, so starting it
  // when the hazard is ~100 px ahead puts her over it at the top of the arc.
  // The careless pilot reacts far too late, never ducks and never double
  // jumps, so it is caught the way a hurried player is.
  const horizon = careless ? 50 : 100;
  let jump = false;
  let duck = false;
  for (const obstacle of state.obstacles) {
    const ahead = obstacle.x - (TURKEY.x + TURKEY.width);
    if (ahead < -40 || ahead > horizon) continue;
    if (obstacle.kind === 'knife') {
      // Duck under the blade while it swings low overhead.
      if (!careless && ahead < 130) duck = true;
      continue;
    }
    if (obstacle.kind === 'mud') continue;
    if (box.y === 0) jump = true;
  }
  // A second jump carries Tilly over a wide obstacle, or over a second
  // hazard that arrives while she is still in the air.
  if (!careless && box.y > 0 && box.jumps === 1) {
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === 'knife' || obstacle.kind === 'mud') continue;
      const ahead = obstacle.x - (TURKEY.x + TURKEY.width);
      if (ahead < 160 && ahead > -60) jump = true;
    }
  }
  return { jump, duck, dash: false };
}

function runFor(world, seconds, careless) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, autopilot(world.state, careless), false);
    if (events & EVENT_OVER) return events;
  }
  return 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names stage the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, { jump: false, duck: false, dash: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(world, 6, false);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'kitchen') {
    // Play into the kitchen (500 m) and a little past it, so the oven and
    // the carving knives are on screen.
    runFor(world, 19, false);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'escaped') {
    // A careful run all the way to the forest. The pilot retries from a
    // fresh pattern if a run ends caught, so the scene is an escape.
    for (let attempt = 0; attempt < 6; attempt += 1) {
      world.reset();
      let done = false;
      for (let i = 0; i < 4000; i += 1) {
        const events = world.step(STEP, autopilot(world.state, false), false);
        if (events & EVENT_ESCAPED) { done = true; break; }
        if (events & EVENT_OVER) break;
      }
      if (done) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  if (name === 'caught') {
    // A careless run: short sight, late jumps, Bram closes in.
    runFor(world, 40, true);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}

export { GROUND_Y };
