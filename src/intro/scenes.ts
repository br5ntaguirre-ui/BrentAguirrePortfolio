import type { Look, Uniforms } from './backdrop'
import { clamp, glide, mix, rise, rush } from './math'
import type { Piece } from './pieces'
import { DRIFT, TUNNEL } from './shaders'

export type SceneName = 'tunnel' | 'drift'

/** Where a piece is on its way in, as CSS, and how bright it is. */
export interface Pose { transform: string; opacity: number; light: number }

export interface Scene {
  shader: string
  photos: string[]
  end: number // seconds
  docked: number // when the last piece is in place
  /** when the words turn from white to their own colour, and when the backdrop clears away */
  ink: [number, number]
  clear: [number, number]
  /** when a piece sets off and when it is in place */
  times(piece: Piece): [number, number]
  pose(piece: Piece, t: number): Pose
  paint(t: number, pieces: Piece[], dark: boolean): { uniforms: Uniforms; look: Look }
  /** brightness of the flash over the whole page */
  flash(t: number): number
  flashAt(t: number): [number, number]
}

const fill = (list: number[][], count: number) => [...list, ...Array.from({ length: Math.max(0, count - list.length) }, () => [0, 0, 0, 0])].slice(0, count).flat()

/* ---------------- the tunnel: the page's pieces ride in along the walls while the train is still going ---------------- */

const speed = (t: number) => 9.5 * (1 - rise(2.7, 4.2, t)) + 0.25
const vanish = (t: number): [number, number] => {
  const wide = document.documentElement.clientWidth > window.innerHeight
  return [mix(wide ? 0.43 : 0.52, wide ? 0.4 : 0.52, rise(0.3, 3, t)) + 0.012 * Math.sin(t * 2.1), (wide ? 0.3 : 0.36) + 0.016 * Math.sin(t * 1.7)]
}
const LENS = 900 // px

