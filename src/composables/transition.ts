type Fading = Document & { startViewTransition?: (update: () => Promise<void>) => { ready: Promise<void>; finished: Promise<void>; skipTransition(): void } }

const root = document.documentElement
let latest = 0

// Cross-fades the page around `update`. `move` picks one of the tab moves in main.css; without it everything just fades.
// Visitors who ask for less motion get the fade without the drift; browsers without view transitions get the change straight away.
export function crossfade(update: () => Promise<void>, move?: string) {
  const page = document as Fading
  if (!page.startViewTransition) {
    update()
    return
  }
  const turn = ++latest
  if (move) root.dataset.move = move
  else delete root.dataset.move
  const fade = page.startViewTransition(update)
  fade.ready.catch(() => {}) // a newer one took over
  // While it runs, the browser gives every click to the page as a whole. One on the tab bar still has to count:
  // end the fade and pass the click on.
  const pass = async ({ target, button, clientX, clientY, ctrlKey, metaKey, shiftKey }: MouseEvent) => {
    if (target !== root || button || ctrlKey || metaKey || shiftKey) return
    fade.skipTransition()
    await fade.finished.catch(() => {})
    document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('.top :is(a, button)')?.click()
  }
  window.addEventListener('click', pass)
  fade.finished.catch(() => {}).then(() => {
    window.removeEventListener('click', pass)
    if (turn === latest) delete root.dataset.move
  })
}

// Gives the header photos up to `limit` ms to load, so they arrive with the rest of the page.
export async function photosReady(limit: number) {
  const photos = [...document.querySelectorAll<HTMLImageElement>('.art img')].map((img) => img.decode().catch(() => {}))
  await Promise.race([Promise.all(photos), new Promise((done) => setTimeout(done, limit))])
}
