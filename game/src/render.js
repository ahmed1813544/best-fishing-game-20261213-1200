// Golden Hour Angler — rendering: sky, lake, pier, angler, line, fish and every
// screen of the game, all drawn on one canvas. No images are loaded; all art is code.

import { TIMES, SPOTS, RODS, BAITS, rodOf, baitOf, spotOf, speciesById, timeFor } from './config.js';
import { dayValue, creelValue } from './state.js';

const W = 1280;
const H = 800;
const WATER_Y = 430;
const ROD_TIP = { x: 150, y: 318 };

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  drawSky(ctx, state);
  drawHills(ctx, state);
  drawWater(ctx, state);
  drawPierAndAngler(ctx, state);
  if (state.screen === 'fish') drawFishing(ctx, state);
  drawHud(ctx, state);
  if (state.screen === 'shop') drawShop(ctx, state);
  if (state.screen === 'summary') drawSummary(ctx, state);
  if (state.phase === 'caught' && state.screen === 'fish') drawCaughtCard(ctx, state);
  drawMessage(ctx, state);
}

// ---------------------------------------------------------------- sky & land

function skyGradient(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, time.skyTop);
  g.addColorStop(0.55, time.skyMid);
  g.addColorStop(1, time.skyBot);
  return g;
}

function drawSky(ctx, state) {
  const time = timeFor(state.dayClock);
  ctx.fillStyle = skyGradient(ctx, time);
  ctx.fillRect(0, 0, W, WATER_Y);
  // Sun or moon, low over the water.
  const sunX = 980 + Math.sin(state.time * 0.05) * 20;
  const sunY = 120 + state.dayClock * 60;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = time.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, time.id === 'dusk' ? 34 : 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + state.time * (6 + i * 3)) % (W + 260)) - 130;
    const cy = 60 + i * 42;
    cloud(ctx, cx, cy, 1 - i * 0.12);
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * s, y + 5 * s, 38 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 6 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, state) {
  const time = timeFor(state.dayClock);
  ctx.fillStyle = time.id === 'dusk' || time.id === 'dawn' ? '#4a3f5e' : '#5d7d5a';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 80) {
    ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.006 + 2) * 26 - Math.sin(x * 0.013) * 12);
  }
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  // Far tree line.
  ctx.fillStyle = time.id === 'dusk' || time.id === 'dawn' ? '#3a3049' : '#47684a';
  for (let x = 20; x < W; x += 46) {
    const h = 18 + ((x * 37) % 23);
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 30);
    ctx.lineTo(x + 9, WATER_Y - 30 - h);
    ctx.lineTo(x + 18, WATER_Y - 30);
    ctx.closePath();
    ctx.fill();
  }
  // Reeds at the right bank.
  ctx.strokeStyle = '#3f6b3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = 1180 + i * 11;
    const sway = Math.sin(state.time * 1.2 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 4);
    ctx.quadraticCurveTo(x + sway, WATER_Y - 40, x + sway * 1.6, WATER_Y - 66 - (i % 3) * 8);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- water

function drawWater(ctx, state) {
  const time = timeFor(state.dayClock);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, time.water);
  g.addColorStop(1, '#1d3a52');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sun glitter on the water.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = time.sun;
  for (let i = 0; i < 26; i++) {
    const gx = 900 + Math.sin(state.time * 0.9 + i * 2.4) * 130 + (i % 5) * 26;
    const gy = WATER_Y + 30 + ((i * 53) % 300);
    ctx.fillRect(gx, gy, 26 + (i % 3) * 10, 2.5);
  }
  ctx.restore();
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    const y = WATER_Y + 44 + row * 62;
    for (let x = 200; x <= W; x += 14) {
      const yy = y + Math.sin(x * 0.02 + state.time * (1.1 + row * 0.22) + row) * 5;
      if (x === 200) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Ripples.
  for (const r of state.ripples) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, r.a);
    ctx.strokeStyle = '#eaf6ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Splash particles.
  ctx.fillStyle = '#dff2ff';
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- pier & angler

