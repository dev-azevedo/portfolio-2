type Theme = 'light' | 'dark'

const root = document.documentElement
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private mode / blocked storage: the choice just won't persist.
  }
}

function syncThemeColor(): void {
  const color = root.dataset.theme === 'dark' ? '#17151c' : '#fbfafc'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

/* --------------------------------------------------------------- theme -- */

function syncThemeButtons(): void {
  const dark = root.dataset.theme === 'dark'
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    const label = dark ? btn.dataset.labelLight : btn.dataset.labelDark
    if (label) btn.setAttribute('aria-label', label)
  })
}

function applyTheme(next: Theme): void {
  // Kill transitions for one frame so every surface flips at once instead of
  // each element easing at its own speed.
  root.classList.add('no-transitions')
  root.dataset.theme = next
  store('theme', next)
  syncThemeButtons()
  syncThemeColor()
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-transitions')))
}

document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark'

    if (!document.startViewTransition || reducedMotion.matches) {
      applyTheme(next)
      return
    }

    // Origin of the reveal: the pointer, or the button's centre when the
    // click came from the keyboard (clientX/Y are 0 then).
    const rect = btn.getBoundingClientRect()
    const x = event.clientX || rect.left + rect.width / 2
    const y = event.clientY || rect.top + rect.height / 2
    // Radius that reaches the farthest viewport corner from the origin.
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    const transition = document.startViewTransition(() => applyTheme(next))
    transition.ready.then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
  })
})
syncThemeButtons()

/* --------------------------------------------------------------- intro -- */

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

async function runIntro(overlay: HTMLElement): Promise<void> {
  const logo = overlay.querySelector<HTMLElement>('.intro-logo')
  const target = document.querySelector<HTMLElement>('.hd-logo')
  let done = false

  const finish = () => {
    if (done) return
    done = true
    overlay.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    root.classList.remove('intro-play')
    overlay.remove()
  }

  // Any click or key skips straight to the page.
  overlay.addEventListener('click', finish)
  addEventListener('keydown', finish, { once: true })
  if (!logo || !target) return finish()

  try {
    // Measure only once the display font is in, or the landing spot drifts.
    await Promise.race([document.fonts.ready, wait(1000)])

    // 1. Letters rise out of their masks one by one; the dot pops last.
    const chars = [...overlay.querySelectorAll<HTMLElement>('.ch > *')]
    const entrances = chars.map((el, i) =>
      el.animate(
        i === chars.length - 1
          ? [
              { transform: 'scale(0)' },
              { transform: 'scale(1.4)', offset: 0.6 },
              { transform: 'scale(1)' },
            ]
          : [{ transform: 'translateY(110%)' }, { transform: 'none' }],
        { duration: 700, delay: 120 * i, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
      ),
    )
    await Promise.all(entrances.map((a) => a.finished))
    await wait(250)
    if (done) return

    // 2. FLIP: fly and shrink onto the header logo while the backdrop clears.
    const from = logo.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    const scale =
      parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(logo).fontSize)
    const dx = to.left - from.left
    const dy = to.top + to.height / 2 - (from.top + from.height / 2)

    const move = logo.animate(
      [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }],
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
    )
    overlay.animate(
      [{ backgroundColor: getComputedStyle(overlay).backgroundColor }, { backgroundColor: 'transparent' }],
      { duration: 600, delay: 300, easing: 'linear', fill: 'forwards' },
    )
    await move.finished
  } catch {
    // Animations cancelled by a skip reject their promises: nothing to do.
  }
  finish()
}

const introOverlay = document.querySelector<HTMLElement>('[data-intro-overlay]')
if (introOverlay && root.classList.contains('intro-play')) void runIntro(introOverlay)

/* -------------------------------------------------------------- locale -- */

document.querySelectorAll<HTMLAnchorElement>('[data-locale-link]').forEach((link) => {
  link.addEventListener('click', () => {
    store('lang', link.dataset.localeLink ?? 'pt-BR')
    // Read by the next page's inline script (Base.astro): skips the intro,
    // keeps the scroll position and plays the language entrance.
    try {
      sessionStorage.setItem('lang-nav', JSON.stringify({ y: scrollY }))
    } catch {
      // Blocked storage: plain navigation, intro included.
    }
  })
})

// The outgoing page tags the view transition too, so its header snapshot
// gets the same view-transition-name and stays put (global.css).
addEventListener('pageswap', (event) => {
  const vt = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition
  let switching = false
  try {
    switching = sessionStorage.getItem('lang-nav') !== null
  } catch {
    // ignore
  }
  if (vt && switching) vt.types.add('lang')
})

/* ------------------------------------------------------- scroll reveal -- */

const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]')
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        io.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
  )
  revealables.forEach((el) => io.observe(el))
} else {
  revealables.forEach((el) => el.classList.add('is-revealed'))
}

/* ------------------------------------------------------- card entrance -- */

// Once a card has landed, hand it back to its own styles (hover lifts etc.)
// with no entrance transition or delay left on it.
function settleCard(el: HTMLElement): void {
  el.removeAttribute('data-card')
  el.classList.remove('is-revealed')
  el.style.removeProperty('--card-delay')
}

const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')]
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const cardIo = new IntersectionObserver(
    (entries) => {
      // Cards that come into view together cascade in reading order:
      // row by row, then left to right.
      const batch = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement)
        .sort((a, b) => {
          const ra = a.getBoundingClientRect()
          const rb = b.getBoundingClientRect()
          return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left
        })
      batch.forEach((el, i) => {
        cardIo.unobserve(el)
        // Side-sliding project cards come one by one, so a wider gap.
        const delay = Math.min(i, 6) * (el.dataset.card ? 180 : 90)
        el.style.setProperty('--card-delay', `${delay}ms`)
        el.classList.add('is-revealed')
        const done = (event?: TransitionEvent) => {
          if (event && (event.target !== el || event.propertyName !== 'transform')) return
          el.removeEventListener('transitionend', done)
          settleCard(el)
        }
        el.addEventListener('transitionend', done)
        // Safety net: no transitionend when transitions are off (language
        // switch) or the card leaves the DOM.
        setTimeout(done, delay + 1100)
      })
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.12 },
  )
  cards.forEach((el) => cardIo.observe(el))
} else {
  cards.forEach(settleCard)
}

/* --------------------------------------------------------- scroll spy -- */

const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')]
const sections = [
  ...new Set(navLinks.map((link) => link.hash).filter(Boolean)),
].flatMap((hash) => {
  const el = document.querySelector<HTMLElement>(hash)
  return el ? [el] : []
})

if (sections.length && 'IntersectionObserver' in window) {
  const visible = new Map<string, number>()
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) visible.set(entry.target.id, entry.intersectionRatio)
      let best = ''
      let bestRatio = 0
      for (const [id, ratio] of visible) {
        if (ratio > bestRatio) {
          best = id
          bestRatio = ratio
        }
      }
      navLinks.forEach((link) => {
        if (link.hash === `#${best}` && bestRatio > 0) link.setAttribute('aria-current', 'true')
        else link.removeAttribute('aria-current')
      })
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.5, 1] },
  )
  sections.forEach((section) => spy.observe(section))
}

/* ----------------------------------------------------------- nav sheet -- */

const sheet = document.querySelector<HTMLDialogElement>('#nav-sheet')
document.querySelector('[data-nav-open]')?.addEventListener('click', () => sheet?.showModal())
sheet?.querySelectorAll('[data-nav-close], a').forEach((el) => {
  el.addEventListener('click', () => sheet.close())
})
sheet?.addEventListener('click', (event) => {
  if (event.target === sheet) sheet.close()
})
