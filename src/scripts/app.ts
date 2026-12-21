import { REPLAY_KEY, logoHome, logoToScreen, orbitDot, runIntro } from './intro'
import { mountBottomNav } from './bottom-nav'
import { GLIDE_END } from './glide'
import { observe, onPage, remount } from './page'

import { yearsSince } from '@/data/profile'

type Theme = 'light' | 'dark'

const root = document.documentElement
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
/** Kept across language swaps (app.ts never replaces it). */
const introOverlay = document.querySelector<HTMLElement>('[data-intro-overlay]')

/** Set by the inline script in Base.astro. */
const langHooks = window as Window & {
  __langPrepare?: () => void
  __langEnter?: (base: number) => void
}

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

onPage(() => {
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
})

/* --------------------------------------------------------------- intro -- */

if (introOverlay && root.classList.contains('intro-play')) void runIntro(introOverlay)

// "Replay intro" (header and menu): reload at the top; intro.ts reads the
// flag and plays the full version even for returning visitors.
onPage(() => {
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
})

/* -------------------------------------------------------------- locale -- */

/*
 * With motion allowed the switch never leaves the page: the other language
 * is fetched while the logo flies to full screen, swapped in under it while
 * the dot circles, and revealed as the logo flies home (intro.ts). Without
 * motion, or if the fetch fails, it is a plain navigation, with the entrance
 * from Base.astro on the next page.
 */

const fetched = new Map<string, Promise<Document>>()

function fetchPage(href: string): Promise<Document> {
  let page = fetched.get(href)
  if (!page) {
    page = fetch(href, { credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((html) => new DOMParser().parseFromString(html, 'text/html'))
    page.catch(() => fetched.delete(href))
    fetched.set(href, page)
  }
  return page
}

/** Head tags that differ per language. */
const HEAD_TAGS = [
  'meta[name="description"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'link[rel="canonical"]',
  'link[rel="alternate"]',
  'script[type="application/ld+json"]',
].join(', ')

/** Body children that outlive a swap: the overlay doing the animation, the
    running scripts, and the dev toolbar. */
const KEEP = '[data-intro-overlay], script, astro-dev-toolbar'

/** Path the content on screen belongs to (popstate compares against it). */
let shownPath = location.pathname

function swapIn(next: Document, href: string): void {
  const y = scrollY
  root.lang = next.documentElement.lang
  document.title = next.title
  document.head.querySelectorAll(HEAD_TAGS).forEach((el) => el.remove())
  next.head.querySelectorAll(HEAD_TAGS).forEach((el) => document.head.append(document.importNode(el, true)))

  ;[...document.body.children].forEach((el) => {
    if (!el.matches(KEEP)) el.remove()
  })
  const before = [...document.body.children].find((el) => el.tagName === 'SCRIPT') ?? null
  for (const el of next.body.children) {
    if (el.matches(KEEP)) continue
    const node = document.importNode(el, true)
    // Already running from the first load; parsed copies would not run anyway.
    node.querySelectorAll('script:not([type="application/ld+json"])').forEach((s) => s.remove())
    document.body.insertBefore(node, before)
  }

  history.pushState(null, '', href)
  shownPath = location.pathname
  scrollTo({ top: y, behavior: 'instant' })
}

let switching = false

async function switchInPlace(href: string, overlay: HTMLElement): Promise<void> {
  switching = true
  const page = fetchPage(href)
  if (!(await logoToScreen(overlay))) {
    location.assign(href)
    return
  }
  const orbit = orbitDot(overlay)
  let next: Document
  try {
    next = await page
  } catch {
    // The overlay stays up and covers the navigation.
    location.assign(href)
    return
  }
  swapIn(next, href)
  langHooks.__langPrepare?.()
  remount()
  await orbit
  await logoHome(overlay, () => langHooks.__langEnter?.(0))
  switching = false
}

onPage((signal) => {
  document.querySelectorAll<HTMLAnchorElement>('[data-locale-link]').forEach((link) => {
    const next = link.dataset.localeLink ?? 'pt-BR'
    const inPlace = () => !!introOverlay && !reducedMotion.matches && next !== root.lang
    // Most of the fetch happens before the click.
    const warm = () => {
      if (inPlace()) void fetchPage(link.href).catch(() => {})
    }
    link.addEventListener('pointerenter', warm, { signal })
    link.addEventListener('focus', warm, { signal })

    link.addEventListener('click', (event) => {
      store('lang', next)
      const newTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (inPlace() && !newTab) {
        event.preventDefault()
        if (!switching) void switchInPlace(link.href, introOverlay!)
        return
      }
      // Read by the next page's inline script (Base.astro): skips the intro,
      // keeps the scroll position and plays the language entrance.
      try {
        sessionStorage.setItem('lang-nav', JSON.stringify({ y: scrollY }))
      } catch {
        // Blocked storage: plain navigation, intro included.
      }
    })
  })
})

// Back/forward across a swap: the content belongs to the other URL, so load
// it for real. Hash-only steps (nav links) stay on the same path.
addEventListener('popstate', () => {
  if (location.pathname !== shownPath) location.reload()
})

// The outgoing page tags the view transition too, so its header snapshot
// gets the same view-transition-name and stays put (global.css).
addEventListener('pageswap', (event) => {
  const vt = (event as Event & { viewTransition?: ViewTransition | null }).viewTransition
  let tagged = false
  try {
    tagged = sessionStorage.getItem('lang-nav') !== null
  } catch {
    // ignore
  }
  if (vt && tagged) vt.types.add('lang')
})

/* ------------------------------------------------------- scroll reveal -- */

onPage((signal) => {
  const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]')
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const io = observe(
      new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            entry.target.classList.add('is-revealed')
            io.unobserve(entry.target)
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
      ),
      signal,
    )
    revealables.forEach((el) => io.observe(el))
  } else {
    revealables.forEach((el) => el.classList.add('is-revealed'))
  }
})