function drawPierAndAngler(ctx, state) {
  // Wooden pier from the left bank.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 372, 210, 18);
  ctx.fillStyle = '#8d6238';
  ctx.fillRect(0, 372, 210, 6);
  ctx.fillStyle = '#5e3d22';
  ctx.fillRect(26, 390, 12, 60);
  ctx.fillRect(150, 390, 12, 60);
  ctx.fillRect(196, 390, 12, 60);
  // Bucket and tackle box.
  ctx.fillStyle = '#b8452e';
  ctx.beginPath();
  ctx.moveTo(178, 372); ctx.lineTo(200, 372); ctx.lineTo(196, 352); ctx.lineTo(182, 352);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3f6d3a';
  ctx.fillRect(60, 356, 34, 16);
  // The angler.
  const bob = Math.sin(state.time * 1.4) * 1.5;
  ctx.save();
  ctx.translate(120, 372 + bob);
  // Legs and boots.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(-12, -52, 9, 52);
  ctx.fillRect(4, -52, 9, 52);
  // Body: checked shirt.
  ctx.fillStyle = '#c65f3c';
  ctx.fillRect(-16, -96, 34, 48);
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(-16, -84, 34, 5);
  ctx.fillRect(-16, -70, 34, 5);
  // Head, hat and beard.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(2, -108, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath(); ctx.arc(2, -99, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath(); ctx.arc(2, -110, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(-14, -112, 32, 4);
  // Arms reaching to the rod.
  ctx.strokeStyle = '#c65f3c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(28, -64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -80); ctx.lineTo(30, -58); ctx.stroke();
  ctx.restore();
  // The rod, from hands up to the tip.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(148, 308);
  ctx.quadraticCurveTo(150, 300, ROD_TIP.x, ROD_TIP.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 312); ctx.lineTo(ROD_TIP.x, ROD_TIP.y); ctx.stroke();
}

// ---------------------------------------------------------------- fishing

function drawFishing(ctx, state) {
  // Fish shadows cruising under the water while waiting.
  if (state.phase === 'waiting' && state.cast) {
    for (let i = 0; i < 3; i++) {
      const fx = 420 + i * 210 + Math.sin(state.time * 0.4 + i * 2.1) * 70;
      const fy = 540 + i * 60 + Math.sin(state.time * 0.7 + i) * 12;
      drawFishShadow(ctx, fx, fy, 60 + i * 12, state.time + i);
    }
  }
  // The line: rod tip to bobber, or rod tip to the fighting fish.
  if (state.cast) {
    const end = state.phase === 'fight' && state.fish
      ? { x: state.fish.x, y: state.fish.y - 8 }
      : { x: state.cast.x, y: state.cast.y - 6 - state.bobberDip * 8 };
    const sag = state.phase === 'fight' ? 26 : 46;
    ctx.strokeStyle = 'rgba(240,244,248,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo((ROD_TIP.x + end.x) / 2, Math.max(ROD_TIP.y, end.y) + sag, end.x, end.y);
    ctx.stroke();
  }
  // Bobber.
  if (state.cast && state.phase !== 'fight') {
    const dip = state.bobberDip;
    const bx = state.cast.x;
    const by = state.cast.y - 4 - dip * 9;
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath(); ctx.arc(bx, by - 3, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(bx - 1, by - 16, 2, 10);
    if (state.phase === 'bite') {
      ctx.save();
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      const pulse = 1 + Math.sin(state.time * 14) * 0.12;
      ctx.translate(bx, by - 66);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffd23e';
      ctx.strokeStyle = '#7a2d00';
      ctx.lineWidth = 6;
      ctx.strokeText('!', 0, 0);
      ctx.fillText('!', 0, 0);
      ctx.restore();
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 4;
      ctx.strokeText('CLICK / SPACE TO HOOK!', bx, by - 96);
      ctx.fillText('CLICK / SPACE TO HOOK!', bx, by - 96);
    }
  }
  // The fighting fish, splashing near the surface.
  if (state.phase === 'fight' && state.fish) {
    const f = state.fish;
    const flip = Math.sin(state.time * 3) > 0 ? 1 : -1;
    drawFish(ctx, f.species, f.x, f.y, f.species.size, flip, 1);
    if (f.run) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('IT\u2019S RUNNING — EASE OFF!', f.x, f.y - 56);
    }
    drawTension(ctx, state);
  }
  // Hint line at the bottom.
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  const hint = state.phase === 'idle' ? 'Click the water to cast  •  B to open the shop  •  1 / 2 / 3 to change spot'
    : state.phase === 'waiting' ? 'Waiting for a bite… watch the bobber. The right bait bites faster.'
    : state.phase === 'fight' ? 'HOLD mouse / SPACE to reel — let go when it runs, or the line snaps!'
    : '';
  if (hint) {
    ctx.strokeText(hint, W / 2, H - 14);
    ctx.fillText(hint, W / 2, H - 14);
  }
}

