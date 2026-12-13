// Golden Hour Angler — screenshot staging: ?shot= on the page URL poses the game
// in a real state of play for the maker's screenshots. The game itself renders
// every staged frame; nothing is drawn specially for the camera.

import { speciesById, DAY_LENGTH_SEC } from './config.js';
import { startDay, addCatch } from './state.js';
import { startBite, hookFish } from './fish.js';

export function applyShot(state, name) {
  if (!name) return;
  if (name === 'start') return; // title screen, as loaded
  startDay(state);
  if (name === 'cast') {
    state.cast = { x: 720, y: 560 };
    state.phase = 'waiting';
    state.biteAt = 99;
    addCatch(state, { species: 'bluegill', kg: 0.34, value: 5 });
    addCatch(state, { species: 'perch', kg: 0.82, value: 18 });
    state.coins = 38;
    state.dayClock = 0.3;
    state.daySeconds = 0.3 * DAY_LENGTH_SEC;
    state.message = '';
    state.messageT = 0;
    return;
  }
  if (name === 'bite') {
    state.cast = { x: 720, y: 560 };
    state.phase = 'waiting';
    state.biteAt = 0;
    startBite(state);
    state.bobberDip = 0.9;
    addCatch(state, { species: 'bluegill', kg: 0.34, value: 5 });
    state.coins = 20;
    state.dayClock = 0.3;
    state.daySeconds = 0.3 * DAY_LENGTH_SEC;
    state.message = '';
    state.messageT = 0;
    return;
  }
  if (name === 'fight') {
    state.cast = { x: 700, y: 540 };
    state.phase = 'waiting';
    state.biteAt = 0;
    startBite(state);
    hookFish(state);
    state.fish.species = speciesById('bass');
    state.fish.kg = 1.94;
    state.fish.value = 58;
    state.fish.stamina = 54;
    state.fish.run = false;
    state.fish.runT = 99;
    state.tension = 45;
    state.reeling = true;
    addCatch(state, { species: 'bluegill', kg: 0.34, value: 5 });
    addCatch(state, { species: 'perch', kg: 0.82, value: 18 });
    state.coins = 38;
    state.dayClock = 0.78;
    state.daySeconds = 0.78 * DAY_LENGTH_SEC;
    state.message = '';
    state.messageT = 0;
    return;
  }
  if (name === 'catch') {
    const entry = { species: 'koi', kg: 2.41, value: 108 };
    state.caughtEntry = entry;
    state.phase = 'caught';
    state.coins = 15;
    state.dayClock = 0.8;
    state.daySeconds = 0.8 * DAY_LENGTH_SEC;
    state.message = '';
    state.messageT = 0;
    return;
  }
  if (name === 'shop') {
    state.coins = 96;
    addCatch(state, { species: 'bluegill', kg: 0.34, value: 5 });
    addCatch(state, { species: 'perch', kg: 0.82, value: 18 });
    addCatch(state, { species: 'carp', kg: 1.65, value: 26 });
    state.screen = 'shop';
    state.dayClock = 0.55;
    state.daySeconds = 0.55 * DAY_LENGTH_SEC;
    state.message = '';
    state.messageT = 0;
    return;
  }
  if (name === 'summary') {
    addCatch(state, { species: 'bluegill', kg: 0.34, value: 5 });
    addCatch(state, { species: 'perch', kg: 0.82, value: 18 });
    addCatch(state, { species: 'bass', kg: 1.94, value: 58 });
    addCatch(state, { species: 'koi', kg: 2.41, value: 108 });
    state.screen = 'summary';
    state.message = '';
    state.messageT = 0;
  }
}
