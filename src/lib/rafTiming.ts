/** rAF-synced delay — waits until `ms` have elapsed using requestAnimationFrame. */
export function rafDelay(ms: number, signal?: { cancelled: boolean }): Promise<void> {
  return new Promise((resolve) => {
    if (ms <= 0) {
      resolve();
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      if (signal?.cancelled) {
        resolve();
        return;
      }
      if (now - start >= ms) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** rAF-synced countdown that fires `onTick` once per whole second. */
export function rafCountdown(
  seconds: number,
  onTick: (remaining: number) => void,
  signal?: { cancelled: boolean },
): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    let lastShown = seconds;
    onTick(seconds);

    const tick = (now: number) => {
      if (signal?.cancelled) {
        resolve();
        return;
      }
      const elapsed = now - start;
      const remaining = Math.max(0, seconds - Math.floor(elapsed / 1000));
      if (remaining !== lastShown) {
        lastShown = remaining;
        onTick(remaining);
      }
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
