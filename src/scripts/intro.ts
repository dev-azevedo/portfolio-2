/**
 * Opening splash (markup and styles in Intro.astro).
 *
 * First visit: a cursor uses three small systems (till, dashboard, phone),
 * the systems melt into drops that merge into one, the drop lands as the dot
 * of "JA." and the logo flies into the header. Later visits play only the
 * drop-to-logo part. A click during the systems skips to the logo; a click
 * during the logo, or any key, goes straight to the page.
 */

const root = document.documentElement
const SEEN_KEY = 'intro-seen'
/** Set by the "replay intro" button (app.ts) before it reloads the page. */
export const REPLAY_KEY = 'intro-replay'

/* ------------------------------------------------------------ springs -- */

interface Spring {
  /** CSS easing (linear() when supported). */
  css: string
  /** Same curve for rAF tweens. */
  fn: (p: number) => number
  ms: number
}

/** Simulates a damped spring once; reused as CSS and JS easing. */
function makeSpring(stiffness: number, damping: number): Spring {
  let x = 0
  let v = 0
  let t = 0
  const dt = 1 / 120
  const pts = [0]
  while (t < 3) {
    v += (-stiffness * (x - 1) - damping * v) * dt
    x += v * dt
    t += dt
    pts.push(x)
    if (t > 0.25 && Math.abs(x - 1) < 0.0015 && Math.abs(v) < 0.02) break
  }
  pts[pts.length - 1] = 1
  const step = Math.max(1, Math.floor(pts.length / 48))
  const sampled = pts
    .filter((_, i) => i % step === 0 || i === pts.length - 1)
    .map((p) => +p.toFixed(4))
  const css = CSS.supports('animation-timing-function', 'linear(0, 1)')
    ? `linear(${sampled.join(', ')})`
    : 'cubic-bezier(0.34, 1.56, 0.64, 1)'
  const fn = (p: number) => {
    const f = p * (pts.length - 1)
    const i = Math.floor(f)
    if (i >= pts.length - 1) return 1
    return pts[i]! + (pts[i + 1]! - pts[i]!) * (f - i)
  }
  return { css, fn, ms: Math.round(t * 1000) }
}

const BOUNCY = makeSpring(260, 13)
const SOFT = makeSpring(170, 20)
const CAM = makeSpring(90, 17)
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3)
/** The logo's flight between the centre and the header, both ways. */
const FLY = 'cubic-bezier(0.65, 0, 0.35, 1)'

/* ------------------------------------------------------ cancel tokens -- */

/** Every async step checks its token; a skip kills the token. */
interface Token {
  dead: boolean
}
class Cancelled extends Error {}

const wait = (ms: number, t: Token) =>
  new Promise<void>((ok, no) => setTimeout(() => (t.dead ? no(new Cancelled()) : ok()), ms))

const tween = (ms: number, ease: (p: number) => number, step: (e: number) => void, t: Token) =>
  new Promise<void>((ok, no) => {
    const t0 = performance.now()
    const frame = (now: number) => {
      if (t.dead) return no(new Cancelled())
      const p = Math.min(1, (now - t0) / ms)
      step(ease(p))
      if (p < 1) requestAnimationFrame(frame)
      else ok()
    }
    requestAnimationFrame(frame)
  })

async function play(
  el: Element,
  kf: Keyframe[],
  opt: KeyframeAnimationOptions,
  t: Token,
): Promise<void> {
  await el.animate(kf, { fill: 'forwards', ...opt }).finished
  if (t.dead) throw new Cancelled()
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}
function centerOf(el: Element): Box {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }
}

/* ---------------------------------------------------------- the intro -- */

