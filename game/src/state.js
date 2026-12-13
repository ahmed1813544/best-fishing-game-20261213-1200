// Golden Hour Angler — game state: days, coins, the creel, the day log and the shop.

import { DAY_LENGTH_SEC, RODS, BAITS } from './config.js';

export function createState() {
  return {
    screen: 'title', // title | fish | shop | summary
    phase: 'idle', // idle | waiting | bite | fight | caught  (while screen === 'fish')
    day: 1,
    coins: 15,
    dayClock: 0, // 0..1 across the day
    daySeconds: 0,
    spotId: 'reed',
    rodId: 'bamboo',
    baitId: 'worm',
    ownedRods: ['bamboo'],
    ownedBaits: ['worm'],
    cast: null, // {x, y} bobber position in water
    bobberDip: 0,
    fish: null, // active fish, see fish.js
    biteAt: 0, // seconds until the bite window opens
    biteWindow: 0, // seconds left to hook once biting
    tension: 0,
    reeling: false,
    creel: [], // catches kept this day: {species, kg, value}
    dayLog: [], // every catch of the day, kept or sold
    soldToday: 0,
    bestCatch: null, // {species, kg, value}
    stats: { casts: 0, hooks: 0, catches: 0, snaps: 0, escapes: 0 },
    particles: [],
    ripples: [],
    message: '',
    messageT: 0,
    muted: false,
    time: 0, // global animation clock
    shopTab: 'sell',
  };
}

export function startDay(state) {
  state.dayClock = 0;
  state.daySeconds = 0;
  state.creel = [];
  state.dayLog = [];
  state.soldToday = 0;
  state.phase = 'idle';
  state.cast = null;
  state.fish = null;
  state.tension = 0;
  state.screen = 'fish';
  state.message = 'Day ' + state.day + ' — pick a spot, then click the water to cast.';
  state.messageT = 5;
}

export function dayValue(state) {
  return state.dayLog.reduce((sum, c) => sum + c.value, 0);
}

export function creelValue(state) {
  return state.creel.reduce((sum, c) => sum + c.value, 0);
}

export function addCatch(state, entry) {
  state.creel.push(entry);
  state.dayLog.push(entry);
  state.stats.catches++;
  if (!state.bestCatch || entry.kg > state.bestCatch.kg) state.bestCatch = entry;
}

export function sellCreel(state) {
  const total = creelValue(state);
  state.coins += total;
  state.soldToday += total;
  state.creel = [];
  return total;
}

export function buyRod(state, rodId) {
  const rod = RODS.find((r) => r.id === rodId);
  if (!rod || state.ownedRods.includes(rodId)) return false;
  if (state.coins < rod.price) return false;
  state.coins -= rod.price;
  state.ownedRods.push(rodId);
  state.rodId = rodId;
  return true;
}

export function buyBait(state, baitId) {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait || state.ownedBaits.includes(baitId)) return false;
  if (state.coins < bait.price) return false;
  state.coins -= bait.price;
  state.ownedBaits.push(baitId);
  state.baitId = baitId;
  return true;
}

export function advanceDayClock(state, dt) {
  if (state.screen !== 'fish') return;
  state.daySeconds += dt;
  state.dayClock = Math.min(1, state.daySeconds / DAY_LENGTH_SEC);
  if (state.dayClock >= 1 && state.phase !== 'fight' && state.phase !== 'caught') {
    state.screen = 'summary';
  }
}

export function flashMessage(state, text, seconds) {
  state.message = text;
  state.messageT = seconds || 3.5;
}
