// The run itself: Tilly the turkey flees 1000 metres from the farmyard,
// through the barn and the kitchen, to the forest edge. Farmer Bram chases
// from behind; every stumble lets him close in, every hiding place and
// golden feather buys room. Reaching 1000 metres is the escape.
import {
  CORN_GAP, FARMER, GROUND_Y, HIDE_GAP, KNIFE, LIVES, OVEN, RUN_LENGTH,
  SCORE, STAGES, STEP, TURKEY, VIEW, hazardGap,
} from './config.js';
import { pickWeighted } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_STAGE = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_HIDDEN = 32;

const HAZARD_TABLE = [
  [3, 'fence'],
  [3, 'bale'],
  [2, 'mud'],
  [2, 'knife'],
  [1, 'pumpkin'],
];
const KITCHEN_TABLE = [
  [2, 'fence'],
  [2, 'bale'],
  [2, 'mud'],
  [3, 'knife'],
  [2, 'oven'],
  [1, 'pumpkin'],
];

function hazardSize(kind, random) {
  switch (kind) {
    case 'fence': return { width: 26, height: 66 };
    case 'bale': return { width: 76, height: 64 };
    case 'mud': return { width: 150, height: 16 };
    case 'knife': return { width: KNIFE.width, height: KNIFE.height };
    case 'oven': return { width: OVEN.width, height: OVEN.height };
    case 'pumpkin': return { width: 64, height: 60 };
    default: return { width: 40, height: 40 };
  }
}

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    bonus: 0,
    lives: LIVES,
    farmerGap: FARMER.startGap,
    speed: TURKEY.runSpeed,
    turkey: { y: 0, vy: 0, jumps: 0, sliding: 0, dash: 0, dashWait: 0, stumbling: 0, hidden: 0, runPhase: 0 },
    obstacles: [],
    pickups: [],
    haystacks: [],
    leaves: [],
    stage: 0,
    time: 0,
    over: null,
    reason: '',
    inMud: false,
  };

  let travelled = 0;
  let nextHazard = 700;
  let nextCorn = 500;
  let nextHay = 1200;
  let nextFeather = 2600;
  let leafTimer = 0;

  function stageFor(distance) {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  function spawnHazard() {
    const table = state.stage >= 2 ? KITCHEN_TABLE : HAZARD_TABLE;
    const kind = pickWeighted(random, table);
    const size = hazardSize(kind, random);
    const obstacle = {
      kind,
      x: VIEW.width + 120,
      width: size.width,
      height: size.height,
      phase: random() * Math.PI * 2,
      passed: false,
    };
    if (kind === 'mud') obstacle.y = GROUND_Y - 10;
    else if (kind === 'knife') obstacle.y = GROUND_Y - 210;
    else obstacle.y = GROUND_Y - size.height;
    state.obstacles.push(obstacle);
  }

  function spawnCorn() {
    const high = random() < 0.35;
    for (let i = 0; i < 3; i += 1) {
      state.pickups.push({
        kind: 'corn',
        x: VIEW.width + 120 + i * 56,
        y: high ? GROUND_Y - 190 : GROUND_Y - 60,
        width: 34,
        height: 44,
        taken: false,
      });
    }
  }

  function spawnFeather() {
    state.pickups.push({
      kind: 'feather',
      x: VIEW.width + 120,
      y: GROUND_Y - 230,
      width: 40,
      height: 40,
      taken: false,
    });
  }

  function spawnHaystack() {
    state.haystacks.push({ x: VIEW.width + 120, width: 120, height: 96, used: false });
  }

  function turkeyBox() {
    const t = state.turkey;
    const sliding = t.sliding > 0;
    const height = sliding ? 42 : TURKEY.height;
    return {
      x: TURKEY.x,
      y: GROUND_Y - height - t.y,
      width: TURKEY.width,
      height,
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function stumble(reason) {
    const t = state.turkey;
    if (t.stumbling > 0 || t.dash > 0 || t.hidden > 0) return EVENT_NONE;
    state.lives -= 1;
    state.farmerGap -= FARMER.stumbleGain;
    t.stumbling = TURKEY.stumbleTime;
    t.vy = Math.max(t.vy, 260);
    state.reason = reason;
    if (state.lives <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = 'caught';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.bonus = 0;
    state.lives = LIVES;
    state.farmerGap = FARMER.startGap;
    state.speed = TURKEY.runSpeed;
    state.turkey.y = 0;
    state.turkey.vy = 0;
    state.turkey.jumps = 0;
    state.turkey.sliding = 0;
    state.turkey.dash = 0;
    state.turkey.dashWait = 0;
    state.turkey.stumbling = 0;
    state.turkey.hidden = 0;
    state.obstacles.length = 0;
    state.pickups.length = 0;
    state.haystacks.length = 0;
    state.leaves.length = 0;
    state.stage = 0;
    state.time = 0;
    state.over = null;
    state.reason = '';
    state.inMud = false;
    travelled = 0;
    nextHazard = 700;
    nextCorn = 500;
    nextHay = 1200;
    nextFeather = 2600;
  }

  // One fixed step. `control` is { jump, duck, dash } for this step.
  // `demo` runs the scenery with no hazards, for the title screen.
  function step(dt, control, demo) {
    if (state.over) return EVENT_NONE;
    let events = EVENT_NONE;
    const t = state.turkey;
    state.time += dt;

    // Falling leaves drift across every zone.
    leafTimer -= dt;
    if (leafTimer <= 0) {
      leafTimer = 0.4 + random() * 0.5;
      state.leaves.push({ x: random() * VIEW.width, y: -12, vy: 26 + random() * 30, sway: random() * Math.PI * 2 });
    }
    for (const leaf of state.leaves) {
      leaf.y += leaf.vy * dt;
      leaf.x += Math.sin(state.time * 2 + leaf.sway) * 22 * dt;
    }
    state.leaves = state.leaves.filter((leaf) => leaf.y < VIEW.height + 20);

    // Hiding in a haystack: the world waits while Bram runs past.
    if (t.hidden > 0) {
      t.hidden -= dt;
      state.farmerGap = Math.min(140, state.farmerGap + (FARMER.hideGain / 1.8) * dt);
      t.runPhase += dt * 2;
      return EVENT_NONE;
    }

    // Ducking near a fresh haystack hides Tilly.
    if (control.duck && t.y === 0) {
      for (const hay of state.haystacks) {
        if (!hay.used && Math.abs(hay.x + hay.width / 2 - (TURKEY.x + TURKEY.width / 2)) < 130) {
          hay.used = true;
          t.hidden = 1.8;
          t.sliding = 0;
          return EVENT_HIDDEN;
        }
      }
    }

    // Jump, double jump, slide, dash.
    if (control.jump) {
      if (t.y === 0) {
        t.vy = TURKEY.jumpSpeed;
        t.jumps = 1;
        t.sliding = 0;
      } else if (t.jumps < 2) {
        t.vy = TURKEY.doubleJumpSpeed;
        t.jumps = 2;
      }
    }
    if (control.duck && t.y === 0) t.sliding = TURKEY.slideTime;
    if (t.sliding > 0) t.sliding -= dt;
    if (control.dash && t.dashWait <= 0 && t.dash <= 0) {
      t.dash = TURKEY.dashTime;
      t.dashWait = TURKEY.dashCooldown;
    }
    if (t.dashWait > 0) t.dashWait -= dt;
    if (t.dash > 0) t.dash -= dt;

    // Vertical motion.
    t.vy -= TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y <= 0) {
      t.y = 0;
      t.vy = 0;
      t.jumps = 0;
    }

    // Scroll speed grows with distance; mud halves it; a dash doubles it.
    const progress = Math.min(1, state.distance / RUN_LENGTH);
    let speed = TURKEY.runSpeed + progress * 190;
    if (state.inMud) speed *= 0.45;
    if (t.dash > 0) speed *= 2;
    state.speed = speed;
    const dx = speed * dt;

    // Bram creeps closer the whole time; stumbling is what really feeds him.
    if (!demo) state.farmerGap -= FARMER.creepPerSecond * dt;
    state.distance += dx / 10;
    travelled += dx;
    t.runPhase += dt * (speed / 40);

    // Spawn ahead of the screen as the turkey covers ground.
    if (!demo) {
      if (travelled >= nextHazard) {
        spawnHazard();
        nextHazard = travelled + hazardGap(state.distance, random);
      }
      if (travelled >= nextCorn) {
        spawnCorn();
        nextCorn = travelled + CORN_GAP + random() * 320;
      }
      if (travelled >= nextFeather) {
        spawnFeather();
        nextFeather = travelled + 2400 + random() * 1600;
      }
      if (travelled >= nextHay) {
        spawnHaystack();
        nextHay = travelled + HIDE_GAP + random() * 700;
      }
    }

    // Move everything left; pumpkins roll in faster than the scroll.
    for (const obstacle of state.obstacles) {
      obstacle.x -= dx + (obstacle.kind === 'pumpkin' ? 130 * dt : 0);
      if (obstacle.kind === 'knife') obstacle.phase += dt * (Math.PI * 2 / KNIFE.swingSeconds);
    }
    for (const pickup of state.pickups) pickup.x -= dx;
    for (const hay of state.haystacks) hay.x -= dx;
    state.obstacles = state.obstacles.filter((o) => o.x > -260);
    state.pickups = state.pickups.filter((p) => p.x > -120 && !p.taken);
    state.haystacks = state.haystacks.filter((h) => h.x > -220);

    if (t.stumbling > 0) t.stumbling -= dt;

    // Collisions.
    const box = turkeyBox();
    state.inMud = false;
    if (!demo && t.stumbling <= 0 && t.dash <= 0) {
      for (const obstacle of state.obstacles) {
        let hitBox = { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
        if (obstacle.kind === 'knife') {
          // The blade swings: low at the ends of its arc, high in the middle.
          // Its lowest point stops just above a ducking turkey, so ducking
          // always clears it and jumping into it does not.
          const swing = Math.sin(obstacle.phase);
          const drop = (1 - Math.abs(swing)) * 66;
          hitBox = { x: obstacle.x, y: obstacle.y + drop, width: obstacle.width, height: obstacle.height };
        }
        if (obstacle.kind === 'mud') {
          if (overlaps(box, hitBox) && t.y === 0) state.inMud = true;
          continue;
        }
        if (overlaps(box, hitBox)) {
          events |= stumble(obstacle.kind === 'oven' ? 'the oven' : obstacle.kind === 'knife' ? 'the carving knife' : `a ${obstacle.kind}`);
          obstacle.x = -9999;
          break;
        }
      }
    }

    // Pickups.
    if (!demo) {
      for (const pickup of state.pickups) {
        if (!pickup.taken && overlaps(box, pickup)) {
          pickup.taken = true;
          if (pickup.kind === 'corn') {
            state.bonus += SCORE.corn;
            events |= EVENT_PICKUP;
          } else {
            state.bonus += SCORE.feather;
            state.farmerGap = Math.min(140, state.farmerGap + FARMER.featherGain);
            events |= EVENT_PICKUP;
          }
        }
      }
    }

    // Score is distance plus bonuses.
    state.score = Math.floor(state.distance) * SCORE.perMetre + state.bonus;

    // Stage changes.
    const stage = stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      state.bonus += SCORE.stageBonus;
      events |= EVENT_STAGE;
    }

    // Bram catches her, or she reaches the forest.
    if (!demo && state.farmerGap <= FARMER.catchGap && !state.over) {
      state.over = 'caught';
      state.reason = 'Farmer Bram';
      events |= EVENT_OVER;
    }
    if (!demo && state.distance >= RUN_LENGTH && !state.over) {
      state.over = 'escaped';
      state.bonus += 250;
      state.score = Math.floor(state.distance) * SCORE.perMetre + state.bonus;
      events |= EVENT_OVER | EVENT_ESCAPED;
    }
    return events;
  }

  return { state, step, reset, stageFor, turkeyBox };
}

export { STEP };