function drawFishShadow(ctx, x, y, size, t) {
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#16283a';
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t) * 0.12);
  ctx.beginPath();
  ctx.ellipse(0, 0, size / 2, size / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size / 2, 0);
  ctx.lineTo(-size / 2 - 14, -10);
  ctx.lineTo(-size / 2 - 14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFish(ctx, species, x, y, size, flip, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  const L = size;
  const Hh = size * 0.34;
  // Tail.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.66, -Hh * 0.85);
  ctx.lineTo(-L * 0.66, Hh * 0.85);
  ctx.closePath();
  ctx.fill();
  // Body.
  const g = ctx.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, species.color);
  g.addColorStop(1, species.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.5, Hh, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dorsal fin.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-L * 0.08, -Hh * 0.8);
  ctx.lineTo(L * 0.12, -Hh * 1.25);
  ctx.lineTo(L * 0.28, -Hh * 0.8);
  ctx.closePath();
  ctx.fill();
  // Pattern.
  ctx.fillStyle = 'rgba(20,30,20,0.35)';
  if (species.pattern === 'bands') {
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * L * 0.18 - 3, -Hh * 0.8, 6, Hh * 1.6);
    }
  } else if (species.pattern === 'spots') {
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.12, (i % 2 ? -1 : 1) * Hh * 0.35, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.32, -Hh * 0.25, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(L * 0.33, -Hh * 0.25, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTension(ctx, state) {
  const x = 1180;
  const y = 470;
  const h = 220;
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,30,0.72)';
  roundRect(ctx, x - 46, y - 24, 92, h + 66, 10);
  ctx.fill();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.fillText('LINE', x, y - 6);
  const t = state.tension / 100;
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#58c96b');
  grad.addColorStop(0.6, '#f2c14e');
  grad.addColorStop(1, '#d9382b');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x - 14, y, 28, h);
  ctx.fillStyle = grad;
  ctx.fillRect(x - 14, y + h * (1 - t), 28, h * t);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, y, 28, h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(Math.round(state.tension) + '%', x, y + h + 20);
  if (state.fish) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('STAMINA ' + Math.round(state.fish.stamina) + '%', x, y + h + 40);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- HUD

function drawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(10,22,34,0.78)';
  ctx.fillRect(0, 0, W, 46);
  const time = timeFor(state.dayClock);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('GOLDEN HOUR ANGLER', 16, 30);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Day ' + state.day + '  •  ' + time.label, 268, 30);
  // Day clock.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(430, 16, 150, 12);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(430, 16, 150 * state.dayClock, 12);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.strokeRect(430, 16, 150, 12);
  ctx.fillStyle = '#fff';
  ctx.fillText('Coins: $' + state.coins, 610, 30);
  ctx.fillText('Creel: ' + state.creel.length + ' fish ($' + creelValue(state) + ')', 760, 30);
  ctx.fillText('Caught: ' + state.stats.catches, 1010, 30);
  // Shop button.
  ctx.fillStyle = '#2e7d4f';
  roundRect(ctx, 1130, 7, 134, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHOP  [B]', 1197, 29);
  ctx.textAlign = 'left';
  // Spot tabs.
  SPOTS.forEach((s, i) => {
    const x = 16 + i * 132;
    const y = 58;
    const active = state.spotId === s.id;
    ctx.fillStyle = active ? '#ffd23e' : 'rgba(10,22,34,0.72)';
    roundRect(ctx, x, y, 122, 30, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#3a2a00' : '#fff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((i + 1) + '  ' + s.name, x + 61, y + 20);
  });
  ctx.textAlign = 'left';
  // Gear line under the tabs.
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  const gear = rodOf(state).name + '  •  ' + baitOf(state).name + '  •  ' + spotOf(state).depth + ' water';
  ctx.strokeText(gear, 16, 116);
  ctx.fillText(gear, 16, 116);
  drawLog(ctx, state);
}

function drawLog(ctx, state) {
  const x = 980;
  const y = 58;
  const w = 284;
  const rows = state.dayLog.slice(-6);
  const h = 44 + Math.max(rows.length, 1) * 24 + 22;
  ctx.fillStyle = 'rgba(10,22,34,0.72)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('DAY\u2019S LOG', x + 12, y + 24);
  ctx.fillStyle = '#fff';
  ctx.font = '14px Georgia, serif';
  if (rows.length === 0) {
    ctx.fillText('No catches yet — cast a line!', x + 12, y + 52);
  }
  rows.forEach((c, i) => {
    const sp = speciesById(c.species);
    ctx.fillText(sp.name + '  ' + c.kg.toFixed(2) + ' kg', x + 12, y + 52 + i * 24);
    ctx.textAlign = 'right';
    ctx.fillText('$' + c.value, x + w - 12, y + 52 + i * 24);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Day\u2019s worth: $' + dayValue(state), x + 12, y + h - 10);
}

function drawMessage(ctx, state) {
  if (!state.message || state.messageT <= 0) return;
  if (state.screen !== 'fish' || state.phase === 'caught') return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.messageT);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(state.message).width;
  ctx.fillStyle = 'rgba(10,22,34,0.8)';
  roundRect(ctx, W / 2 - tw / 2 - 18, 128, tw + 36, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(state.message, W / 2, 154);
  ctx.restore();
}

// ---------------------------------------------------------------- overlays

function drawCaughtCard(ctx, state) {
  const e = state.caughtEntry;
  const sp = speciesById(e.species);
  ctx.fillStyle = 'rgba(8,16,26,0.55)';
  ctx.fillRect(0, 0, W, H);
  const w = 520;
  const h = 380;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = '#f7f0dd';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.fillStyle = '#2e4a2e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAUGHT!', W / 2, y + 48);
  drawFish(ctx, sp, W / 2, y + 150, 190, 1, 1);
  ctx.fillStyle = '#3a2a00';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(sp.name, W / 2, y + 232);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(sp.rarity + '  •  ' + e.kg.toFixed(2) + ' kg', W / 2, y + 262);
  ctx.fillStyle = '#2e7d4f';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Worth $' + e.value, W / 2, y + 296);
  ctx.fillStyle = '#3a2a00';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click anywhere to keep fishing', W / 2, y + 336);
  ctx.textAlign = 'left';
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,26,0.6)';
  ctx.fillRect(0, 0, W, H);
  const w = 760;
  const h = 560;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = '#f7f0dd';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.fillStyle = '#2e4a2e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TACKLE SHOP', W / 2, y + 46);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#3a2a00';
  ctx.fillText('Your coins: $' + state.coins + '     Creel to sell: ' + state.creel.length + ' fish ($' + creelValue(state) + ')', W / 2, y + 76);
  // Sell button.
  ctx.fillStyle = state.creel.length ? '#2e7d4f' : '#8a8a8a';
  roundRect(ctx, x + 40, y + 96, 220, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(state.creel.length ? 'SELL CREEL  (+$' + creelValue(state) + ')' : 'CREEL EMPTY', x + 150, y + 122);
  ctx.fillStyle = '#2e4a2e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('RODS', x + 40, y + 178);
  RODS.forEach((r, i) => {
    const ry = y + 192 + i * 62;
    const owned = state.ownedRods.includes(r.id);
    const equipped = state.rodId === r.id;
    ctx.fillStyle = equipped ? '#ffe9a8' : '#fff';
    roundRect(ctx, x + 40, ry, 680, 52, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 40, ry, 680, 52, 8);
    ctx.stroke();
    ctx.fillStyle = '#3a2a00';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(r.name + (equipped ? '  — EQUIPPED' : ''), x + 56, ry + 21);
    ctx.font = '14px Georgia, serif';
    ctx.fillText(r.blurb, x + 56, ry + 41);
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = owned ? '#2e7d4f' : (state.coins >= r.price ? '#b8452e' : '#8a8a8a');
    ctx.fillText(owned ? (equipped ? 'IN HAND' : 'OWNED — click to use') : '$' + r.price, x + 700, ry + 30);
    ctx.textAlign = 'left';
  });
  const by = y + 192 + 3 * 62 + 16;
  ctx.fillStyle = '#2e4a2e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('BAIT', x + 40, by);
  BAITS.forEach((b, i) => {
    const bx = x + 40 + i * 172;
    const owned = state.ownedBaits.includes(b.id);
    const equipped = state.baitId === b.id;
    ctx.fillStyle = equipped ? '#ffe9a8' : '#fff';
    roundRect(ctx, bx, by + 14, 162, 74, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, bx, by + 14, 162, 74, 8);
    ctx.stroke();
    ctx.fillStyle = '#3a2a00';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, bx + 81, by + 38);
    ctx.font = '13px Georgia, serif';
    ctx.fillText(owned ? (equipped ? 'ON THE HOOK' : 'Owned') : '$' + b.price, bx + 81, by + 62);
    ctx.fillText(b.blurb.split('.')[0] + '.', bx + 81, by + 78);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a2a00';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click an item to buy or equip  •  B or Esc to close', W / 2, y + h - 18);
  ctx.textAlign = 'left';
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,26,0.6)';
  ctx.fillRect(0, 0, W, H);
  const w = 620;
  const h = 520;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = '#f7f0dd';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.fillStyle = '#2e4a2e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAY ' + state.day + ' — WHAT IT WAS WORTH', W / 2, y + 48);
  ctx.textAlign = 'left';
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#3a2a00';
  let ry = y + 92;
  if (state.dayLog.length === 0) {
    ctx.fillText('No fish today. The lake keeps its secrets.', x + 40, ry);
    ry += 30;
  }
  for (const c of state.dayLog) {
    const sp = speciesById(c.species);
    ctx.fillText(sp.name, x + 40, ry);
    ctx.textAlign = 'right';
    ctx.fillText(c.kg.toFixed(2) + ' kg   $' + c.value, x + w - 40, ry);
    ctx.textAlign = 'left';
    ry += 28;
  }
  ctx.fillStyle = '#2e7d4f';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Day\u2019s total: $' + dayValue(state), x + 40, y + h - 108);
  if (state.bestCatch) {
    const sp = speciesById(state.bestCatch.species);
    ctx.fillStyle = '#3a2a00';
    ctx.font = '17px Georgia, serif';
    ctx.fillText('Best catch: ' + sp.name + ', ' + state.bestCatch.kg.toFixed(2) + ' kg', x + 40, y + h - 76);
  }
  ctx.fillStyle = '#2e7d4f';
  roundRect(ctx, x + 180, y + h - 58, 260, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('START DAY ' + (state.day + 1), W / 2, y + h - 32);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state) {
  const time = TIMES[0];
  ctx.fillStyle = skyGradient(ctx, time);
  ctx.fillRect(0, 0, W, H);
  const sunX = 980;
  ctx.fillStyle = time.sun;
  ctx.beginPath(); ctx.arc(sunX, 130, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  cloud(ctx, 240, 90, 1.2);
  cloud(ctx, 700, 150, 1);
  drawHills(ctx, state);
  drawWater(ctx, state);
  drawPierAndAngler(ctx, state);
  // Title panel.
  ctx.fillStyle = 'rgba(10,22,34,0.72)';
  roundRect(ctx, 300, 130, 680, 240, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('GOLDEN HOUR', W / 2, 200);
  ctx.fillText('ANGLER', W / 2, 262);
  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Cast, read the bite, and play the fish —', W / 2, 306);
  ctx.fillText('then sell the day\u2019s catch and buy better tackle.', W / 2, 334);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 22px Georgia, serif';
  const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('CLICK TO START DAY 1', W / 2, 420);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  // A showcase fish swimming across the title water.
  drawFish(ctx, { color: '#d99a2b', belly: '#f2cf7e', pattern: 'plain' }, 480 + Math.sin(state.time * 0.5) * 160, 560, 120, 1, 0.95);
  drawFish(ctx, { color: '#3f7d4a', belly: '#cfe8b0', pattern: 'bands' }, 900 + Math.cos(state.time * 0.4) * 120, 640, 90, -1, 0.9);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
