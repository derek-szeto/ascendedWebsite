// The slide and its progress line share one clock. Pause/resume preserves time,
// and canceled frames cannot advance a later slide.
export function createStoreCountdown({ onProgress, onComplete, now = () => performance.now(), requestFrame = (callback) => requestAnimationFrame(callback), cancelFrame = (id) => cancelAnimationFrame(id) }) {
  let duration = 1;
  let remaining = 1;
  let lastTime = 0;
  let frame;
  let running = false;
  let completed = false;
  let generation = 0;

  function update(time) {
    remaining = Math.max(0, remaining - Math.max(0, time - lastTime));
    lastTime = time;
    onProgress(remaining / duration);
  }

  function pause() {
    if (running) update(now());
    running = false;
    generation += 1;
    if (frame !== undefined) cancelFrame(frame);
    frame = undefined;
  }

  function resume() {
    if (running || completed) return;
    running = true;
    lastTime = now();
    const version = ++generation;
    const tick = (time) => {
      if (!running || version !== generation) return;
      update(time);
      if (remaining === 0) {
        running = false;
        completed = true;
        frame = undefined;
        onComplete();
        return;
      }
      frame = requestFrame(tick);
    };
    frame = requestFrame(tick);
  }

  function reset(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds <= 0) throw new RangeError('Slide duration must be positive');
    pause();
    duration = milliseconds;
    remaining = milliseconds;
    completed = false;
    onProgress(1);
  }

  return { pause, resume, reset };
}