/* ------------------------------------------------------- card entrance -- */

// Once a card has landed, hand it back to its own styles (hover lifts etc.)
// with no entrance transition or delay left on it.
function settleCard(el: HTMLElement): void {
  el.removeAttribute('data-card')
  el.classList.remove('is-revealed')
  el.style.removeProperty('--card-delay')
}

onPage((signal) => {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-card]')]
  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    cards.forEach(settleCard)
    return
  }
  const cardIo = observe(
    new IntersectionObserver(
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
    ),
    signal,
  )
  cards.forEach((el) => cardIo.observe(el))
})

/* --------------------------------------------------------- scroll spy -- */

onPage((signal) => {
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')]
  const sections = [
    ...new Set(navLinks.map((link) => link.hash).filter(Boolean)),
  ].flatMap((hash) => {
    const el = document.querySelector<HTMLElement>(hash)
    return el ? [el] : []
  })

  const navPill = document.querySelector<HTMLElement>('[data-nav-pill]')
  const deskLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav [data-nav-link]')]
  const bottomNav = mountBottomNav(signal)
  // While a nav click scrolls the page, the pill stays on the clicked item
  // instead of hopping across every section on the way.
  let navLocked = false
  let releaseLock: (() => void) | undefined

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
    bottomNav?.setCurrent(hash)
  }

  ;[...deskLinks, ...(bottomNav?.links ?? [])].forEach((link) => {
    link.addEventListener('click', () => {
      setCurrent(link.hash)
      releaseLock?.() // a second click outlives the first one's timer
      navLocked = true
      // A glide moves in steps and may fire scrollend on each one.
      const landed = reducedMotion.matches ? 'scrollend' : GLIDE_END
      const unlock = () => {
        clearTimeout(timer)
        releaseLock = undefined
        navLocked = false
        removeEventListener(landed, unlock)
      }
      releaseLock = unlock
      addEventListener(landed, unlock, { signal })
      const timer = setTimeout(unlock, 2500) // neither event came (old browsers, already there)
    })
  })
  addEventListener('resize', () => placePill(true), { signal })
  void document.fonts.ready.then(() => {
    if (!signal.aborted) placePill(true)
  })

  if (sections.length && 'IntersectionObserver' in window) {
    const visible = new Map<string, number>()
    const spy = observe(
      new IntersectionObserver(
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
      ),
      signal,
    )
    sections.forEach((section) => spy.observe(section))
  }
})

/* ----------------------------------------------------------- nav sheet -- */

onPage(() => {
  const sheet = document.querySelector<HTMLDialogElement>('#nav-sheet')
  document.querySelector('[data-nav-open]')?.addEventListener('click', () => sheet?.showModal())
  sheet?.querySelectorAll('[data-nav-close], a').forEach((el) => {
    el.addEventListener('click', () => sheet.close())
  })
  sheet?.addEventListener('click', (event) => {
    if (event.target === sheet) sheet.close()
  })
})

/* ---------------------------------------------------- counted years -- */

// The build wrote the count on deploy day; recount so it stays current.
onPage(() => {
  document.querySelectorAll<HTMLElement>('[data-since]').forEach((el) => {
    el.textContent = String(yearsSince(el.dataset.since!))
  })
})
