// Golden Hour Angler — input: mouse and keyboard, mapped onto the 1280x800 canvas.
// Click the water to cast, click (or Space) to hook on the bite, hold to reel.
// B opens the shop, 1/2/3 change spot, M mutes, Esc closes overlays.

import { SPOTS, RODS, BAITS, rodOf, spotOf } from './config.js';
import { startDay, sellCreel, buyRod, buyBait, flashMessage, addCatch } from './state.js';
import { hookFish, startBite, addRipple, waterBounds, rand } from './fish.js';
import { soundCast, soundSplash, soundCoin, soundBuy, soundDeny, soundPlip } from './audio.js';

export function attachInput(canvas, state, sfx) {
  const toGame = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (1280 / rect.width),
      y: (e.clientY - rect.top) * (800 / rect.height),
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    sfx.init();
    const p = toGame(e);
    onPress(state, p.x, p.y, sfx);
  });
  canvas.addEventListener('pointerup', () => {
    state.reeling = false;
  });
  canvas.addEventListener('pointerleave', () => {
    state.reeling = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') {
      e.preventDefault();
      sfx.init();
      onSpace(state, sfx);
    } else if (e.code === 'KeyB') {
      toggleShop(state);
    } else if (e.code === 'KeyM') {
      sfx.toggleMute();
      flashMessage(state, sfx.muted() ? 'Sound off' : 'Sound on', 1.5);
    } else if (e.code === 'Escape') {
      if (state.screen === 'shop') state.screen = 'fish';
      else if (state.phase === 'caught') dismissCaught(state);
    } else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
      const idx = Number(e.code.slice(-1)) - 1;
      if (state.screen === 'fish' && SPOTS[idx]) changeSpot(state, SPOTS[idx].id);
    }
  });
}

function toggleShop(state) {
  if (state.screen === 'shop') state.screen = 'fish';
  else if (state.screen === 'fish' && state.phase !== 'fight') state.screen = 'shop';
}

export function changeSpot(state, spotId) {
  if (state.spotId === spotId) return;
  state.spotId = spotId;
  state.phase = 'idle';
  state.cast = null;
  state.fish = null;
  state.tension = 0;
  flashMessage(state, 'Moved to ' + spotOf(state).name + ' — ' + spotOf(state).blurb, 3.5);
}

function onSpace(state, sfx) {
  if (state.screen === 'title') { startDay(state); return; }
  if (state.screen === 'summary') { state.day++; startDay(state); return; }
  if (state.screen === 'shop') return;
  if (state.phase === 'caught') { dismissCaught(state); return; }
  if (state.phase === 'bite') { hookFish(state); sfx.splash(); return; }
  if (state.phase === 'fight') { state.reeling = true; return; }
  if (state.phase === 'idle') { castAt(state, 640, 560, sfx); return; }
}

function onPress(state, x, y, sfx) {
  if (state.screen === 'title') { startDay(state); return; }
  if (state.screen === 'summary') {
    if (x > 510 && x < 770 && y > 602 && y < 642) { state.day++; startDay(state); }
    return;
  }
  if (state.screen === 'shop') { onShopPress(state, x, y, sfx); return; }
  // Shop button in the top bar.
  if (x >= 1130 && x <= 1264 && y >= 7 && y <= 39) { toggleShop(state); return; }
  // Spot tabs.
  for (let i = 0; i < SPOTS.length; i++) {
    if (x >= 16 + i * 132 && x <= 16 + i * 132 + 122 && y >= 58 && y <= 88) {
      changeSpot(state, SPOTS[i].id);
      return;
    }
  }
  if (state.phase === 'caught') { dismissCaught(state); return; }
  if (state.phase === 'bite') { hookFish(state); sfx.splash(); return; }
  if (state.phase === 'fight') { state.reeling = true; return; }
  if (state.phase === 'idle' || state.phase === 'waiting') {
    castAt(state, x, y, sfx);
    return;
  }
}

export function castAt(state, x, y, sfx) {
  if (state.phase !== 'idle' && state.phase !== 'waiting') return;
  const wb = waterBounds();
  const rod = rodOf(state);
  // Casts land in the water, at most as far as the rod reaches.
  const maxX = 210 + (wb.x1 - 210) * rod.cast;
  const cx = Math.max(wb.x0 + 30, Math.min(maxX, x));
  const cy = Math.max(wb.y0 + 20, Math.min(wb.y1 - 30, Math.max(y, wb.y0 + 20)));
  state.cast = { x: cx, y: cy };
  state.phase = 'waiting';
  state.biteAt = rand(2.5, 6) * spotOf(state).biteSpeed * (state.baitId === 'worm' ? 1 : 0.8);
  state.stats.casts++;
  addRipple(state, cx, cy, 8);
  sfx.cast();
  flashMessage(state, 'Line out at ' + spotOf(state).name + ' — watch the bobber…', 2.5);
}

export function dismissCaught(state) {
  if (state.caughtEntry) {
    // The catch is counted when the card is dismissed.
    const e = state.caughtEntry;
    state.caughtEntry = null;
    addCatch(state, e);
    state.phase = 'idle';
    state.cast = null;
    flashMessage(state, 'Kept a ' + e.kg.toFixed(2) + ' kg catch — worth $' + e.value + '.', 3);
  }
}

function onShopPress(state, x, y, sfx) {
  const sx = 260;
  const sy = 120;
  // Sell button.
  if (x >= sx + 40 && x <= sx + 260 && y >= sy + 96 && y <= sy + 136) {
    if (state.creel.length === 0) { sfx.deny(); return; }
    const total = sellCreel(state);
    sfx.coin();
    flashMessage(state, 'Sold the creel for $' + total + '.', 3);
    return;
  }
  // Rod rows.
  RODS.forEach((r, i) => {
    const ry = sy + 192 + i * 62;
    if (x >= sx + 40 && x <= sx + 720 && y >= ry && y <= ry + 52) {
      if (state.ownedRods.includes(r.id)) {
        state.rodId = r.id;
        sfx.buy();
        flashMessage(state, r.name + ' in hand.', 2);
      } else if (buyRod(state, r.id)) {
        sfx.buy();
        flashMessage(state, 'Bought the ' + r.name + ' for $' + r.price + '.', 3);
      } else {
        sfx.deny();
        flashMessage(state, 'Not enough coins for the ' + r.name + ' yet.', 2.5);
      }
    }
  });
  // Bait tiles.
  const by = sy + 192 + 3 * 62 + 16;
  BAITS.forEach((b, i) => {
    const bx = sx + 40 + i * 172;
    if (x >= bx && x <= bx + 162 && y >= by + 14 && y <= by + 88) {
      if (state.ownedBaits.includes(b.id)) {
        state.baitId = b.id;
        sfx.buy();
        flashMessage(state, b.name + ' on the hook.', 2);
      } else if (buyBait(state, b.id)) {
        sfx.buy();
        flashMessage(state, 'Bought ' + b.name + ' for $' + b.price + '.', 3);
      } else {
        sfx.deny();
        flashMessage(state, 'Not enough coins for ' + b.name + ' yet.', 2.5);
      }
    }
  });
}

export function playTestHooks(state) {
  // Exposed for automated play-testing only: force a bite right now.
  return {
    forceBite() {
      if (state.phase === 'waiting' && state.cast) startBite(state);
    },
  };
}