const tunnel: Scene = {
  shader: TUNNEL,
  photos: ['rails', 'station'],
  end: 4.9,
  docked: 3.85,
  ink: [3.45, 3.9],
  clear: [3.95, 4.75],
  times(piece) {
    const start = { strip: 0.55, art: 0.95, panel: 1.35 + piece.nth * 0.3, title: 2, bar: 2.35, corner: 2.7, rest: 2.1 + piece.nth * 0.14 }[piece.role]
    return [start, start + (piece.role === 'strip' || piece.role === 'corner' ? 0.9 : 1.45)]
  },
  pose(piece, t) {
    const [from, to] = this.times(piece)
    const k = rush(from, to, t)
    const left = 1 - k
    const shown = rise(from, from + 0.22, t)
    // the train rocks until it slows down
    const rock = k * (1 - rise(2.9, 4.1, t))
    const shake = `translate(${(1.6 * rock * Math.sin(t * 31 + piece.nth * 2)).toFixed(2)}px,${(1.3 * rock * Math.sin(t * 37 + piece.nth)).toFixed(2)}px)`
    const light = 1 + 0.9 * left
    if (piece.role === 'strip') return { transform: `translateX(${(-100 * left).toFixed(2)}%)`, opacity: 1, light: 1 }
    if (piece.role === 'corner') return { transform: `translateX(${(130 * left).toFixed(2)}%)`, opacity: shown, light: 1 }
    const { x, y } = piece.middle()
    const [vx, vy] = vanish(t).map((v, i) => v * (i ? window.innerHeight : document.documentElement.clientWidth))
    const [cx, cy] = [x - vx, y - vy]
    const swing = 1 - rush(from + 0.15, to + 0.1, t) // it comes off the wall a little later than it arrives
    const wall = piece.role === 'panel' || piece.role === 'art' ? (cx < 0 ? 1 : -1) * 64 * swing : 0
    const roof = piece.role === 'bar' ? -50 * swing : 0
    const far = piece.role === 'panel' || piece.role === 'art' ? 6500 : 4200
    return {
      transform: `${shake} perspective(${LENS}px) translate3d(0,0,${(-far * left).toFixed(1)}px) translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotateY(${wall.toFixed(2)}deg) rotateX(${roof.toFixed(2)}deg) translate(${(-cx).toFixed(1)}px,${(-cy).toFixed(1)}px)`,
      opacity: shown,
      light
    }
  },
  paint(t, pieces, dark) {
    let travelled = 0
    for (let n = 0; n < 60; n++) travelled += (speed(((n + 0.5) / 60) * t) * t) / 60
    const [w, h] = [document.documentElement.clientWidth, window.innerHeight]
    const vp = vanish(t)
    // three echoes of light behind each big piece
    const echoes: number[][] = []
    const glow: number[] = []
    for (const piece of pieces.filter((p) => p.role !== 'strip' && p.role !== 'corner').slice(0, 4)) {
      const [from, to] = this.times(piece)
      for (let n = 1; n < 4; n++) {
        const late = t - n * 0.07
        const k = rush(from, to, late)
        const scale = LENS / (LENS + 6500 * (1 - k))
        const { x0, y0, x1, y1 } = piece.box()
        echoes.push([mix(vp[0], x0 / w, scale), mix(vp[1], y0 / h, scale), mix(vp[0], x1 / w, scale), mix(vp[1], y1 / h, scale)])
        glow.push(late > from && k < 0.995 ? (1 - k ** 6) * (1 - n * 0.24) : 0)
      }
    }
    while (glow.length < 12) glow.push(0)
    return {
      uniforms: { trav: travelled, speed: speed(t) / 9.5, burn: rise(3.15, 4, t) * (dark ? 0.75 : 1), out_: rise(3.6, 4.15, t) * (dark ? 0.35 : 1), vp, G: fill(echoes, 12), Ga: glow },
      look: { bloom: 0.34 * (1 - rise(3.3, 4.3, t)), ca: 0.006, grain: 0.07 * (1 - rise(3.6, 4.3, t)), vig: 0.5 * (1 - rise(3.2, 4, t)) }
    }
  },
  flash: (t) => 0.55 * (rise(3.3, 3.75, t) - rise(3.75, 4.6, t)),
  flashAt: vanish
}

/* ---------------- drift: the page hangs in the fog as loose layers, and the camera comes round until they line up ---------------- */

const AWAY = 1.3 // from this far, in screen heights, a layer looks exactly as big as it is on the page

function camera(t: number, after: boolean) {
  const k = glide(0.1, 3.45, t)
  // once the page is in place, only the fog behind it keeps turning
  const on = after ? rise(3, 5.4, t) : 0
  const yaw = mix(-1.02, 0, k) + 0.05 * Math.sin(t * 0.8) * (1 - k) + 0.16 * on
  const pitch = mix(0.5, 0, glide(0.1, 3.4, t))
  const roll = mix(-0.2, 0, glide(0, 3.3, t))
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)]
  const times = (a: number[][], b: number[][]) => a.map((row) => [0, 1, 2].map((j) => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]))
  const turn = times([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], times([[1, 0, 0], [0, cp, -sp], [0, sp, cp]], [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]))
  const look = [mix(0.16, 0, k), mix(-0.02, 0, k), mix(0.25, 0, k)]
  const away = mix(1, AWAY, glide(0.1, 3.45, t)) + 0.28 * Math.sin(Math.PI * clamp((t - 0.2) / 3.25))
  return { turn, at: look.map((v, i) => v + turn[i][2] * away) }
}
/** The same camera as CSS, for the real pieces of the page. */
function view(t: number) {
  const { turn, at } = camera(t, false)
  const h = window.innerHeight
  const shift = [0, 1, 2].map((i) => -(turn[0][i] * at[0] + turn[1][i] * at[1] + turn[2][i] * at[2]) * h)
  shift[2] += AWAY * h
  const cells = [...turn[0], 0, ...turn[1], 0, ...turn[2], 0, ...shift, 1]
  return `perspective(${(AWAY * h).toFixed(1)}px) matrix3d(${cells.map((v) => v.toFixed(5)).join()})`
}

