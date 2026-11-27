// The screenshot scenes behind ?shot=start|play|end|escape. Each one plays
// the real rules forward from a fresh world, steered by a simple autopilot,
// so the frame is what a real game looks like and the same seed always
// gives the same frame.
//
// The autopilot looks ahead each way the turkey could move: it jumps when an
// obstacle is about to arrive and the turkey is on the ground, slides when
// the knife blade is low overhead, and otherwise runs. The play scene's pilot
// looks well ahead and keeps its lives; the end scene's looks only a moment
// ahead, so it is caught out once the pace picks up, as a hurried player is.
import { ESCAPE_METERS, FIELD, STEP, TURKEY } from './config.js';
import { EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 22;
const END_LIMIT_SECONDS = 600;
const ESCAPE_LIMIT_SECONDS = 900;
const HORIZON_PLAY = 0.28; // jump timing that clears obstacles
const HORIZON_END = 0.15; // jumps too late, as a hurried player does
const SAMPLE = 1 / 30;

/** Would jumping now clear the next solid obstacle ahead? The jump must start
 *  close: a jump covers about speed*0.28 px before the turkey is high enough
 *  to clear a tall obstacle, and starting earlier lands the turkey on it. */
function obstacleAhead(state, horizon) {
  const px = TURKEY.x;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    if (o.kind === KIND_KNIFE || o.kind === 'corn' || o.kind === 'mud') continue;
    const gap = o.x - (px + TURKEY.width);
    if (gap > 0 && gap < state.speed * horizon + 20) return o;
  }
  return null;
}

/** Is the knife blade low right above the turkey? Slide under it. */
function knifeLow(state) {
  for (const o of state.obstacles) {
    if (!o.active || o.kind !== KIND_KNIFE) continue;
    const tipX = o.x + o.w / 2 + Math.sin(o.angle) * 168;
    const tipY = o.y + Math.cos(o.angle) * 168;
    if (Math.abs(tipX - TURKEY.x) < 120 && tipY > 430) return true;
  }
  return false;
}

function autopilot(state, horizon) {
  const p = state.player;
  if (!p.onGround) return { jump: false, down: false };
  if (knifeLow(state)) return { jump: false, down: true };
  if (obstacleAhead(state, horizon)) return { jump: true, down: false };
  return { jump: false, down: false };
}

/**
 * Set `world` to the named scene and return the screen to draw and the best
 * score to show. Unknown names stage the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'escape') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'escape' ? ESCAPE_LIMIT_SECONDS : PLAY_SECONDS;
  let events = 0;
  for (let i = 0; i < limit / STEP; i += 1) {
    events = world.step(STEP, autopilot(world.state, horizon), false);
    if (events & EVENT_OVER) break;
    if (name === 'escape' && world.state.meters >= ESCAPE_METERS) break;
  }
  const over = world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
