// Golden Hour Angler — fish behaviour: what bites, how it fights, when it is caught.
// The catch is won by reading the fish, not by mashing: reel while it rests,
// ease off while it runs, and keep the line tension out of the red.

import { SPECIES, SPOTS, rodOf, spotOf, timeFor } from './config.js';
import { flashMessage } from './state.js';

export function rand(a, b) { return a + Math.random() * (b - a); }

export function pickSpecies(state) {
  const spot = spotOf(state);
  const time = timeFor(state.dayClock);
  const baitId = state.baitId;
  const pool = SPECIES.filter((s) => s.spots.includes(spot.id) && s.times.includes(time.id));
  if (pool.length === 0) return SPECIES[0];
  const weighted = pool.map((s) => {
    let w = s.rarity === 'Rare' ? 0.5 : s.rarity === 'Uncommon' ? 1 : 2;
    if (s.baits.includes(baitId)) w *= 2.2;
    return { s, w };
  });
  const total = weighted.reduce((sum, e) => sum + e.w, 0);
  let roll = Math.random() * total;
  for (const e of weighted) { roll -= e.w; if (roll <= 0) return e.s; }
  return weighted[weighted.length - 1].s;
}

export function rollWeight(species, spot) {
  const depthBoost = spot.depthFactor;
  const kg = species.minKg + Math.random() * (species.maxKg - species.minKg) * Math.min(1.4, depthBoost);
  return Math.round(kg * 100) / 100;
}

export function startBite(state) {
  const species = pickSpecies(state);
  const spot = spotOf(state);
  const kg = rollWeight(species, spot);
  const value = Math.max(1, Math.round(kg * species.valuePerKg));
  state.fish = {
    species, kg, value,
    stamina: 100,
    maxStamina: 100,
    x: state.cast.x,
    y: state.cast.y + 26,
    vx: 0, vy: 0,
    run: false,
    runT: 0,
    dist: 0,
    splashT: 0,
  };
  state.phase = 'bite';
  state.biteWindow = 1.25;
  state.bobberDip = 1;
}

export function hookFish(state) {
  if (state.phase !== 'bite') return false;
  state.phase = 'fight';
  state.stats.hooks++;
  state.bobberDip = 0;
  state.tension = 18;
  const f = state.fish;
  // The fight is played on the line: `line` is how much line the fish has out,
  // `lat` is its sideways wander off the cast bearing. Both drive the drawing.
  f.angle = Math.atan2(f.y - 330, f.x - 150);
  f.line = Math.hypot(f.x - 150, f.y - 330);
  f.lat = 0;
  f.runT = rand(0.5, 1.4);
  addRipple(state, state.cast.x, state.cast.y, 26);
  return true;
}

export function loseBite(state) {
  state.phase = 'waiting';
  state.fish = null;
  state.bobberDip = 0;
  state.biteAt = rand(2.5, 6);
  flashMessage(state, 'Too slow — it stole the bait and swam off.', 3);
}

export function updateWaiting(state, dt) {
  state.biteAt -= dt;
  if (state.biteAt <= 0) startBite(state);
}

export function updateBite(state, dt) {
  state.biteWindow -= dt;
  state.bobberDip = 0.6 + 0.4 * Math.sin(state.time * 22);
  if (state.biteWindow <= 0) loseBite(state);
}

export function updateFight(state, dt) {
  const f = state.fish;
  const rod = rodOf(state);
  f.runT -= dt;
  if (f.runT <= 0) {
    f.run = !f.run && Math.random() < 0.55 + f.species.fight * 0.4;
    f.runT = f.run ? rand(0.5, 1.3) : rand(0.7, 1.8);
  }
  // The fish works the line: reeling pulls line in, a run strips it back out.
  if (state.reeling) {
    f.line = Math.max(46, f.line - rod.reel * dt * (f.run ? 0.45 : 1));
    f.stamina -= dt * (f.run ? 7 : 16) * (0.7 + f.species.fight * 0.6);
    state.tension += dt * (f.run ? 34 : 11) * (0.6 + f.species.fight * 0.7);
  } else {
    state.tension -= dt * 34;
    f.stamina = Math.min(100, f.stamina + dt * 3);
    f.line += dt * (f.run ? 58 : 6);
  }
  // Sideways wander, wider while running.
  f.lat += (Math.sin(state.time * 1.7 + f.kg * 13) * (f.run ? 90 : 42) - f.lat) * Math.min(1, dt * 1.6);
  // Draw position follows the line: rod tip (150, 330) out along the cast bearing.
  const ca = Math.cos(f.angle);
  const sa = Math.sin(f.angle);
  f.x = 150 + ca * f.line - sa * f.lat;
  f.y = 330 + sa * f.line + ca * f.lat;
  f.y = Math.max(452, Math.min(760, f.y));
  f.x = Math.max(230, Math.min(1250, f.x));
  state.tension = Math.max(0, Math.min(120, state.tension));
  f.splashT -= dt;
  if (f.run && f.splashT <= 0) {
    addSplash(state, f.x, f.y - 10);
    f.splashT = 0.22;
  }
  if (state.tension >= 100) return snapLine(state);
  if (f.line > 950) return fishEscapes(state);
  if (f.stamina <= 0) return landFish(state);
  return null;
}

export function snapLine(state) {
  state.stats.snaps++;
  addSplash(state, state.fish.x, state.fish.y);
  state.fish = null;
  state.phase = 'idle';
  state.cast = null;
  state.tension = 0;
  state.reeling = false;
  flashMessage(state, 'SNAP! The line broke — too much tension.', 3.5);
  return 'snap';
}

export function fishEscapes(state) {
  state.stats.escapes++;
  state.fish = null;
  state.phase = 'idle';
  state.cast = null;
  state.tension = 0;
  state.reeling = false;
  flashMessage(state, 'It ran too far and slipped the hook.', 3.5);
  return 'escape';
}

export function landFish(state) {
  const entry = { species: state.fish.species.id, kg: state.fish.kg, value: state.fish.value };
  state.phase = 'caught';
  state.caughtEntry = entry;
  state.tension = 0;
  state.reeling = false;
  state.fish = null;
  return 'caught';
}

export function addRipple(state, x, y, r) {
  state.ripples.push({ x, y, r: r || 8, max: (r || 8) + 34, a: 0.8 });
  if (state.ripples.length > 24) state.ripples.shift();
}

export function addSplash(state, x, y) {
  for (let i = 0; i < 10; i++) {
    state.particles.push({
      x, y,
      vx: rand(-70, 70), vy: rand(-160, -30),
      life: rand(0.3, 0.7), maxLife: 0.7,
      size: rand(2, 5),
    });
  }
  addRipple(state, x, y, 10);
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) {
    r.r += 46 * dt;
    r.a -= 0.55 * dt;
  }
  state.ripples = state.ripples.filter((r) => r.a > 0 && r.r < r.max);
}

export function waterBounds() {
  // The fishable water on a 1280x800 canvas.
  return { x0: 210, y0: 430, x1: 1260, y1: 780 };
}
