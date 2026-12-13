// Golden Hour Angler — boot and main loop.
// A 2D canvas fishing game: cast, watch the bobber, hook the bite, play the
// fish on the line, keep the catch, sell it at the shop and buy better tackle.

import { createState, advanceDayClock } from './state.js';
import { drawGame } from './render.js';
import { attachInput, playTestHooks } from './input.js';
import { updateWaiting, updateBite, updateFight, updateParticles } from './fish.js';
import {
  initAudio, setMuted, isMuted,
  soundCast, soundSplash, soundCoin, soundBuy, soundDeny,
  soundCatch, soundSnap, soundReelTick,
} from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createState();
const sfx = {
  init: initAudio,
  cast: soundCast,
  splash: soundSplash,
  coin: soundCoin,
  buy: soundBuy,
  deny: soundDeny,
  toggleMute: () => setMuted(!isMuted()),
  muted: isMuted,
};

// URL staging for the maker's screenshots: ?shot=start|cast|bite|fight|catch|shop|summary
const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'));

attachInput(canvas, state, sfx);
window.__angler = { state, hooks: playTestHooks(state) };

let last = performance.now();
let reelTickT = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  advanceDayClock(state, dt);
  updateParticles(state, dt);

  if (state.screen === 'fish') {
    if (state.phase === 'waiting') updateWaiting(state, dt);
    else if (state.phase === 'bite') updateBite(state, dt);
    else if (state.phase === 'fight') {
      const result = updateFight(state, dt);
      if (result === 'caught') soundCatch();
      else if (result === 'snap') soundSnap();
      if (state.reeling) {
        reelTickT -= dt;
        if (reelTickT <= 0) {
          reelTickT = 0.09;
          soundReelTick();
        }
      }
    }
  }

  drawGame(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
