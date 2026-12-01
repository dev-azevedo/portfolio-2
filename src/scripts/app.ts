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

document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    // Kill transitions for one frame so every surface flips at once instead of
    // each element easing at its own speed.
    root.classList.add('no-transitions')
    root.dataset.theme = next
    store('theme', next)
    syncThemeButtons()
    syncThemeColor()
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('no-transitions')),
    )
  })
})
syncThemeButtons()

/* -------------------------------------------------------------- locale -- */

document.querySelectorAll<HTMLAnchorElement>('[data-locale-link]').forEach((link) => {
  link.addEventListener('click', () => store('lang', link.dataset.localeLink ?? 'pt-BR'))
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
