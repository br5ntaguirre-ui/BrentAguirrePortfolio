import { nextTick, ref } from 'vue'
import { crossfade, photosReady } from '@/composables/transition'

// index.html puts the saved choice on <html> before the first paint; this keeps it in step afterwards.
const root = document.documentElement
export const dark = ref(root.classList.contains('dark'))

export function toggleDark() {
  const next = !dark.value
  try {
    localStorage.setItem('theme', next ? 'dark' : 'light')
  } catch {
    // storage can be blocked; the button still works for this visit
  }
  crossfade(async () => {
    dark.value = next
    root.classList.toggle('dark', next)
    await nextTick()
    await photosReady(500)
  })
}

// The address of a header photo, day or night. "esss.webp" has an ending because its plain side is see-through; the rest are jpgs.
export function artFile(name: string) {
  const [base, ending = 'jpg'] = name.split('.')
  return `/images/art/${base}${dark.value ? '-dark' : ''}.${ending}`
}
