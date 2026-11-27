// Tuning for Turkey Run: a side-scrolling farmyard escape. All distances are in
// logical pixels of the 1280x720 field; the renderer scales to the window.
export const FIELD = { width: 1280, height: 720 };
export const GROUND_Y = 560; // y of the dirt path the turkey runs on
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-run-best';
export const ESCAPE_METERS = 800; // reach this distance and the turkey is free
export const PX_PER_METER = 50;

export const TURKEY = {
  x: 300, // fixed on screen; the world scrolls past
  width: 64,
  height: 58,
  slideHeight: 32,
  jumpVelocity: -1050,
  gravity: 2000,
  slideMax: 0.9, // seconds a slide can be held
};

export const FARMER = {
  startGap: 250, // pixels behind the turkey at the start of a run
  catchGap: 34, // when the gap closes to this, the farmer grabs the turkey
  gainOnStumble: 55, // pixels the farmer gains each time the turkey stumbles
  cornPushback: 16, // pixels the farmer loses for each corn cob eaten
  speedBonus: 34, // farmer runs a little faster than the turkey's base scroll
};

export const RUN = {
  startSpeed: 330, // px/s of world scroll
  maxSpeed: 580,
  speedRampMeters: 500, // speed reaches max around this distance
  mudSlow: 0.55, // speed multiplier while the turkey is in mud
  stumbleInvincible: 1.2, // seconds of flashing safety after a stumble
  firstObstacleAt: 900, // px of scroll before the first obstacle appears
};

// Points.
export const SCORE = { corn: 25, escapeBonus: 1000, perMeter: 1 };
export const LIVES = 3;
