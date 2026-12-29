type Fading = Document & { startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> } }

const root = document.documentElement
let latest = 0

// Cross-fades the page around `update`. `move` picks one of the tab moves in main.css; without it everything just fades.
// Browsers without view transitions, and visitors who ask for less motion, get the change straight away.
export function crossfade(update: () => Promise<void>, move?: string) {
  const page = document as Fading
  if (!page.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  const turn = ++latest
  if (move) root.dataset.move = move
  else delete root.dataset.move
  page
    .startViewTransition(update)
    .finished.catch(() => {})
    .then(() => {
      if (turn === latest) delete root.dataset.move
    })
}

// Gives the header photos up to `limit` ms to load, so they arrive with the rest of the page.
export async function photosReady(limit: number) {
  const photos = [...document.querySelectorAll<HTMLImageElement>('.art img')].map((img) => img.decode().catch(() => {}))
  await Promise.race([Promise.all(photos), new Promise((done) => setTimeout(done, limit))])
}
