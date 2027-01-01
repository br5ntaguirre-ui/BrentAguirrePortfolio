import { makeBackdrop } from './backdrop'
import { rise } from './math'
import { findPieces } from './pieces'
import { scenes, type SceneName } from './scenes'

const CLEAR = 0.45 // seconds the backdrop takes to go when it is skipped

export interface Playing {
  /** clears the tunnel or the fog away at once; the pieces of the page still slide into place */
  skip(): void
  /** puts everything in place right now, for when the visitor goes to another page */
  stop(): void
  done: Promise<void>
}

/** Plays one of the two openings over the page that is already there. Gives null if this browser can't draw it,
 *  or can't have it ready within `patience` milliseconds: nobody should wait for an opening. */
export async function play(name: SceneName, { force = false, patience = 3000, started = () => {} } = {}): Promise<Playing | null> {
  const scene = scenes[name]
  const asked = performance.now()
  const making = makeBackdrop(scene.shader, scene.photos, force).catch(() => null)
  const backdrop = await Promise.race([making, new Promise<null>((resolve) => setTimeout(resolve, patience, null))])
  if (!backdrop || performance.now() - asked > patience) {
    making.then((late) => late?.drop())
    return null
  }

  const root = document.documentElement
  const dark = root.classList.contains('dark')
  const pieces = findPieces()
  const inks = pieces.map(({ el }) => {
    const style = getComputedStyle(el)
    return ['--ink', '--soft'].map((key) => [key, style.getPropertyValue(key)])
  })
  backdrop.canvas.className = 'backdrop'
  const flash = document.createElement('div')
  flash.className = 'flash'
  document.body.append(backdrop.canvas, flash)
  root.classList.add('go')

  let t = 0
  let rate = 1
  let last = 0
  let skipped = 0 // seconds since skip was pressed
  let over = false
  let slow = 0 // stuttering frames in a row, the worst ones counted three times
  let finish = () => {}
  const done = new Promise<void>((resolve) => (finish = resolve))

  function frame(time: number) {
    // a dropped frame or a hidden tab pauses the opening rather than cutting a piece out of it
    if (over) return
    const passed = last ? Math.min(0.1, (time - last) / 1000) : 0
    // if it stutters for real, drop the backdrop and just bring the page in
    const took = last ? time - last : 0
    slow = took > 70 ? slow + (took > 160 ? 3 : 1) : 0
    if (slow > 11) skip()
    last = time
    t += passed * rate
    if (rate > 1) skipped += passed
    if (t >= (skipped ? scene.docked : scene.end) && !(skipped && skipped < CLEAR)) return stop()
    show(t)
    requestAnimationFrame(frame)
  }
  function show(t: number) {
    const gone = rise(0, CLEAR, skipped)
    if (gone < 1) {
      const { uniforms, look } = scene.paint(t, pieces, dark)
      backdrop!.draw(t, uniforms, look)
    }
    backdrop!.canvas.style.opacity = String((1 - rise(...scene.clear, t)) * (1 - gone))
    const ink = Math.max(rise(...scene.ink, t), gone)
    pieces.forEach((piece, n) => {
      const { transform, opacity, light } = scene.pose(piece, t)
      const { style } = piece.el
      const { x0, y0 } = piece.box()
      const [vx, vy] = name === 'tunnel' ? scene.flashAt(t) : [0.5, 0.5]
      style.transformOrigin = `${vx * document.documentElement.clientWidth - x0}px ${vy * window.innerHeight - y0}px`
      style.transform = transform
      style.opacity = String(opacity)
      style.filter = light > 1.01 || light < 0.99 ? `brightness(${light.toFixed(3)})` : ''
      // words start out white, for the dark behind them
      if (!dark && (piece.role === 'title' || piece.role === 'rest')) {
        for (const [key, own] of inks[n]) style.setProperty(key, `color-mix(in srgb, ${own} ${(ink * 100).toFixed(1)}%, #fff)`)
        style.color = 'var(--ink)'
      }
    })
    const [fx, fy] = scene.flashAt(t)
    flash.style.opacity = (scene.flash(t) * (1 - gone)).toFixed(3)
    flash.style.setProperty('--at', `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`)
  }
  // the pieces were measured for this width, so a turned phone just gets the page
  const wide = root.clientWidth
  const turned = () => root.clientWidth !== wide && stop()
  window.addEventListener('resize', turned)
  backdrop.canvas.addEventListener('webglcontextlost', () => skip())
  function stop() {
    if (over) return
    over = true
    window.removeEventListener('resize', turned)
    for (const { el } of pieces) for (const key of ['transform', 'transform-origin', 'opacity', 'filter', 'color', '--ink', '--soft']) el.style.removeProperty(key)
    flash.remove()
    backdrop!.drop()
    finish()
  }

  show(0)
  started()
  requestAnimationFrame(frame)
  const skip = () => {
    if (rate > 1) return
    rate = Math.max(1.01, (scene.docked - t) / 1.7)
  }
  return { skip, stop, done }
}
