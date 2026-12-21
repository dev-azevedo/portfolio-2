/**
 * Smooth scroll for in-page links. The browser's own (scroll-behavior) picks
 * its speed and feels abrupt over long distances; this one starts and lands
 * softly, takes longer the farther it goes, and gives way as soon as the
 * visitor scrolls.
 */
const MIN_MS = 500
const MAX_MS = 1200
const MAX_FRAME_MS = 32
/** Input that takes the scroll back from the animation. */
const TAKEOVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Sent on window when a glide lands or is interrupted. */
export const GLIDE_END = 'glideend'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let stopCurrent: (() => void) | null = null

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** Read every frame: images loading on the way can move the section. */
function destination(target: Element): number {
  const root = document.documentElement
  const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
  const top = target.getBoundingClientRect().top + scrollY - offset
  return Math.max(0, Math.min(top, root.scrollHeight - innerHeight))
}

function glideTo(target: Element, hash: string): void {
  stopCurrent?.()
  const from = scrollY
  const distance = Math.abs(destination(target) - from)
  const duration = Math.min(MAX_MS, MIN_MS + distance * 0.18)
  let last = performance.now()
  let elapsed = 0
  let frame = 0

  const finish = () => {
    cancelAnimationFrame(frame)
    TAKEOVER.forEach((type) => removeEventListener(type, interrupt))
    stopCurrent = null
  }
  const interrupt = () => {
    finish()
    if (location.hash !== hash) history.pushState(null, '', hash)
    dispatchEvent(new Event(GLIDE_END))
  }
  const tick = (now: number) => {
    // A stalled frame delays the glide instead of making it leap.
    elapsed += Math.min(MAX_FRAME_MS, Math.max(0, now - last))
    last = now
    const t = Math.min(1, elapsed / duration)
    scrollTo({ top: from + (destination(target) - from) * ease(t), behavior: 'instant' })
    if (t < 1) {
      frame = requestAnimationFrame(tick)
      return
    }
    finish()
    // A real fragment navigation, already in place: updates the URL and moves
    // the keyboard's starting point to the section.
    if (location.hash === hash) location.replace(hash)
    else location.hash = hash
    dispatchEvent(new Event(GLIDE_END))
  }

  stopCurrent = finish
  TAKEOVER.forEach((type) => addEventListener(type, interrupt, { passive: true }))
  frame = requestAnimationFrame(tick)
}

/** On document, so it survives the in-place language swap. */
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || reducedMotion.matches) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  // The skip link jumps: whoever uses it wants to be there already.
  if (!link || link.classList.contains('skip-link')) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  event.preventDefault()
  glideTo(target, link.hash)
})
