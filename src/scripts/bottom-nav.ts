/**
 * Mobile bottom bar: a notch and a round bubble slide together to the
 * current section. The notch is a circle concentric with the bubble (R),
 * joined to the bar's top edge by two tangent arcs (F). Raising the circle
 * closes the notch by itself: at cy = -R it is gone and the bar is flat.
 */
const H = 68
const R = 32
const F = 10
/** Centre of the bubble, measured from the top edge of the bar. */
const CY = -2
const TOP = 8
const BOTTOM = 26
/** Centre of the first and last items; same value in BottomNav.astro. */
const PAD = 52
/** Closest the notch gets to the bar's ends without eating the corners. */
const MIN_X = TOP + 40.3
/** Keeps the stretched bubble inside the notch. */
const MAX_STRETCH = 0.16

interface Spring {
  value: number
  speed: number
  target: number
}

function barPath(width: number, x: number, open: number): string {
  const cy = CY - (1 - open) * (R + CY)
  const rise = F - cy
  const dx = Math.sqrt(Math.max(0, (R + F) ** 2 - rise * rise))
  const tx = (dx * R) / (R + F)
  const ty = cy + (rise * R) / (R + F)
  const notch =
    dx > 0.5
      ? `H${x - dx}A${F} ${F} 0 0 1 ${x - tx} ${ty}` +
        `A${R} ${R} 0 0 0 ${x + tx} ${ty}A${F} ${F} 0 0 1 ${x + dx} 0`
      : ''
  return (
    `M${TOP} 0${notch}H${width - TOP}A${TOP} ${TOP} 0 0 1 ${width} ${TOP}` +
    `V${H - BOTTOM}A${BOTTOM} ${BOTTOM} 0 0 1 ${width - BOTTOM} ${H}` +
    `H${BOTTOM}A${BOTTOM} ${BOTTOM} 0 0 1 0 ${H - BOTTOM}V${TOP}A${TOP} ${TOP} 0 0 1 ${TOP} 0Z`
  )
}

function advance(s: Spring, stiffness: number, damping: number, dt: number): void {
  s.speed += (stiffness * (s.target - s.value) - damping * s.speed) * dt
  s.value += s.speed * dt
}

function settle(s: Spring): void {
  s.value = s.target
  s.speed = 0
}

export interface BottomNav {
  links: HTMLAnchorElement[]
  /** Moves the bubble to the link for `hash`; no match leaves the bar flat. */
  setCurrent(hash: string): void
}

export function mountBottomNav(signal: AbortSignal): BottomNav | null {
  const bar = document.querySelector<HTMLElement>('[data-bottom-nav]')
  const path = bar?.querySelector('path')
  const bubble = bar?.querySelector<HTMLElement>('[data-bubble]')
  if (!bar || !path || !bubble) return null

  const links = [...bar.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const x: Spring = { value: 0, speed: 0, target: 0 }
  const open: Spring = { value: 0, speed: 0, target: 0 }
  let width = 0
  let active = -1
  let frame = 0
  let last = 0

  const step = () => (width - 2 * PAD) / (links.length - 1)
  const center = (i: number) => PAD + i * step()

  function draw(): void {
    const px = Math.min(width - MIN_X, Math.max(MIN_X, x.value))
    const amount = Math.min(1, Math.max(0, open.value))
    path!.setAttribute('d', barPath(width, px, amount))
    // Stretches with speed, like a drop, and rounds up again as it lands.
    const stretch = 1 + Math.min(MAX_STRETCH, Math.abs(x.speed) / 5000)
    bubble!.style.transform = `translateX(${px}px) scale(${amount * stretch}, ${amount / stretch})`
    links.forEach((link, i) => {
      // Icons ride up as the notch passes under them, so it never cuts one.
      const offset = (px - center(i)) / step()
      const near = Math.max(0, 1 - Math.abs(offset) / 0.7)
      const lift = near * near * (3 - 2 * near) * amount
      link.style.setProperty('--lift', lift.toFixed(3))
      // Drawn towards the bubble and leaning into it: the way up is a curve.
      link.style.setProperty('--pull', (offset * lift).toFixed(3))
      if (i === active && lift > 0.3 && !link.hasAttribute('data-arrived')) {
        link.setAttribute('data-arrived', '')
      }
      link.style.setProperty('--label', i === active ? (lift ** 3).toFixed(3) : '0')
    })
  }

  function tick(now: number): void {
    // Small fixed steps keep the spring stable on slow frames.
    let left = Math.min(0.032, (now - last) / 1000)
    last = now
    for (; left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004)
      advance(x, 210, 22, dt)
      advance(open, 260, 30, dt)
    }
    const resting =
      Math.abs(x.target - x.value) < 0.1 &&
      Math.abs(x.speed) < 1 &&
      Math.abs(open.target - open.value) < 0.002 &&
      Math.abs(open.speed) < 0.02
    if (resting) {
      settle(x)
      settle(open)
    }
    draw()
    frame = resting ? 0 : requestAnimationFrame(tick)
  }

  function update(jump: boolean): void {
    if (!width) return // hidden on desktop
    open.target = active < 0 ? 0 : 1
    if (active >= 0) {
      x.target = center(active)
      // Coming from flat, open in place rather than slide in from the left.
      if (open.value < 0.05) settle(x)
    }
    if (jump || reducedMotion.matches) {
      cancelAnimationFrame(frame)
      frame = 0
      settle(x)
      settle(open)
      draw()
    } else if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  const resize = new ResizeObserver(() => {
    if (bar.offsetWidth === width) return
    width = bar.offsetWidth
    update(true)
  })
  resize.observe(bar)
  signal.addEventListener(
    'abort',
    () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
    },
    { once: true },
  )

  return {
    links,
    setCurrent(hash) {
      const next = links.findIndex((link) => link.hash === hash)
      if (next === active) return
      links[active]?.removeAttribute('data-arrived')
      active = next
      update(false)
    },
  }
}
