import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoreCountdown } from '../src/utils/storeCountdown.js';

function setup() {
  let time = 0;
  let id = 0;
  let progress;
  let completions = 0;
  const frames = new Map();
  const clock = createStoreCountdown({
    now: () => time,
    requestFrame: (callback) => { frames.set(++id, callback); return id; },
    cancelFrame: (key) => frames.delete(key),
    onProgress: (value) => { progress = value; },
    onComplete: () => { completions += 1; },
  });
  return {
    clock, frames,
    get progress() { return progress; },
    get completions() { return completions; },
    advance(milliseconds, render = true) {
      time += milliseconds;
      if (render) {
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach((callback) => callback(time));
      }
    },
  };
}

test('countdown and completion remain synchronized at variable frame rates', () => {
  const t = setup();
  t.clock.reset(6000);
  t.clock.resume();
  t.advance(1500);
  assert.equal(t.progress, .75);
  t.advance(4499);
  assert.equal(t.completions, 0);
  t.advance(33);
  assert.equal(t.progress, 0);
  assert.equal(t.completions, 1);
  t.clock.resume();
  t.advance(6000);
  assert.equal(t.completions, 1);
});

test('hidden tabs and interaction pauses retain the exact remaining time', () => {
  const t = setup();
  t.clock.reset(9000);
  t.clock.resume();
  t.advance(3000);
  t.advance(1500, false);
  t.clock.pause();
  assert.equal(t.progress, .5);
  t.advance(60000);
  assert.equal(t.progress, .5);
  assert.equal(t.frames.size, 0);
  t.clock.resume();
  t.advance(4500);
  assert.equal(t.completions, 1);
});

test('a canceled frame cannot consume the next slide or complete it early', () => {
  const t = setup();
  t.clock.reset(9000);
  t.clock.resume();
  const staleFrame = [...t.frames.values()][0];
  t.advance(8000);
  t.clock.reset(6000);
  t.clock.resume();
  staleFrame(20000);
  assert.equal(t.progress, 1);
  assert.equal(t.completions, 0);
  t.advance(3000);
  assert.equal(t.progress, .5);
  t.advance(3000);
  assert.equal(t.completions, 1);
});

test('repeated resume calls never schedule overlapping countdowns', () => {
  const t = setup();
  t.clock.reset(6000);
  t.clock.resume();
  t.clock.resume();
  assert.equal(t.frames.size, 1);
  t.clock.pause();
  t.clock.pause();
  assert.equal(t.frames.size, 0);
  t.clock.resume();
  t.advance(6000);
  assert.equal(t.completions, 1);
});
