type ArtworkJob = {
  element: Element;
  start: (finish: () => void) => void;
};

const pending = new Set<ArtworkJob>();
let active = 0;
let backgroundReady = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let scheduled = false;

function distanceFromViewport(element: Element) {
  const rect = element.getBoundingClientRect();
  const root = element.closest('.app-main')?.getBoundingClientRect();
  const top = Math.max(0, root?.top ?? 0);
  const bottom = Math.min(window.innerHeight, root?.bottom ?? window.innerHeight);
  const vertical = Math.max(0, top - rect.bottom, rect.top - bottom);
  const horizontal = Math.max(0, -rect.right, rect.left - window.innerWidth);
  return vertical + horizontal;
}

function pump() {
  scheduled = false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const limit = connection?.saveData ? 1 : 3;
  if (active >= limit) return;
  const ordered = [...pending].map(job => ({ job, distance: distanceFromViewport(job.element) }))
    .sort((a, b) => a.distance - b.distance);
  for (const { job: next, distance } of ordered) {
    if (active >= limit || (!backgroundReady && distance > 0)) break;
    pending.delete(next);
    active++;
    let finished = false;
    // A stalled request must not block the rest of the shelves indefinitely.
    const timeout = setTimeout(finish, 25000);
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      active--;
      schedulePump();
    }
    next.start(finish);
  }
}

function schedulePump() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(pump);
}

// Load the first viewport first, then work through the remaining Home cards.
// The actual <img> makes the request so its response is available to the browser.
export function queueHomeArtwork(element: Element, start: ArtworkJob['start']) {
  let finishActive: (() => void) | undefined;
  const wrapped = {
    element,
    start: (finish: () => void) => {
      finishActive = finish;
      start(finish);
    },
  };
  pending.add(wrapped);
  if (!backgroundReady && !timer) {
    timer = setTimeout(() => {
      backgroundReady = true;
      timer = undefined;
      schedulePump();
    }, 400);
  }
  schedulePump();
  return () => {
    pending.delete(wrapped);
    finishActive?.();
  };
}