// how deep each kind of piece hangs, and how far it is off to the side and turned
const loose: Record<Piece['role'], [z: number, x: number, y: number, turn: number]> = {
  strip: [-0.1, -0.05, 0, 0],
  art: [-0.12, -0.03, -0.05, 0.05],
  panel: [0.34, 0.06, 0.02, -0.05],
  title: [0.3, -0.12, 0.08, 0.12],
  bar: [0.66, 0.1, -0.08, 0],
  corner: [0.55, 0.14, 0.06, 0],
  rest: [0.24, -0.06, 0.06, 0.08]
}
const hang = (piece: Piece) => {
  const [z, x, y, turn] = loose[piece.role]
  return [z + piece.nth * 0.15, x + piece.nth * 0.03, y - piece.nth * 0.05, turn]
}

// photos that hang in the fog: which one, where, how big, turned how far
const floating = [
  [2, 1.02, 0.06, 0.2, 0.34, -0.5], [5, 0.9, -0.42, -0.7, 0.42, -0.3], [3, -0.55, 0.42, -0.55, 0.36, 0.25],
  [1, -0.72, -0.36, -0.1, 0.34, 0.5], [6, 1.35, 0.3, -1.4, 0.7, -0.2], [4, -1.25, 0, -1.5, 0.8, 0.4]
]

