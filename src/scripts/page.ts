/**
 * Page lifecycle for the in-place language switch (app.ts swaps the body
 * without navigating). Every script that binds to the page's markup does it
 * in onPage(); after a swap, remount() aborts the old signal (observers,
 * loops and window listeners hang off it) and runs every mount again on the
 * new markup.
 *
 * The state lives on globalThis: Astro may inline a small script with its
 * own copy of this module, and all copies must share one list.
 */
type Mount = (signal: AbortSignal) => void

interface Store {
  mounts: Mount[]
  ctrl: AbortController
}

const g = globalThis as typeof globalThis & { __page?: Store }
const store: Store = (g.__page ??= { mounts: [], ctrl: new AbortController() })

/** Runs `mount` now and again after every swap. */
export function onPage(mount: Mount): void {
  store.mounts.push(mount)
  mount(store.ctrl.signal)
}

export function remount(): void {
  store.ctrl.abort()
  store.ctrl = new AbortController()
  for (const mount of store.mounts) mount(store.ctrl.signal)
}

/** Disconnects an observer when the page it watches is swapped out. */
export function observe<T extends { disconnect(): void }>(observer: T, signal: AbortSignal): T {
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
  return observer
}
