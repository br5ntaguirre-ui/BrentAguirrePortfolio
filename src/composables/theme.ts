import { nextTick, ref } from 'vue'

// index.html puts the saved choice on <html> before the first paint; this keeps it in step afterwards.
const root = document.documentElement
export const dark = ref(root.classList.contains('dark'))

type Fading = Document & { startViewTransition?: (update: () => Promise<void>) => unknown }

export function toggleDark() {
  const next = !dark.value
  try {
    localStorage.setItem('theme', next ? 'dark' : 'light')
  } catch {
    // storage can be blocked; the button still works for this visit
  }
  const update = async () => {
    dark.value = next
    root.classList.toggle('dark', next)
    await nextTick()
    // give the other set of header photos a moment, so they fade in with everything else
    const photos = [...document.querySelectorAll<HTMLImageElement>('.art img')].map((img) => img.decode().catch(() => {}))
    await Promise.race([Promise.all(photos), new Promise((done) => setTimeout(done, 500))])
  }
  const page = document as Fading
  if (!page.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) update()
  else page.startViewTransition(update)
}