export async function runIntro(overlay: HTMLElement): Promise<void> {
  const q = <T extends Element = HTMLElement>(name: string) =>
    overlay.querySelector<T>(`[data-i="${name}"]`)!
  const logo = overlay.querySelector<HTMLElement>('.intro-logo')!
  const target = document.querySelector<HTMLElement>('.hd-logo')
  const scene = q('scene')
  const cursor = q('cursor')

  let token: Token = { dead: false }
  let stage = 'systems' as 'systems' | 'logo' | 'done'
  let rafLoop = 0

  const finish = () => {
    if (stage === 'done') return
    stage = 'done'
    token.dead = true
    cancelAnimationFrame(rafLoop)
    overlay.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    root.classList.remove('intro-play')
    // Hidden, not removed: the language switch reuses its logo.
  }

  overlay.addEventListener('click', () => {
    if (stage === 'systems') skipToLogo()
    else finish()
  })
  addEventListener('keydown', finish, { once: true })
  if (!target) return finish()

  root.style.setProperty('--intro-spring', BOUNCY.css)

  let seen = false
  try {
    seen = localStorage.getItem(SEEN_KEY) === '1'
    localStorage.setItem(SEEN_KEY, '1')
    if (sessionStorage.getItem(REPLAY_KEY)) {
      sessionStorage.removeItem(REPLAY_KEY)
      seen = false
    }
  } catch {
    // Blocked storage: always the full version.
  }

  // Measure only once the display font is in, or the landing spot drifts.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1000))])
  if (stage === 'done') return

  /* -------------------------------------------------------- effects -- */

  const fx = (cls: string, x: number, y: number) => {
    const e = document.createElement('i')
    e.className = `intro-fx ${cls}`
    e.style.left = `${x}px`
    e.style.top = `${y}px`
    overlay.append(e)
    return e
  }
  const once = (el: HTMLElement, kf: Keyframe[], opt: KeyframeAnimationOptions) =>
    el.animate(kf, opt).finished.then(() => el.remove(), () => el.remove())

  /* --------------------------------------------------------- cursor -- */

  const trails = Array.from({ length: 12 }, () => {
    const d = document.createElement('i')
    d.className = 'trail'
    q('trails').append(d)
    return d
  })
  let pos = { x: innerWidth * 0.55, y: innerHeight + 60 }
  // Once the cursor reaches something it rides along with it, so camera
  // moves and the cards' float never leave it pointing at empty space.
  let anchor: Element | null = null
  let trailOn = false
  const hist: { x: number; y: number }[] = []
  const loop = () => {
    if (anchor) {
      const c = centerOf(anchor)
      pos = { x: c.x, y: c.y }
    }
    hist.unshift({ ...pos })
    hist.length = Math.min(hist.length, 40)
    cursor.style.transform = `translate(${pos.x - 5}px, ${pos.y - 4}px)`
    trails.forEach((d, i) => {
      const p = hist[i * 2 + 1] ?? pos
      const k = 1 - i / trails.length
      d.style.transform = `translate(${p.x}px, ${p.y}px) scale(${k})`
      d.style.opacity = trailOn ? String(0.35 * k) : '0'
    })
    rafLoop = requestAnimationFrame(loop)
  }
  const showCursor = (on: boolean) => {
    trailOn = on
    if (!on) anchor = null
    cursor.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: 300, fill: 'forwards' })
  }

  // Curved path; the end follows the target while the camera moves.
  let bend = 1
  const moveTo = async (el: Element, t: Token, ms = 750) => {
    anchor = null
    const p0 = { ...pos }
    const c0 = centerOf(el)
    const dx = c0.x - p0.x
    const dy = c0.y - p0.y
    const d = Math.hypot(dx, dy) || 1
    bend = -bend
    const ctrl = {
      x: p0.x + dx / 2 + (-dy / d) * d * 0.28 * bend,
      y: p0.y + dy / 2 + (dx / d) * d * 0.28 * bend,
    }
    await tween(
      ms,
      easeInOut,
      (e) => {
        const end = centerOf(el)
        const u = 1 - e
        pos = {
          x: u * u * p0.x + 2 * u * e * ctrl.x + e * e * end.x,
          y: u * u * p0.y + 2 * u * e * ctrl.y + e * e * end.y,
        }
      },
      t,
    )
    anchor = el
  }

  const tap = async (el: Element, t: Token) => {
    cursor.classList.add('down')
    el.classList.add('press')
    once(fx('intro-ripple', pos.x, pos.y), [
      { transform: 'scale(0.2)', opacity: 1 },
      { transform: 'scale(1.5)', opacity: 0 },
    ], { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    await wait(120, t)
    cursor.classList.remove('down')
    el.classList.remove('press')
    await wait(80, t)
  }

  const burst = (x: number, y: number, n = 14) => {
    const colors = ['var(--accent)', 'oklch(0.85 0.13 80)', 'oklch(0.8 0.15 155)', 'var(--accent-hi)']
    for (let i = 0; i < n; i++) {
      const s = fx('intro-spark', x, y)
      s.style.background = colors[i % colors.length]!
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4
      const d = 50 + Math.random() * 50
      once(s, [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(0)`, opacity: 0.2 },
      ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    }
  }

  const bump = (el: Element, t: Token) =>
    play(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }, t)

  const countTo = (el: Element, from: number, to: number, ms: number, fmt: (n: number) => string, t: Token) =>
    tween(ms, easeOut, (e) => (el.textContent = fmt(from + (to - from) * e)), t)

  const money = (digits: number) => (n: number) =>
    'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const flyEmoji = async (from: Element, to: Element, t: Token) => {
    const a = centerOf(from)
    const b = centerOf(to)
    const f = fx('', a.x, a.y)
    f.textContent = from.textContent
    f.style.fontSize = '30px'
    f.style.margin = '-20px 0 0 -16px'
    const mx = (b.x - a.x) * 0.5
    const my = Math.min(a.y, b.y) - a.y - 90
    await once(f, [
      { transform: 'translate(0, 0) scale(1) rotate(0)' },
      { transform: `translate(${mx}px, ${my}px) scale(1.5) rotate(-20deg)`, offset: 0.45 },
      { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(0.3) rotate(15deg)`, opacity: 0.4 },
    ], { duration: 520, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' })
    if (t.dead) throw new Cancelled()
  }

  /* --------------------------------------------------------- camera -- */

  let cam = { x: 0, y: 0, s: 1 }
  const setCam = () =>
    (scene.style.transform = `translate(${-cam.x * cam.s}px, ${-cam.y * cam.s}px) scale(${cam.s})`)
  const fitScale = () => Math.min(1, innerWidth / 1380, innerHeight / 760)
  let camMove = { dead: false }
  const camTo = (to: typeof cam, t: Token, ms = CAM.ms) => {
    // A new move takes over from one still running instead of fighting it.
    camMove.dead = true
    const mine = { dead: false }
    camMove = mine
    const from = { ...cam }
    return tween(ms, CAM.fn, (e) => {
      if (mine.dead) return
      cam = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: from.s + (to.s - from.s) * e }
      setCam()
    }, t)
  }
  const slots = [q('s1'), q('s2'), q('s3')]
  const focus = (slot: HTMLElement, t: Token) => {
    slots.forEach((s) => s.classList.toggle('dim', s !== slot))
    const card = slot.querySelector<HTMLElement>('.card')!
    const x = parseFloat(slot.style.getPropertyValue('--x'))
    const y = parseFloat(slot.style.getPropertyValue('--y'))
    const s = Math.min(1.18, (innerWidth * 0.86) / card.offsetWidth, (innerHeight * 0.78) / card.offsetHeight)
    return camTo({ x, y, s }, t)
  }

  /* ---------------------------------------------------------- chart -- */

  const W = 370
  const H = 120
  const DAY = [38, 52, 44, 60, 50, 64, 58, 66]
  const MONTH = [22, 34, 30, 48, 56, 66, 80, 95]
  const drawChart = (vals: number[]) => {
    const p = vals.map((v, i) => [i * (W / (vals.length - 1)), H - (v / 100) * (H - 14) - 6] as const)
    let d = `M${p[0]![0]},${p[0]![1]}`
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] ?? p[i]!
      const p1 = p[i]!
      const p2 = p[i + 1]!
      const p3 = p[i + 2] ?? p2
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
    }
    q('line').setAttribute('d', d)
    q('area').setAttribute('d', `${d} L${W},${H} L0,${H} Z`)
    const last = p[p.length - 1]!
    q('cdot').setAttribute('cx', String(last[0]))
    q('cdot').setAttribute('cy', String(last[1]))
  }

  /* ----------------------------------------------------------- acts -- */

  async function enter(t: Token) {
    cam = { x: 0, y: 40, s: fitScale() * 0.9 }
    setCam()
    drawChart(DAY)
    overlay.querySelectorAll('.pop').forEach((p, i) =>
      p.animate([
        { opacity: 0, transform: `translateY(80px) scale(0.55) rotate(${[-14, 8, 16][i]}deg)`, filter: 'blur(14px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ], { duration: BOUNCY.ms + 200, delay: 120 + i * 140, easing: BOUNCY.css, fill: 'forwards' }),
    )
    q('line').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 1200, delay: 500, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards',
    })
    void camTo({ x: 0, y: 0, s: fitScale() }, t, 1400).catch(() => {})
    await wait(650, t)
  }

  async function actTill(t: Token) {
    const moving = focus(slots[0]!, t)
    showCursor(true)
    const fmt = money(2)
    await moveTo(q('p1'), t, 700)
    await tap(q('p1'), t)
    await flyEmoji(q('p1'), q('bag'), t)
    q('badge').textContent = '1'
    void play(q('badge'), [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: BOUNCY.ms, easing: BOUNCY.css }, t).catch(() => {})
    void countTo(q('total'), 0, 6, 420, fmt, t).catch(() => {})

    await moveTo(q('p2'), t, 420)
    await tap(q('p2'), t)
    await flyEmoji(q('p2'), q('bag'), t)
    q('badge').textContent = '2'
    void bump(q('badge'), t).catch(() => {})
    void bump(q('bag'), t).catch(() => {})
    void countTo(q('total'), 6, 14, 420, fmt, t).catch(() => {})
    await moving

    await moveTo(q('pay'), t, 480)
    await tap(q('pay'), t)
    // The button melts into a round check.
    q('payTxt').animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 160, fill: 'forwards' })
    await play(q('pay'), [
      { width: '110px', background: 'oklch(0.74 0.16 300)' },
      { width: '44px', background: 'oklch(0.8 0.15 155)' },
    ], { duration: SOFT.ms, easing: SOFT.css }, t)
    q('pay').querySelector('path')!.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' })
    const c = centerOf(q('pay'))
    burst(c.x, c.y)
    await wait(250, t)
  }

  async function actDashboard(t: Token) {
    const moving = focus(slots[1]!, t)
    await moveTo(q('tM'), t, 650)
    await moving
    await tap(q('tM'), t)
    const ind = q('segInd')
    const tm = q('tM')
    ind.animate([
      { left: `${ind.offsetLeft}px`, width: `${ind.offsetWidth}px` },
      { left: `${tm.offsetLeft}px`, width: `${tm.offsetWidth}px` },
    ], { duration: BOUNCY.ms, easing: BOUNCY.css, fill: 'forwards' })
    q('tD').classList.remove('sel')
    tm.classList.add('sel')
    void countTo(q('big'), 1302, 38940, 900, money(0), t).catch(() => {})
    q('delta').textContent = '+27%'
    void bump(q('delta'), t).catch(() => {})
    q('ring').animate([{ strokeDasharray: '38 100' }, { strokeDasharray: '82 100' }], { duration: SOFT.ms + 200, easing: SOFT.css, fill: 'forwards' })
    const morph = tween(SOFT.ms + 200, SOFT.fn, (e) => drawChart(DAY.map((v, i) => v + (MONTH[i]! - v) * e)), t)
    await moveTo(q('cdot'), t, 700) // glide along the curve to its peak
    await morph
    await bump(q('cdot'), t)
  }

  async function bubble(text: string, them: boolean, t: Token) {
    const m = document.createElement('div')
    m.className = them ? 'msg them' : 'msg'
    m.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'
    q('msgs').append(m)
    m.animate([{ transform: 'scale(0.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: BOUNCY.ms, easing: BOUNCY.css, fill: 'forwards' })
    await wait(them ? 650 : 450, t)
    m.textContent = text
    void bump(m, t).catch(() => {})
    await wait(250, t)
  }

  async function actPhone(t: Token) {
    const moving = focus(slots[2]!, t)
    await moveTo(q('wa'), t, 650)
    await moving
    await tap(q('wa'), t)
    // Let go of the button before the screen slides, so the cursor fades
    // where it clicked instead of being dragged along.
    showCursor(false)
    await play(q('screens'), [{ transform: 'none' }, { transform: 'translateX(-50%)' }], { duration: SOFT.ms, easing: SOFT.css }, t)
    const msgs = q('msgs')
    await bubble(msgs.dataset.me ?? '', false, t)
    await bubble(msgs.dataset.them ?? '', true, t)
    await wait(200, t)
  }

  /* Every system turns into a drop; the drops swirl in and merge. */
  async function melt(t: Token) {
    slots.forEach((s) => s.classList.remove('dim'))
    void camTo({ x: 0, y: 0, s: fitScale() }, t, 700).catch(() => {})
    await wait(150, t)
    const cx = innerWidth / 2
    const cy = innerHeight / 2
    const goo = q('goo')
    const drops = slots.map((slot, i) => {
      const card = slot.querySelector<HTMLElement>('.card')!
      const c = centerOf(card)
      const d = Math.max(70, Math.min(c.w, c.h) * 0.42)
      const b = document.createElement('i')
      b.className = 'blob'
      Object.assign(b.style, { width: `${d}px`, height: `${d}px`, left: `${c.x - d / 2}px`, top: `${c.y - d / 2}px`, opacity: '0' })
      goo.append(b)
      card.animate([
        { transform: 'none', opacity: 1, borderRadius: '30px', filter: 'blur(0)' },
        { transform: 'scale(0.35)', opacity: 0, borderRadius: '50%', filter: 'blur(10px)' },
      ], { duration: 520, delay: i * 90, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' })
      // Halfway point: the start vector turned around the centre.
      const vx = c.x - cx
      const vy = c.y - cy
      const a = 1.3
      const mx = cx + (vx * Math.cos(a) - vy * Math.sin(a)) * 0.45 - c.x
      const my = cy + (vx * Math.sin(a) + vy * Math.cos(a)) * 0.45 - c.y
      return play(b, [
        { transform: 'translate(0, 0) scale(0.4)', opacity: 0 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.25 },
        { transform: `translate(${mx}px, ${my}px) scale(0.9)`, offset: 0.65 },
        { transform: `translate(${cx - c.x}px, ${cy - c.y}px) scale(${110 / d})`, opacity: 1 },
      ], { duration: 1150, delay: 100 + i * 80, easing: 'cubic-bezier(0.55, 0, 0.25, 1)' }, t)
    })
    await Promise.all(drops)
    await play(goo, [
      { transform: 'scale(1)' },
      { transform: 'scale(1.12, 0.9)' },
      { transform: 'scale(0.94, 1.06)' },
      { transform: 'scale(1)' },
    ], { duration: 400, easing: 'ease-in-out' }, t)
    q('solo').style.opacity = '1'
    goo.style.opacity = '0'
  }

  /* The drop lands as the dot, the letters spring up, the logo flies home. */
  async function logoReveal(t: Token, popDrop: boolean) {
    stage = 'logo'
    const solo = q('solo')
    const dot = logo.querySelector<HTMLElement>('.dot i')!
    const cx = innerWidth / 2 - 55
    const cy = innerHeight / 2 - 55
    if (popDrop) {
      solo.style.opacity = '1'
      await play(solo, [
        { transform: `translate(${cx}px, ${cy}px) scale(0)` },
        { transform: `translate(${cx}px, ${cy}px) scale(1)` },
      ], { duration: BOUNCY.ms, easing: BOUNCY.css }, t)
    }

    const dr = dot.parentElement!.getBoundingClientRect()
    const fs = parseFloat(getComputedStyle(logo).fontSize)
    const tx = dr.left + dr.width * 0.42
    const ty = dr.top + dr.height * 0.72
    const k = (fs * 0.2) / 110
    await play(solo, [
      { transform: `translate(${cx}px, ${cy}px) scale(1)` },
      { transform: `translate(${(cx + tx - 55) / 2}px, ${Math.min(cy, ty - 55) - 140}px) scale(${k * 2.2}, ${k * 2.8})`, offset: 0.5 },
      { transform: `translate(${tx - 55}px, ${ty - 55}px) scale(${k * 1.5}, ${k * 0.7})`, offset: 0.88 },
      { transform: `translate(${tx - 55}px, ${ty - 55}px) scale(${k})` },
    ], { duration: 820, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' }, t)
    solo.style.opacity = '0'
    dot.animate([{ transform: 'scale(1.4, 0.7)' }, { transform: 'none' }], { duration: BOUNCY.ms, easing: BOUNCY.css, fill: 'forwards' })
    once(fx('intro-ripple', tx, ty), [
      { transform: 'scale(0.3)', opacity: 1 },
      { transform: 'scale(4)', opacity: 0 },
    ], { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })

    logo.querySelectorAll('.ch:not(.dot) > span').forEach((s, i) =>
      s.animate([{ transform: 'translateY(115%) rotate(8deg)' }, { transform: 'none' }], {
        duration: BOUNCY.ms + 150, delay: 80 + i * 110, easing: BOUNCY.css, fill: 'forwards',
      }),
    )
    await wait(900, t)

    // FLIP onto the header logo while the backdrop clears.
    const home = headerTransform(logo, target!)
    overlay.animate([{ backgroundColor: getComputedStyle(overlay).backgroundColor }, { backgroundColor: 'transparent' }], {
      duration: 600, delay: 300, easing: 'linear', fill: 'forwards',
    })
    overlay.querySelectorAll('.skip-hint').forEach((a) =>
      a.animate([{}, { opacity: 0 }], { duration: 500, fill: 'forwards' }),
    )
    await play(logo, [{ transform: 'none' }, { transform: home }], {
      duration: 900, easing: FLY,
    }, t)
  }

  function skipToLogo() {
    if (stage !== 'systems') return
    token.dead = true
    token = { dead: false }
    showCursor(false)
    overlay.querySelectorAll('.intro-fx').forEach((e) => e.remove())
    scene.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(12px)' }], { duration: 350, fill: 'forwards' })
    const t = token
    logoReveal(t, true).then(finish, (e) => {
      if (!(e instanceof Cancelled)) finish()
    })
  }

  /* ------------------------------------------------------------ run -- */

  rafLoop = requestAnimationFrame(loop)
  const t = token
  try {
    if (seen) {
      scene.remove()
      await logoReveal(t, true)
    } else {
      await enter(t)
      await actTill(t)
      await actDashboard(t)
      await actPhone(t)
      await melt(t)
      await logoReveal(t, false)
    }
    finish()
  } catch (e) {
    // A skip cancels this run and starts its own; anything else bails out.
    if (!(e instanceof Cancelled)) finish()
  }
}

/* ---------------------------------------------------- language switch -- */

/*
 * One document throughout (app.ts swaps the content, no navigation): the
 * header logo flies to full screen, the dot circles it while the other
 * language is swapped in underneath, and the logo flies home over it.
 */

/** Transform that lays the centred splash logo over the header logo. */
function headerTransform(logo: HTMLElement, target: HTMLElement): string {
  const from = logo.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const scale = parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(logo).fontSize)
  const dx = to.left - from.left
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${scale})`
}

const parts = (overlay: HTMLElement) => ({
  logo: overlay.querySelector<HTMLElement>('.intro-logo'),
  // Looked up each time: the swap replaces the header.
  target: document.querySelector<HTMLElement>('.hd-logo'),
})

/**
 * Header logo → full screen: the intro's last move played backwards (same
 * curve, same 900ms, the backdrop fading in where it fades out there).
 * False when there is no logo to fly.
 */
export async function logoToScreen(overlay: HTMLElement): Promise<boolean> {
  const { logo, target } = parts(overlay)
  if (!logo || !target?.offsetWidth) return false
  // Show the overlay first: a hidden logo measures as a zero box at 0,0.
  root.classList.add('lang-logo')
  const from = headerTransform(logo, target)
  const bg = getComputedStyle(overlay).backgroundColor
  overlay.animate([{ backgroundColor: 'transparent' }, { backgroundColor: bg }], {
    duration: 600, easing: 'linear', fill: 'forwards',
  })
  await logo.animate([{ transform: from }, { transform: 'none' }], {
    duration: 900, easing: FLY, fill: 'forwards',
  }).finished
  return true
}

/**
 * The dot leaves its place, makes one full turn round the logo (up first)
 * and lands back. Sampled into keyframes so the browser runs it off the
 * main thread, swap or no swap.
 */
export async function orbitDot(overlay: HTMLElement): Promise<void> {
  const { logo } = parts(overlay)
  const dot = logo?.querySelector<HTMLElement>('.dot i')
  if (!logo || !dot) return
  const lr = logo.getBoundingClientRect()
  const dr = dot.getBoundingClientRect()
  const fs = parseFloat(getComputedStyle(logo).fontSize)
  const cx = lr.left + lr.width / 2
  const cy = lr.top + lr.height / 2
  const dx0 = dr.left + dr.width / 2
  const dy0 = dr.top + dr.height * 0.78
  // An ellipse a little wider than the logo, entered and left radially.
  const rx = lr.width / 2 + fs * 0.2
  const ry = lr.height / 2 + fs * 0.2
  const a0 = Math.atan2((dy0 - cy) / ry, (dx0 - cx) / rx)
  const smooth = (p: number) => p * p * (3 - 2 * p)
  const N = 90
  const frames: Keyframe[] = Array.from({ length: N + 1 }, (_, i) => {
    const p = i / N
    const a = a0 - Math.PI * 2 * easeInOut(p)
    const w = smooth(Math.max(0, Math.min(1, p / 0.16, (1 - p) / 0.16)))
    const x = (cx + rx * Math.cos(a) - dx0) * w
    const y = (cy + ry * Math.sin(a) - dy0) * w
    return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(1 + 0.4 * w).toFixed(3)})` }
  })
  await dot.animate(frames, { duration: 1500, easing: 'linear' }).finished

  // Landing, as in the intro: the dot squashes and a ring spreads from it.
  const pr = dot.parentElement!.getBoundingClientRect()
  const ring = document.createElement('i')
  ring.className = 'intro-fx intro-ripple'
  ring.style.left = `${pr.left + pr.width * 0.42}px`
  ring.style.top = `${pr.top + pr.height * 0.72}px`
  overlay.append(ring)
  ring.animate([
    { transform: 'scale(0.3)', opacity: 1 },
    { transform: 'scale(4)', opacity: 0 },
  ], { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).finished.finally(() => ring.remove())
  await dot.animate([{ transform: 'scale(1.4, 0.7)' }, { transform: 'none' }], {
    duration: BOUNCY.ms, easing: BOUNCY.css,
  }).finished
}

/**
 * Full screen → header, as at the end of the intro. `reveal` starts the
 * page's own entrance as the backdrop starts to clear.
 */
export async function logoHome(overlay: HTMLElement, reveal: () => void): Promise<void> {
  const { logo, target } = parts(overlay)
  try {
    if (!logo || !target) return
    const home = headerTransform(logo, target)
    reveal()
    overlay.animate([{ backgroundColor: getComputedStyle(overlay).backgroundColor }, { backgroundColor: 'transparent' }], {
      duration: 600, delay: 300, easing: 'linear', fill: 'forwards',
    })
    await logo.animate([{ transform: 'none' }, { transform: home }], {
      duration: 900, easing: FLY, fill: 'forwards',
    }).finished
  } finally {
    resetLangLogo(overlay)
  }
}

/** Overlay hidden again, every animation on it dropped. */
export function resetLangLogo(overlay: HTMLElement): void {
  overlay.getAnimations({ subtree: true }).forEach((a) => a.cancel())
  root.classList.remove('lang-logo')
}
