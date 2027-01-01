// The parts of the page that fly in. They are the real elements, so this works on every page, screen size and theme.
export type Role = 'strip' | 'art' | 'panel' | 'title' | 'bar' | 'corner' | 'rest'
export interface Piece {
  el: HTMLElement
  role: Role
  nth: number // among the pieces with the same role
  box(): { x0: number; y0: number; x1: number; y1: number }
  middle(): { x: number; y: number }
}

const kinds: [Role, string][] = [
  ['strip', '.strip'],
  ['art', '.page .art'],
  ['panel', '.door'],
  ['title', '.cap, h1'],
  ['bar', '.top nav'],
  ['corner', '.player'],
  ['rest', '.s, .mail, main > .apps, .daily, .where']
]

/** Everything that can be seen right now, measured before anything moves. */
export function findPieces(): Piece[] {
  const scrolled = window.scrollY
  return kinds.flatMap(([role, selector]) => {
    const found = [...document.querySelectorAll<HTMLElement>(selector)].filter((el) => !el.parentElement?.closest(selector)).map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width && r.bottom > 0 && r.top < window.innerHeight)
    return found.map(({ el, r }, nth) => {
      const fixed = role === 'strip' || role === 'bar' || role === 'corner'
      const up = () => (fixed ? 0 : window.scrollY - scrolled)
      const box = () => ({ x0: r.left, y0: r.top - up(), x1: r.right, y1: r.bottom - up() })
      return { el, role, nth, box, middle: () => ({ x: (r.left + r.right) / 2, y: (Math.max(0, r.top) + Math.min(window.innerHeight, r.bottom)) / 2 - up() }) }
    })
  })
}
