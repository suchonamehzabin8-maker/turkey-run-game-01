// Canvas 2D renderer: a warm autumn farmyard, a running turkey, a chasing
// farmer, and the HUD. Everything is drawn from the world state, so the same
// state always paints the same frame.
import { FIELD, GROUND_Y, TURKEY } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_MUD, KIND_OVEN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SKY_TOP = '#7fb8e8';
const SKY_BOTTOM = '#dcefff';
const HILL_FAR = '#8fc06a';
const HILL_NEAR = '#6da34f';
const DIRT = '#c08a4b';
const DIRT_DARK = '#a9763c';
const GRASS = '#7fb84e';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    return dpr;
  }

  let dpr = fit();
  window.addEventListener('resize', () => {
    dpr = fit();
  });

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground(distance) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, SKY_TOP);
    sky.addColorStop(1, SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, GROUND_Y + 4);

    // Sun with a sleepy face, top right.
    ctx.fillStyle = '#ffd76a';
    ellipse(1120, 92, 46, 46);
    ctx.fillStyle = '#f5b93f';
    ellipse(1120, 92, 38, 38);
    ctx.fillStyle = '#8a5a2b';
    ellipse(1108, 86, 3, 4);
    ellipse(1132, 86, 3, 4);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1120, 98, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Clouds drift at a fifth of the scroll speed, placed by index so the
    // same distance always shows the same sky.
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let i = 0; i < 6; i += 1) {
      const span = FIELD.width + 420;
      const x = ((i * 373 - distance * 0.2) % span + span) % span - 210;
      const y = 52 + ((i * 67) % 150);
      ellipse(x, y, 52, 20);
      ellipse(x + 34, y + 6, 40, 16);
      ellipse(x - 36, y + 8, 34, 14);
    }

    // Rolling hills and the red barn, far parallax.
    ctx.fillStyle = HILL_FAR;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= FIELD.width; x += 80) {
      const px = x - ((distance * 0.15) % 320);
      ctx.lineTo(px, GROUND_Y - 96 - Math.sin((x + distance * 0.15) * 0.006) * 34);
    }
    ctx.lineTo(FIELD.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = HILL_NEAR;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, GROUND_Y - 42 - Math.sin((x + distance * 0.3) * 0.009) * 20);
    }
    ctx.lineTo(FIELD.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // The barn sits far back and scrolls slowly past.
    const barnX = 980 - ((distance * 0.3) % 2600);
    if (barnX > -260 && barnX < FIELD.width + 60) {
      ctx.fillStyle = '#b8452f';
      ctx.fillRect(barnX, GROUND_Y - 150, 190, 150);
      ctx.beginPath();
      ctx.moveTo(barnX - 12, GROUND_Y - 150);
      ctx.lineTo(barnX + 95, GROUND_Y - 216);
      ctx.lineTo(barnX + 202, GROUND_Y - 150);
      ctx.closePath();
      ctx.fillStyle = '#8f3220';
      ctx.fill();
      ctx.fillStyle = '#f3e2c7';
      ctx.fillRect(barnX + 72, GROUND_Y - 84, 46, 84);
      ctx.strokeStyle = '#8f3220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(barnX + 72, GROUND_Y - 84);
      ctx.lineTo(barnX + 118, GROUND_Y);
      ctx.moveTo(barnX + 118, GROUND_Y - 84);
      ctx.lineTo(barnX + 72, GROUND_Y);
      ctx.stroke();
    }

    // Dirt path and grass.
    ctx.fillStyle = GRASS;
    ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    ctx.fillStyle = DIRT;
    ctx.fillRect(0, GROUND_Y + 26, FIELD.width, FIELD.height - GROUND_Y - 26);
    ctx.fillStyle = DIRT_DARK;
    ctx.fillRect(0, GROUND_Y + 26, FIELD.width, 5);
    // Fence posts scrolling by on the grass strip.
    ctx.fillStyle = '#8a6a42';
    const postGap = 150;
    const offset = distance % postGap;
    for (let x = -offset; x < FIELD.width + postGap; x += postGap) {
      ctx.fillRect(x, GROUND_Y - 2, 10, 28);
      ctx.fillRect(x - 4, GROUND_Y - 6, 18, 8);
    }
    // Grass tufts, placed by index for a stable look.
    ctx.strokeStyle = '#5d8f3e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 22; i += 1) {
      const span = FIELD.width + 120;
      const x = ((i * 211 - distance) % span + span) % span - 60;
      const y = GROUND_Y + 96 + ((i * 53) % 52);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 12);
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 6, y - 14);
      ctx.moveTo(x + 9, y);
      ctx.lineTo(x + 13, y - 10);
      ctx.stroke();
    }
  }

  function drawTurkey(state, x, alpha = 1) {
    const p = state.player;
    const sliding = p.sliding;
    const run = p.runPhase;
    const bob = p.onGround ? Math.sin(run * 2) * 2 : 0;
    const feetY = p.y + bob * (p.onGround ? 1 : 0);
    const bodyH = sliding ? 30 : 52;
    const bodyW = sliding ? 74 : 56;
    const bodyY = feetY - bodyH / 2 - (sliding ? 2 : 0);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.invincible > 0 && Math.floor(p.invincible * 12) % 2 === 0) ctx.globalAlpha = alpha * 0.35;

    // Tail feathers, fanned behind.
    ctx.fillStyle = '#6e4520';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x - bodyW / 2 + 4, bodyY - 6);
      ctx.rotate(-0.5 + i * 0.28);
      ellipse(0, -26, 9, 26);
      ctx.restore();
    }
    ctx.fillStyle = '#a8763e';
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(x - bodyW / 2 + 6, bodyY - 4);
      ctx.rotate(-0.4 + i * 0.32);
      ellipse(0, -20, 7, 20);
      ctx.restore();
    }

    // Body.
    ctx.fillStyle = '#8a5a2b';
    ellipse(x, bodyY, bodyW / 2, bodyH / 2);
    ctx.fillStyle = '#a8763e';
    ellipse(x + 4, bodyY + 6, bodyW / 2 - 10, bodyH / 2 - 10);

    // Wing.
    ctx.fillStyle = '#6e4520';
    ctx.save();
    ctx.translate(x - 2, bodyY + 2);
    ctx.rotate(sliding ? 0.2 : Math.sin(run * 2) * 0.25 - 0.2);
    ellipse(0, 0, 22, 12);
    ctx.restore();

    // Legs (tucked when airborne, flat when sliding).
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (p.onGround && !sliding) {
      const swing = Math.sin(run * 2) * 10;
      ctx.beginPath();
      ctx.moveTo(x - 8, feetY - 12);
      ctx.lineTo(x - 8 + swing, feetY);
      ctx.moveTo(x + 8, feetY - 12);
      ctx.lineTo(x + 8 - swing, feetY);
      ctx.stroke();
    }

    // Head, beak, wattle, eye.
    const headX = x + bodyW / 2 - 2;
    const headY = sliding ? bodyY - 8 : bodyY - bodyH / 2 - 8;
    ctx.fillStyle = '#8a5a2b';
    ellipse(headX, headY, 13, 13);
    ctx.fillStyle = '#e8912d';
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 24, headY + 3);
    ctx.lineTo(headX + 10, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d23c2e';
    ellipse(headX + 8, headY + 10, 4, 7);
    ctx.fillStyle = '#1c1c1c';
    ellipse(headX + 5, headY - 4, 2.6, 3.2);
    ctx.fillStyle = '#fff';
    ellipse(headX + 6, headY - 5, 1, 1.4);
    ctx.restore();
  }

  function drawFarmer(state) {
    const gap = state.farmerGap;
    const x = TURKEY.x - gap;
    if (x < -140) return;
    const phase = state.farmerPhase;
    const feetY = GROUND_Y + Math.abs(Math.sin(phase * 2)) * -2;
    const swing = Math.sin(phase * 2) * 12;
    ctx.save();
    // Overalls.
    ctx.fillStyle = '#3b5bdb';
    roundRect(x - 14, feetY - 62, 30, 62, 6);
    ctx.fill();
    // Shirt.
    ctx.fillStyle = '#c0392b';
    roundRect(x - 16, feetY - 92, 34, 34, 8);
    ctx.fill();
    // Arms reaching forward, grabbing for the turkey.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 12, feetY - 82);
    ctx.lineTo(x + 38, feetY - 66 + Math.sin(phase * 2) * 4);
    ctx.moveTo(x + 12, feetY - 72);
    ctx.lineTo(x + 36, feetY - 52 - Math.sin(phase * 2) * 4);
    ctx.stroke();
    // Legs mid-stride.
    ctx.strokeStyle = '#2c4aa8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 6, feetY - 62);
    ctx.lineTo(x - 6 + swing, feetY);
    ctx.moveTo(x + 8, feetY - 62);
    ctx.lineTo(x + 8 - swing, feetY);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = '#f0c08a';
    ellipse(x + 2, feetY - 100, 13, 13);
    ctx.fillStyle = '#e8c96a';
    ellipse(x + 2, feetY - 110, 22, 6);
    ctx.fillStyle = '#d9b45a';
    ctx.fillRect(x - 10, feetY - 126, 24, 16);
    // Angry moustache.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x - 4, feetY - 96, 14, 4);
    ctx.restore();
  }

  function drawObstacle(o, time) {
    if (!o.active) return;
    if (o.kind === KIND_HAY) {
      ctx.fillStyle = '#d9a83c';
      roundRect(o.x, o.y, o.w, o.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#b8892a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(o.x + 8, o.y + 16);
      ctx.lineTo(o.x + o.w - 8, o.y + 16);
      ctx.moveTo(o.x + 8, o.y + 38);
      ctx.lineTo(o.x + o.w - 8, o.y + 38);
      ctx.moveTo(o.x + 8, o.y + 58);
      ctx.lineTo(o.x + o.w - 8, o.y + 58);
      ctx.stroke();
      ctx.fillStyle = '#e8c96a';
      ellipse(o.x + o.w / 2, o.y + 6, 20, 6);
    } else if (o.kind === KIND_FENCE) {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillRect(o.x - 6, o.y + 18, o.w + 12, 10);
      ctx.fillRect(o.x - 6, o.y + 52, o.w + 12, 10);
      ctx.fillStyle = '#a37c4e';
      ctx.fillRect(o.x - 6, o.y - 4, o.w + 12, 8);
    } else if (o.kind === KIND_OVEN) {
      ctx.fillStyle = '#4a4a52';
      roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.fillStyle = '#2e2e33';
      ctx.fillRect(o.x + 10, o.y + 10, o.w - 20, 12);
      // Fire glow in the door.
      const flicker = 0.7 + Math.sin(time * 9 + o.x) * 0.3;
      ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flicker)},20,${0.75 + 0.25 * flicker})`;
      roundRect(o.x + 30, o.y + 46, o.w - 60, 46, 6);
      ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.fillRect(o.x + o.w / 2 - 4, o.y + 46, 8, 46);
      // Chimney with a wisp of smoke.
      ctx.fillStyle = '#33333a';
      ctx.fillRect(o.x + o.w - 30, o.y - 26, 20, 26);
      ctx.fillStyle = 'rgba(220,220,220,0.7)';
      ellipse(o.x + o.w - 18 + Math.sin(time * 2) * 6, o.y - 38, 10, 8);
    } else if (o.kind === KIND_KNIFE) {
      // Gallows frame.
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(o.x, GROUND_Y);
      ctx.lineTo(o.x, o.y);
      ctx.lineTo(o.x + o.w, o.y);
      ctx.stroke();
      // Rope and swinging blade (145 px below the pivot, as in world.js).
      const pivotX = o.x + o.w / 2;
      const pivotY = o.y;
      const tipX = pivotX + Math.sin(o.angle) * 145;
      const tipY = pivotY + Math.cos(o.angle) * 145;
      ctx.strokeStyle = '#d9c9a3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(o.angle + Math.PI / 2);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 12);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-6, -66, 12, 16);
      ctx.restore();
    } else if (o.kind === KIND_MUD) {
      ctx.fillStyle = '#6b4a2a';
      ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2 + 4);
      ctx.fillStyle = '#7d5a35';
      ellipse(o.x + o.w / 2 - 20, o.y + 4, 18, 5);
      ellipse(o.x + o.w / 2 + 24, o.y + 8, 14, 4);
    } else if (o.kind === KIND_CORN) {
      const bobY = o.y + Math.sin(stateTime(time, o.bob)) * 3;
      ctx.fillStyle = '#f2c230';
      ellipse(o.x + 13, bobY + 17, 10, 16);
      ctx.fillStyle = '#d9a41f';
      ctx.beginPath();
      ctx.moveTo(o.x + 5, bobY + 6);
      ctx.lineTo(o.x + 21, bobY + 6);
      ctx.moveTo(o.x + 5, bobY + 16);
      ctx.lineTo(o.x + 21, bobY + 16);
      ctx.moveTo(o.x + 5, bobY + 26);
      ctx.lineTo(o.x + 21, bobY + 26);
      ctx.stroke();
      ctx.fillStyle = '#5d8f3e';
      ctx.beginPath();
      ctx.moveTo(o.x + 13, bobY + 30);
      ctx.lineTo(o.x + 2, bobY + 40);
      ctx.lineTo(o.x + 24, bobY + 40);
      ctx.closePath();
      ctx.fill();
    }
  }

  function stateTime(time, bob) {
    return time * 2 + (bob || 0);
  }

  function drawParticles(state) {
    for (const d of state.dust) {
      ctx.fillStyle = `rgba(200,170,120,${Math.max(0, d.life)})`;
      ellipse(d.x, d.y, d.r, d.r * 0.7);
    }
    for (const f of state.feathers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.fillStyle = `rgba(138,90,43,${Math.max(0, f.life)})`;
      ellipse(0, 0, 7, 3.5);
      ctx.restore();
    }
  }

  function drawHud(state, best) {
    // Top bar: score left, distance centre, hearts + corn right.
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(28,32,44,0.55)';
    roundRect(16, 14, 250, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', 30, 36);
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText(String(state.score), 30, 64);
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText('DISTANCE', FIELD.width / 2, 36);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText(`${state.meters} m / 800 m`, FIELD.width / 2, 64);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(28,32,44,0.55)';
    roundRect(FIELD.width - 266, 14, 250, 64, 12);
    ctx.fill();
    // Hearts.
    for (let i = 0; i < 3; i += 1) {
      const hx = FIELD.width - 246 + i * 30;
      const hy = 46;
      ctx.fillStyle = i < state.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 8);
      ctx.bezierCurveTo(hx - 12, hy - 4, hx - 5, hy - 12, hx, hy - 4);
      ctx.bezierCurveTo(hx + 5, hy - 12, hx + 12, hy - 4, hx, hy + 8);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(`🌽 ${state.corn}`, FIELD.width - 30, 54);

    // The farmer gap bar along the bottom: the closer the farmer, the redder.
    const gapFrac = Math.max(0, Math.min(1, state.farmerGap / 250));
    const barX = FIELD.width / 2 - 220;
    const barW = 440;
    ctx.fillStyle = 'rgba(28,32,44,0.55)';
    roundRect(barX - 8, FIELD.height - 44, barW + 16, 30, 10);
    ctx.fill();
    ctx.fillStyle = gapFrac > 0.5 ? '#7fb84e' : gapFrac > 0.25 ? '#f2a93b' : '#e8452c';
    roundRect(barX, FIELD.height - 36, barW * gapFrac, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', barX - 4, FIELD.height - 50);
    ctx.textAlign = 'right';
    ctx.fillText('YOU', barX + barW + 4, FIELD.height - 50);
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(gapFrac <= 0.25 ? 'HE IS RIGHT BEHIND YOU!' : 'KEEP RUNNING!', FIELD.width / 2, FIELD.height - 50);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(28,32,44,0.82)';
    roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    drawBackground(state.distancePx);
    for (const o of state.obstacles) drawObstacle(o, state.time);
    drawParticles(state);
    drawTurkey(state, TURKEY.x);
    drawFarmer(state);

    ctx.fillStyle = 'rgba(28,32,44,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(240, 96, 800, 470);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('THANKSGIVING IS COMING…', 640, 152);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 84px Arial, sans-serif';
    ctx.fillText('TURKEY RUN', 640, 248);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('Escape the farmer. Dodge the oven. Don’t become dinner.', 640, 292);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide under the knife', 640, 352);
    ctx.fillText('Eat corn to keep the farmer back. Reach 800 m and you’re free!', 640, 384);
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = '#8fd06a';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 452);
    if (best > 0) {
      ctx.fillStyle = '#ffd76a';
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 508);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText('P — pause      M — mute', 640, 540);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(28,32,44,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(440, 250, 400, 180);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px Arial, sans-serif';
    ctx.fillText('PAUSED', 640, 322);
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText('Press P or Space to keep running', 640, 372);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(28,32,44,0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(340, 130, 600, 440);
    ctx.textAlign = 'center';
    if (state.over === 'escaped') {
      ctx.fillStyle = '#8fd06a';
      ctx.font = 'bold 64px Arial, sans-serif';
      ctx.fillText('ESCAPED!', 640, 216);
      ctx.fillStyle = '#fff';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText('You outran the farmer and the oven.', 640, 258);
      ctx.fillText('No Thanksgiving dinner for you this year.', 640, 290);
    } else {
      ctx.fillStyle = '#ff7a5c';
      ctx.font = 'bold 64px Arial, sans-serif';
      ctx.fillText('CAUGHT!', 640, 216);
      ctx.fillStyle = '#fff';
      ctx.font = '22px Arial, sans-serif';
      ctx.fillText('The farmer got you. Dinner is served…', 640, 258);
      ctx.fillText('Next time, eat more corn and jump sooner.', 640, 290);
    }
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(`Score ${state.score}   •   ${state.meters} m   •   🌽 ${state.corn}`, 640, 360);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText(`Best score: ${best}`, 640, 400);
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#8fd06a';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 478);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText('The farmyard resets. The farmer forgets nothing.', 640, 516);
  }

  function draw(state, screen, best) {
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    const scale = Math.min(cssW / FIELD.width, cssH / FIELD.height);
    const ox = (cssW - FIELD.width * scale) / 2;
    const oy = (cssH - FIELD.height * scale) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    drawBackground(state.distancePx);
    for (const o of state.obstacles) drawObstacle(o, state.time);
    drawParticles(state);
    drawTurkey(state, TURKEY.x);
    drawFarmer(state);
    drawHud(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
