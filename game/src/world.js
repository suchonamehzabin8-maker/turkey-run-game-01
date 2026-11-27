// The farmyard escape itself: a side-scrolling runner. The turkey runs in place
// while the world scrolls left; the farmer chases from behind and closes in
// whenever the turkey stumbles, dawdles in mud, or stops eating corn.
// Survive to ESCAPE_METERS and the turkey is free; lose all hearts, or let
// the farmer close the gap, and it is caught.
//
// step() is pure logic (no DOM, no canvas) so it can be driven by the game
// loop, by the screenshot stager, or by a headless test.
import {
  ESCAPE_METERS,
  FARMER,
  FIELD,
  GROUND_Y,
  LIVES,
  PX_PER_METER,
  RUN,
  SCORE,
  TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;

export const KIND_HAY = 'hay';
export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_MUD = 'mud';
export const KIND_CORN = 'corn';

// How far past the right edge a fresh obstacle appears.
const SPAWN_X = FIELD.width + 120;
// The knife's blade hangs from a gallows frame; its swing reaches just
// above the ground — low enough to catch a standing turkey, high enough
// that a sliding turkey ducks under it.
const KNIFE_REACH = 145;
const KNIFE_WIDTH = 84;

export function createWorld(random) {
  const state = {
    player: { y: GROUND_Y, vy: 0, onGround: true, sliding: false, slideTime: 0, slideLock: 0, invincible: 0, coyote: 0, runPhase: 0 },
    farmerGap: FARMER.startGap,
    farmerPhase: 0,
    distancePx: 0,
    meters: 0,
    score: 0,
    corn: 0,
    lives: LIVES,
    speed: RUN.startSpeed,
    obstacles: [],
    nextSpawnAt: RUN.firstObstacleAt,
    over: null, // 'caught' | 'escaped' | null
    time: 0,
    knifePhase: 0,
    dust: [],
    feathers: [],
  };

  function spawnPattern() {
    const m = state.meters;
    const roll = random.next();
    const at = SPAWN_X;
    const list = state.obstacles;
    // Corn is the lifeline: it pushes the farmer back, so it shows up often.
    if (roll < 0.3) {
      // An arc of corn over a low hay bale: jump through it and eat them all.
      list.push({ kind: KIND_HAY, x: at + 40, y: GROUND_Y - 74, w: 76, h: 74, active: true });
      for (let i = 0; i < 4; i += 1) {
        list.push({ kind: KIND_CORN, x: at + 10 + i * 44, y: GROUND_Y - 118 - Math.sin((i / 3) * Math.PI) * 46, w: 26, h: 34, active: true, bob: i * 0.7 });
      }
      return;
    }
    if (roll < 0.48) {
      // A row of corn on the ground, then a fence to hop.
      for (let i = 0; i < 3; i += 1) {
        list.push({ kind: KIND_CORN, x: at + i * 46, y: GROUND_Y - 34, w: 26, h: 34, active: true, bob: i * 0.9 });
      }
      list.push({ kind: KIND_FENCE, x: at + 190, y: GROUND_Y - 88, w: 30, h: 88, active: true });
      return;
    }
    if (roll < 0.62) {
      // Mud: slow going, the farmer gains while you wade through it.
      list.push({ kind: KIND_MUD, x: at, y: GROUND_Y - 14, w: 130, h: 14, active: true });
      for (let i = 0; i < 2; i += 1) {
        list.push({ kind: KIND_CORN, x: at + 150 + i * 46, y: GROUND_Y - 34, w: 26, h: 34, active: true, bob: i });
      }
      return;
    }
    if (roll < 0.76) {
      // The oven: tall, hot, and right in the way. A full jump clears it.
      list.push({ kind: KIND_OVEN, x: at + 30, y: GROUND_Y - 118, w: 116, h: 118, active: true });
      return;
    }
    if (roll < 0.88 || m < 120) {
      // A swinging carving knife on a gallows frame: pass when the blade is high.
      list.push({ kind: KIND_KNIFE, x: at + 60, y: GROUND_Y - 190, w: KNIFE_WIDTH, h: 190, active: true, angle: random.range(-0.9, 0.9), angVel: random.pick([-1, 1]) * random.range(1.4, 1.9) });
      return;
    }
    // Two fences close together: hop, hop.
    list.push({ kind: KIND_FENCE, x: at, y: GROUND_Y - 88, w: 30, h: 88, active: true });
    list.push({ kind: KIND_FENCE, x: at + 150, y: GROUND_Y - 88, w: 30, h: 88, active: true });
  }

  function reset() {
    state.player.y = GROUND_Y;
    state.player.vy = 0;
    state.player.onGround = true;
    state.player.sliding = false;
    state.player.slideTime = 0;
    state.player.slideLock = 0;
    state.player.invincible = 0;
    state.player.coyote = 0;
    state.player.runPhase = 0;
    state.farmerGap = FARMER.startGap;
    state.farmerPhase = 0;
    state.distancePx = 0;
    state.meters = 0;
    state.score = 0;
    state.corn = 0;
    state.lives = LIVES;
    state.speed = RUN.startSpeed;
    state.obstacles = [];
    state.nextSpawnAt = RUN.firstObstacleAt;
    state.over = null;
    state.time = 0;
    state.knifePhase = 0;
    state.dust = [];
    state.feathers = [];
  }

  function playerBox() {
    const p = state.player;
    const h = p.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: TURKEY.x - 6, y: p.y - h, w: TURKEY.width - 4, h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  /** Advance the world one fixed step. `input` is {jump, down} or null (attract mode). */
  function step(dt, input, attract) {
    let events = 0;
    state.time += dt;
    const p = state.player;
    const ramp = Math.min(1, state.meters / RUN.speedRampMeters);
    const targetSpeed = RUN.startSpeed + (RUN.maxSpeed - RUN.startSpeed) * ramp;
    state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.8);

    let speed = state.speed;
    const box = playerBox();
    let inMud = false;
    for (const o of state.obstacles) {
      if (o.active && o.kind === KIND_MUD && box.x + box.w > o.x && box.x < o.x + o.w && p.onGround) inMud = true;
    }
    if (inMud) speed *= RUN.mudSlow;
    state.distancePx += speed * dt;
    state.meters = Math.floor(state.distancePx / PX_PER_METER);
    state.score = state.meters * SCORE.perMeter + state.corn * SCORE.corn;
    p.runPhase += dt * (speed / 28);
    state.farmerPhase += dt * (speed / 24);

    // The farmer never stops: he gains a little ground all the time, faster in mud.
    state.farmerGap -= (inMud ? 18 : 3) * dt;

    if (attract) {
      // Title screen: keep running in place, no obstacles, no danger.
      if (state.distancePx >= state.nextSpawnAt) state.nextSpawnAt = state.distancePx + 600;
      for (const o of state.obstacles) o.x -= speed * dt;
      state.obstacles = state.obstacles.filter((o) => o.x > -240);
      return events;
    }

    // --- Player physics ---
    const wantJump = input ? input.jump : false;
    const wantDown = input ? input.down : false;
    if (p.slideLock > 0) p.slideLock -= dt;
    if (wantDown && p.onGround && p.slideLock <= 0) {
      if (!p.sliding) {
        p.sliding = true;
        p.slideTime = 0;
      }
      p.slideTime += dt;
      if (p.slideTime >= TURKEY.slideMax) {
        p.sliding = false;
        p.slideLock = 0.3;
      }
    } else if (p.sliding) {
      p.sliding = false;
      p.slideTime = 0;
    }
    if (p.onGround) p.coyote = 0.1;
    else p.coyote -= dt;
    if (wantJump && p.coyote > 0 && !p.sliding) {
      p.vy = TURKEY.jumpVelocity;
      p.onGround = false;
      p.coyote = 0;
    }
    if (!p.onGround) {
      p.vy += TURKEY.gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y) {
        p.y = GROUND_Y;
        p.vy = 0;
        p.onGround = true;
        spawnDust(4);
      }
    }
    if (p.invincible > 0) p.invincible -= dt;

    // --- Obstacles move and swing ---
    for (const o of state.obstacles) {
      o.x -= speed * dt;
      if (o.kind === KIND_KNIFE) {
        o.angVel += -Math.sin(o.angle) * 3.2 * dt;
        o.angle += o.angVel * dt;
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x > -260);

    // --- Spawning ---
    // Patterns stay at least one full jump apart: the gap scales with the
    // scroll speed so a landing always leaves room to jump again.
    if (state.distancePx >= state.nextSpawnAt) {
      spawnPattern();
      const gap = Math.max(420, state.speed * random.range(1.05, 1.4));
      state.nextSpawnAt = state.distancePx + gap;
    }

    // --- Collisions ---
    const pb = playerBox();
    for (const o of state.obstacles) {
      if (!o.active) continue;
      if (o.kind === KIND_CORN) {
        if (overlaps(pb, { x: o.x - 4, y: o.y - 4, w: o.w + 8, h: o.h + 8 })) {
          o.active = false;
          state.corn += 1;
          state.farmerGap = Math.min(FARMER.startGap, state.farmerGap + FARMER.cornPushback);
          events |= EVENT_CORN;
        }
        continue;
      }
      if (o.kind === KIND_MUD) continue;
      if (o.kind === KIND_KNIFE) {
        // Blade tip: the pendulum hangs 168 px below the pivot.
        const tipX = o.x + o.w / 2 + Math.sin(o.angle) * KNIFE_REACH;
        const tipY = o.y + Math.cos(o.angle) * KNIFE_REACH;
        const near = Math.abs(tipX - (pb.x + pb.w / 2)) < 46;
        if (near && tipY > pb.y + 8 && p.invincible <= 0) {
          stumble(o);
          events |= EVENT_HIT;
        }
        continue;
      }
      // Solid obstacles: shrink the box a little so near misses feel fair.
      const ob = { x: o.x + 7, y: o.y + 6, w: o.w - 14, h: o.h - 6 };
      if (overlaps(pb, ob) && p.invincible <= 0) {
        stumble(o);
        events |= EVENT_HIT;
      }
    }

    // --- Caught or escaped? ---
    if (state.over === null) {
      if (state.farmerGap <= FARMER.catchGap) {
        state.over = 'caught';
        events |= EVENT_OVER;
      } else if (state.meters >= ESCAPE_METERS) {
        state.over = 'escaped';
        state.score += SCORE.escapeBonus;
        events |= EVENT_OVER | EVENT_ESCAPED;
      }
    }

    // Particles fade.
    state.dust = state.dust.filter((d) => (d.life -= dt) > 0);
    state.feathers = state.feathers.filter((f) => (f.life -= dt) > 0);
    for (const d of state.dust) {
      d.x -= speed * dt * 0.7;
      d.y -= 12 * dt;
    }
    for (const f of state.feathers) {
      f.x -= speed * dt * 0.5;
      f.y += 26 * dt;
      f.rot += f.spin * dt;
    }
    return events;

    function stumble(o) {
      o.active = false;
      state.lives -= 1;
      state.farmerGap -= FARMER.gainOnStumble;
      p.invincible = RUN.stumbleInvincible;
      spawnFeathers(10);
      if (state.lives <= 0) {
        state.over = 'caught';
        events |= EVENT_OVER;
      }
    }

    function spawnDust(n) {
      for (let i = 0; i < n; i += 1) {
        state.dust.push({ x: TURKEY.x + random.range(-14, 30), y: GROUND_Y - random.range(0, 6), r: random.range(3, 7), life: random.range(0.3, 0.6) });
      }
    }

    function spawnFeathers(n) {
      for (let i = 0; i < n; i += 1) {
        state.feathers.push({ x: TURKEY.x + random.range(-10, 50), y: p.y - random.range(10, 50), rot: random.range(0, 6), spin: random.range(-4, 4), life: random.range(0.6, 1.1) });
      }
    }
  }

  return { state, reset, step };
}