const drift: Scene = {
  shader: DRIFT,
  photos: ['sky', 'wings', 'rails', 'lake', 'ridge', 'machine', 'station'],
  end: 5.3,
  docked: 3.5,
  ink: [0, 0.01], // the fog is as light as the page, so the words keep their own colour
  clear: [4.1, 5.1],
  times(piece) {
    const order = { strip: 0, art: 0.1, title: 0.35, panel: 0.45 + piece.nth * 0.14, rest: 0.4 + piece.nth * 0.06, bar: 0.75, corner: 0.8 }[piece.role]
    return [1.5, 2.65 + order]
  },
  pose(piece, t) {
    const [from, to] = this.times(piece)
    const left = 1 - glide(from, to, t)
    const h = window.innerHeight
    const [z, x, y, turn] = hang(piece).map((v) => v * left)
    const middle = piece.middle()
    const [cx, cy] = [middle.x - document.documentElement.clientWidth / 2, middle.y - h / 2]
    const first = piece.nth * 0.1 + (piece.role === 'strip' ? 0 : 0.15)
    return {
      transform: t >= 3.45 ? 'none' : `${view(t)} translate3d(${(x * h).toFixed(1)}px,${(y * h).toFixed(1)}px,${(z * h).toFixed(1)}px) translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotateY(${(-turn).toFixed(4)}rad) translate(${(-cx).toFixed(1)}px,${(-cy).toFixed(1)}px)`,
      opacity: rise(first, first + 0.7, t),
      light: mix(0.82, 1, rise(2, 3.3, t)) + 0.5 * Math.exp(-(((t - to) / 0.16) ** 2))
    }
  },
  paint(t, pieces, dark) {
    const { turn, at } = camera(t, true)
    const [w, h] = [document.documentElement.clientWidth, window.innerHeight]
    const quads: { c: number[]; kind: number; photo: number; alpha: number; light: number; u: number[]; v: number[] }[] = []
    // panes of glass just behind the big pieces
    const glass = 1 - rise(2.7, 3.4, t)
    if (glass > 0)
      for (const piece of pieces.filter((p) => ['art', 'panel', 'title', 'bar'].includes(p.role)).slice(0, 5)) {
        const [from, to] = this.times(piece)
        const [z, x, y, angle] = hang(piece).map((v) => v * (1 - glide(from, to, t)))
        const { x0, y0, x1, y1 } = piece.box()
        const edge = 0.012
        const half = (x1 - x0) / 2 / h + edge
        quads.push({ c: [((x0 + x1) / 2 - w / 2) / h + x, (y0 + y1) / 2 / h - 0.5 + y, z - 0.01], kind: 3, photo: 0, alpha: glass * rise(0.1, 0.8, t), light: 1, u: [half * Math.cos(angle), 0, half * Math.sin(angle)], v: [0, (y1 - y0) / 2 / h + edge, 0] })
      }
    const wider = Math.min(1, w / h / 1.6) // on a phone the photos hang closer together
    floating.forEach(([photo, x, y, z, size, angle], n) => {
      const spread = 1 + 0.5 * rise(2, 4, t)
      const alpha = rise(0, 0.6, t) * (1 - rise(3.3 + n * 0.12, 4.2 + n * 0.12, t))
      if (alpha > 0) quads.push({ c: [x * spread * wider, y * spread - 0.03 * t, z], kind: 0, photo, alpha, light: 0.95, u: [size * 0.8 * Math.cos(angle), 0, size * 0.8 * Math.sin(angle)], v: [0, size * 0.45, 0] })
    })
    const dials = 1 - rise(3.6, 4.5, t)
    if (dials > 0) {
      quads.push({ c: [-0.28 * wider, -0.24, 0.12], kind: 1, photo: 0, alpha: dials * 0.9, light: 1.3, u: [0.5, 0, 0.1], v: [0, 0.5, 0] })
      quads.push({ c: [0.5 * wider, 0.2, -0.5], kind: 1, photo: 0, alpha: dials * 0.7, light: 1.2, u: [0.8, 0, -0.25], v: [0, 0.8, 0.1] })
      quads.push({ c: [0.1, 0, -0.85], kind: 2, photo: 0, alpha: dials * 0.5, light: 1, u: [1.5, 0, 0], v: [0, 0.9, 0] })
      quads.push({ c: [-0.3, 0.46, 0.55], kind: 2, photo: 0, alpha: dials * 0.5, light: 1, u: [0.7, 0, 0.2], v: [0, 0.1, 0.5] })
    }
    // far ones first
    const depth = (c: number[]) => c.reduce((sum, v, i) => sum - (v - at[i]) * turn[i][2], 0)
    quads.sort((a, b) => depth(b.c) - depth(a.c))
    return {
      uniforms: {
        cam: at, rotm: [0, 1, 2].flatMap((c) => turn.map((row) => row[c])), N: Math.min(16, quads.length),
        Qc: fill(quads.map((q) => [...q.c, q.kind]), 16), Qa: fill(quads.map((q) => [q.photo, q.alpha, q.light, 0]), 16), Qu: fill(quads.map((q) => [...q.u, 0]), 16), Qv: fill(quads.map((q) => [...q.v, 0]), 16),
        focus: mix(0.72, AWAY, rise(0.2, 3, t)), aper: mix(0.05, 0.02, rise(1.6, 3.6, t)), day: rise(3.4, 4.5, t) * (dark ? 0 : 1), night: dark ? 1 : 0,
        flare: rise(0, 0.8, t) * (1 - rise(3.6, 4.8, t)) * 0.8 + 0.9 * Math.exp(-(((t - 3.4) / 0.28) ** 2)), sun: [mix(0.72, 0.1, rise(0, 4.2, t)) * wider, mix(-0.4, -0.33, rise(0, 4, t))]
      },
      look: { bloom: (dark ? 0.4 : 0.2) * (1 - rise(3.9, 5, t)), ca: 0.0045, grain: 0.055 * (1 - rise(3.7, 4.8, t)), vig: (dark ? 0.55 : 0.22) * (1 - rise(3, 4.2, t)) }
    }
  },
  flash: (t) => 0.5 * Math.exp(-(((t - 3.45) / 0.3) ** 2)),
  flashAt: (t) => [0.5 + (mix(0.72, 0.1, rise(0, 4.2, t)) * window.innerHeight) / document.documentElement.clientWidth, 0.16]
}

export const scenes: Record<SceneName, Scene> = { tunnel, drift }
