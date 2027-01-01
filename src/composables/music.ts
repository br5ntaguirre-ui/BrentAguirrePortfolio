import { computed, ref } from 'vue'
import daily from '@/data/songs-of-the-day.json'
import music from '@/data/music.json'

// Songs play in Spotify's own player. music.json has one link per section: home, projects, esss, kbt, other or contact.
// A section without a song keeps the last one going.
const songs = music as Record<string, string>
export const hasMusic = Object.keys(songs).length > 0

const section = ref(Object.keys(songs)[0])
export const song = computed(() => songs[section.value])

export const on = ref(false) // the visitor wants music
export const paused = ref(false) // they stopped it with Spotify's own button, so changing section shouldn't start it again
export const held = ref(false) // a video with sound has the floor, or the visitor is in another browser tab
export const playing = ref(false) // a song can be heard right now

// On the contact page the three songs of the day take over from the player in the corner.
// Each line in songs-of-the-day.json is a Spotify track link; anything after it, such as the title, is only there to read.
const ids = (daily.tracks as string[]).map((line) => line.match(/track[/:](\w{22})/)?.[1]).filter(Boolean)
export const dailySongs = [...new Set(ids)].map((id) => `https://open.spotify.com/track/${id}`)
const page = ref('')
export const dailyOpen = computed(() => page.value === 'contact' && dailySongs.length > 0)

function saved() {
  try {
    return localStorage.getItem('music')
  } catch {
    return null
  }
}

export function setMusic(wanted: boolean) {
  ignoreGestures()
  on.value = wanted
  paused.value = false
  try {
    localStorage.setItem('music', wanted ? 'on' : 'off')
  } catch {
    // storage can be blocked; the button still works for this visit
  }
}

// For videos with sound: the music steps aside, then comes back if it was on.
let videos = false
const settle = () => (held.value = videos || document.hidden)
export function holdMusic() {
  videos = true
  settle()
}
export function releaseMusic() {
  videos = false
  settle()
}

// Browsers refuse sound until a click or key press, so for someone who left music on last time, their first one brings it back.
const gestures = ['click', 'keydown'] as const
function firstGesture(event: Event) {
  const target = event.target as Element | null
  // the music button speaks for itself, and links that leave the site shouldn't set off a song on the way out
  if (target?.closest?.('[data-music], a[href^="http"], a[href^="mailto"]')) return
  if (event instanceof KeyboardEvent && ['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return
  ignoreGestures()
  on.value = true
}
function ignoreGestures() {
  gestures.forEach((name) => window.removeEventListener(name, firstGesture, true))
}

export function setUpMusic() {
  // <body> already says which page is open and, on the media page, which part is on screen
  const { dataset } = document.body
  const follow = () => {
    page.value = dataset.page ?? ''
    const now = [dataset.strip, dataset.page].find((name) => name && songs[name])
    if (now) section.value = now
  }
  new MutationObserver(follow).observe(document.body, { attributes: true, attributeFilter: ['data-page', 'data-strip'] })
  follow()
  document.addEventListener('visibilitychange', settle)
  if (saved() === 'on') gestures.forEach((name) => window.addEventListener(name, firstGesture, true))
}

// Spotify doesn't share its sound with other sites, so these levels move like a song while one plays, without following its beat.
export const BANDS = 48
const levels = new Float32Array(BANDS)
export function songLevels() {
  if (!playing.value) return levels.fill(0)
  const t = performance.now() / 1000
  for (let n = 0; n < BANDS; n++) {
    const swell = 0.5 + 0.5 * Math.sin(t * (0.7 + (n % 7) * 0.13) + n * 1.9)
    const hit = Math.exp(-5 * ((t * 1.5 + ((n * 5) % 8) / 8) % 1))
    levels[n] = (0.16 + 0.34 * swell + 0.4 * hit * swell) * (1 - (0.45 * n) / BANDS)
  }
  return levels
}
