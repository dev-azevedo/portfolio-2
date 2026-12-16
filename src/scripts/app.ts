import { REPLAY_KEY, runIntro } from './intro'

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

const introOverlay = document.querySelector<HTMLElement>('[data-intro-overlay]')
if (introOverlay && root.classList.contains('intro-play')) void runIntro(introOverlay)

// "Replay intro" (header and menu): reload at the top; intro.ts reads the
// flag and plays the full version even for returning visitors.
document.querySelectorAll<HTMLButtonElement>('[data-intro-replay]').forEach((btn) => {
  btn.addEventListener('click', () => {
    try {
      sessionStorage.setItem(REPLAY_KEY, '1')
    } catch {
      // Blocked storage: the reload plays the short version.
    }
    scrollTo({ top: 0, behavior: 'instant' })
    location.reload()
  })
})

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

const navPill = document.querySelector<HTMLElement>('[data-nav-pill]')
const deskLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav [data-nav-link]')]
// While a nav click scrolls the page, the pill stays on the clicked item
// instead of hopping across every section on the way.
let navLocked = false

function placePill(jump = false): void {
  if (!navPill) return
  const link = deskLinks.find((l) => l.getAttribute('aria-current') === 'true')
  if (!link || !link.offsetWidth) {
    navPill.classList.remove('on')
    return
  }
  // Coming from hidden, appear in place rather than slide in from the left.
  const appear = jump || !navPill.classList.contains('on')
  navPill.classList.toggle('jump', appear)
  navPill.style.setProperty('--pill-x', `${link.offsetLeft}px`)
  navPill.style.setProperty('--pill-w', `${link.offsetWidth}px`)
  if (appear) void navPill.offsetWidth
  navPill.classList.add('on')
  if (appear) requestAnimationFrame(() => navPill.classList.remove('jump'))
}

function setCurrent(hash: string): void {
  navLinks.forEach((link) => {
    if (hash && link.hash === hash) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  })
  placePill()
}

deskLinks.forEach((link) => {
  link.addEventListener('click', () => {
    setCurrent(link.hash)
    navLocked = true
    const unlock = () => {
      navLocked = false
      removeEventListener('scrollend', unlock)
    }
    addEventListener('scrollend', unlock)
    setTimeout(unlock, 1500) // no scrollend (old browsers, already there)
  })
})
addEventListener('resize', () => placePill(true))
void document.fonts.ready.then(() => placePill(true))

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
      if (navLocked) return
      setCurrent(bestRatio > 0 ? `#${best}` : '')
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
