/**
 * Skills wheel: the skills of one group sit on a ring that turns one step at a
 * time. After the last one they fold into the centre and the next group opens.
 * All skills are in the markup (Skills.astro); this only moves them.
 */

import { observe, onPage } from './page'

const STEP = 1200 // Time each skill holds the top, its turn included.
const TURN = 550 // One step of the ring.
const OPEN = 800 // Skills leave the centre.
const CLOSE = 450 // Skills fold back into it.

interface Tween {
  elapsed: number
  duration: number
  update: (progress: number) => void
  done?: () => void
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const easeOut = (t: number) => 1 - (1 - t) ** 4
const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function setupReveal(slot: HTMLElement, alt: HTMLElement): void {
  // Hovering a tile reveals its opposite-theme copy from where the pointer
  // came in. CSS runs the animation (TechChip.astro); this sets its origin.
  slot.addEventListener('pointerenter', (event) => {
    // Already open or still closing: keep the origin, or the circle jumps.
    if (parseFloat(getComputedStyle(alt).getPropertyValue('--reveal-r')) > 0) return

    const rect = alt.getBoundingClientRect()
    // Back to the tile's own pixels: the ring scales it.
    const ratio = alt.offsetWidth / rect.width
    const width = alt.offsetWidth
    const height = alt.offsetHeight
    const x = (event.clientX - rect.left) * ratio
    const y = (event.clientY - rect.top) * ratio
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
    alt.style.setProperty('--reveal-x', `${x}px`)
    alt.style.setProperty('--reveal-y', `${y}px`)
    alt.style.setProperty('--reveal-reach', `${Math.ceil(reach)}px`)
  })
}

function setupWheel(wheel: HTMLElement, signal: AbortSignal): void {
  const stage = wheel.querySelector<HTMLElement>('[data-stage]')!
  const center = wheel.querySelector<HTMLElement>('[data-center]')!
  const groupLabel = wheel.querySelector<HTMLElement>('[data-center-group]')!
  const nameLabel = wheel.querySelector<HTMLElement>('[data-center-name]')!
  const tabList = wheel.querySelector<HTMLElement>('[data-tabs]')!
  const playButton = wheel.querySelector<HTMLButtonElement>('[data-play]')!
  const tabs = [...wheel.querySelectorAll<HTMLButtonElement>('[data-tab]')]
  const bars = tabs.map((tab) => tab.querySelector<HTMLElement>('[data-bar]')!)
  const groups = [...wheel.querySelectorAll<HTMLElement>('[data-skill-group]')].map((el) => ({
    el,
    label: el.dataset.label ?? '',
    items: [...el.querySelectorAll<HTMLElement>('[data-item]')].map((item) => ({
      el: item,
      name: item.dataset.name ?? '',
      alt: item.querySelector<HTMLElement>('.slot-alt')!,
    })),
  }))

  let group = 0
  let step = 0
  let position = 0 // Skill at the top; fractional while the ring turns.
  let spread = 0 // 0 = folded into the centre, 1 = open.
  let clock = 0 // Time already spent on the current skill.
  let tween: Tween | null = null
  let paused = reducedMotion.matches
  let hovering = false
  let focused = false
  let frame = 0
  let lastTime = 0

  const items = () => groups[group]!.items

  function animate(duration: number, update: Tween['update'], done?: Tween['done']): void {
    tween = { elapsed: 0, duration: reducedMotion.matches ? 0 : duration, update, done }
  }

  function setName(name: string): void {
    if (nameLabel.textContent === name) return
    nameLabel.textContent = name
    if (reducedMotion.matches) return
    nameLabel.animate(
      [
        { opacity: 0, transform: 'translateY(0.3em)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }

  function highlight(): void {
    items().forEach(({ el, alt }, i) => {
      const active = i === step
      // Reaching the top by itself, the tile opens from its own centre.
      if (active && !el.classList.contains('is-on') && !el.matches(':hover')) {
        for (const prop of ['--reveal-x', '--reveal-y', '--reveal-reach']) {
          alt.style.removeProperty(prop)
        }
      }
      el.classList.toggle('is-on', active)
    })
    setName(items()[step]!.name)
  }

  function showGroup(): void {
    groups.forEach(({ el }, i) => el.classList.toggle('is-active', i === group))
    tabs.forEach((tab, i) => {
      if (i === group) tab.setAttribute('aria-current', 'true')
      else tab.removeAttribute('aria-current')
    })
    const current = groups[group]!
    groupLabel.textContent = current.label
    stage.dataset.group = current.el.dataset.group

    // Only matters on phones, where the tabs scroll sideways.
    const tab = tabs[group]!
    tabList.scrollTo({
      left: tab.offsetLeft - tabList.offsetLeft - (tabList.clientWidth - tab.offsetWidth) / 2,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    })
  }

  function open(): void {
    step = 0
    clock = 0
    showGroup()
    highlight()
    animate(OPEN, (t) => {
      spread = t
      position = -0.8 * (1 - easeOut(t))
    })
  }

  function goToGroup(next: number): void {
    const from = spread
    clock = 0
    animate(
      CLOSE * from,
      (t) => {
        spread = from * (1 - t)
      },
      () => {
        group = next
        open()
      },
    )
  }

  function goToStep(next: number): void {
    const count = items().length
    const from = position
    const fromSpread = spread
    // Shortest way round.
    let delta = (((next - from) % count) + count) % count
    if (delta > count / 2) delta -= count
    step = next
    clock = 0
    highlight()
    animate(
      TURN,
      (t) => {
        position = from + delta * easeInOut(t)
        spread = fromSpread + (1 - fromSpread) * t
      },
      () => {
        position = next
      },
    )
  }

  function draw(): void {
    const current = items()
    const count = current.length
    current.forEach(({ el }, i) => {
      const angle = ((i - position) / count) * Math.PI * 2
      // Each skill leaves a little after the previous one.
      const out = easeOut(clamp01(spread * 1.6 - (i / count) * 0.6))
      const away = Math.abs(i - position) % count
      const near = clamp01(1 - Math.min(away, count - away))
      const x = Math.sin(angle) * out
      const y = -Math.cos(angle) * out
      const scale = (1 + near * 0.18) * (0.3 + 0.7 * out)
      // --ring is the radius, sized in CSS.
      el.style.transform = `translate(calc(var(--ring) * ${x.toFixed(4)}), calc(var(--ring) * ${y.toFixed(4)})) scale(${scale.toFixed(4)})`
      el.style.opacity = clamp01(out * 1.4).toFixed(3)
      el.style.zIndex = near > 0.5 ? '2' : '1'
    })
    center.style.opacity = clamp01(spread * 2 - 0.6).toFixed(3)
  }

  function drawProgress(): void {
    const progress = clamp01((step + clamp01(clock / STEP)) / items().length)
    bars.forEach((bar, i) => {
      bar.style.transform = `scaleX(${i === group ? progress.toFixed(4) : 0})`
    })
  }

  function tick(now: number): void {
    const delta = Math.min(50, now - lastTime)
    lastTime = now
    // A pause only holds the clock: a turn under way always lands.
    const held = paused || hovering || focused
    if (!held && spread === 1) clock += delta

    if (tween) {
      const current = tween
      current.elapsed += delta
      const t = current.duration > 0 ? clamp01(current.elapsed / current.duration) : 1
      current.update(t)
      if (t === 1) {
        tween = null
        current.done?.()
      }
      draw()
    } else if (!held && clock >= STEP) {
      if (step + 1 < items().length) goToStep(step + 1)
      else goToGroup((group + 1) % groups.length)
    }
    drawProgress()
    frame = requestAnimationFrame(tick)
  }

  function syncPlayButton(): void {
    playButton.dataset.paused = String(paused)
    const label = paused ? playButton.dataset.labelPlay : playButton.dataset.labelPause
    if (label) playButton.setAttribute('aria-label', label)
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => goToGroup(i)))
  playButton.addEventListener('click', () => {
    paused = !paused
    syncPlayButton()
  })

  groups.forEach(({ items: groupItems }) =>
    groupItems.forEach(({ el, alt, name }, i) => {
      const slot = el.querySelector<HTMLElement>('.slot')!
      slot.addEventListener('click', () => goToStep(i))
      if (!window.matchMedia('(hover: hover)').matches) return
      setupReveal(slot, alt)
      slot.addEventListener('pointerenter', () => setName(name))
      slot.addEventListener('pointerleave', () => setName(items()[step]!.name))
    }),
  )

  stage.addEventListener('pointerenter', (event) => {
    hovering = event.pointerType === 'mouse'
  })
  stage.addEventListener('pointerleave', () => {
    hovering = false
  })
  // Keyboard users: the ring must not move on under the focused skill.
  stage.addEventListener('focusin', (event) => {
    focused = (event.target as HTMLElement).matches(':focus-visible')
  })
  stage.addEventListener('focusout', () => {
    focused = false
  })

  syncPlayButton()
  open()
  draw()

  // Runs only while on screen; the first time, that is also its entrance.
  observe(
    new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame)
        if (!entry?.isIntersecting) return
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.2 },
    ),
    signal,
  ).observe(stage)
  // Swapped out (scripts/page.ts): stop the loop with the observer.
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true })
}

onPage((signal) => {
  document.querySelectorAll<HTMLElement>('[data-wheel]').forEach((wheel) => setupWheel(wheel, signal))
})
