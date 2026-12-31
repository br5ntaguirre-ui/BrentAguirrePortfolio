import { computed, ref } from 'vue'
import music from '@/data/music.json'

export interface Song { title: string; artist?: string; src: string; volume?: number }

// One song per section, listed in src/data/music.json under home, projects, esss, kbt, other or contact.
// A section without a song keeps the last one going, and with no songs at all the button isn't shown.
const songs: Record<string, Song> = music.songs
export const hasMusic = Object.keys(songs).length > 0

const section = ref(Object.keys(songs)[0])
export const song = computed<Song | undefined>(() => songs[section.value])
export const playing = ref(false)

// Every song runs from the moment music is turned on, and only the one for this section can be heard.
// That way switching is a cross-fade with no loading. The levels go through Web Audio because iPhones ignore audio.volume.
const FADE = 0.35 // seconds; about three of these and the change is complete
const players = new Map<string, { el: HTMLAudioElement; level: GainNode }>()
const gestures = ['click', 'keydown'] as const
let context: AudioContext | undefined
let turn = 0
let held = false

function saved() {
  try {
    return localStorage.getItem('music')
  } catch {
    return null
  }
}

function save(choice: 'on' | 'off') {
  try {
    localStorage.setItem('music', choice)
  } catch {
    // storage can be blocked; the button still works for this visit
  }
}

function build() {
  context = new AudioContext()
  for (const { src } of Object.values(songs)) {
    if (players.has(src)) continue // two sections can share a song
    const el = new Audio(src)
    el.loop = true
    const level = context.createGain()
    level.gain.value = 0
    context.createMediaElementSource(el).connect(level).connect(context.destination)
    players.set(src, { el, level })
  }
}

function mix() {
  if (!context) return
  for (const [src, { level }] of players) {
    const heard = playing.value && src === song.value?.src
    level.gain.setTargetAtTime(heard ? song.value?.volume ?? music.volume : 0, context.currentTime, FADE)
  }
  if ('mediaSession' in navigator && song.value) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: song.value.title, artist: song.value.artist ?? '' })
  }
}

const pauseAll = () => players.forEach(({ el }) => el.pause())

async function start() {
  const mine = ++turn
  held = false
  if (!context) build()
  playing.value = true
  context!.resume().catch(() => {})
  mix()
  // a song that can't load stays silent without holding up the others
  const started = await Promise.allSettled([...players.values()].map(({ el }) => el.play()))
  if (mine === turn && started.every(({ status }) => status === 'rejected')) playing.value = false
}

function stop() {
  const mine = ++turn
  playing.value = false
  mix()
  setTimeout(() => mine === turn && pauseAll(), FADE * 4000)
}

export function toggleMusic() {
  ignoreGestures()
  save(playing.value ? 'off' : 'on')
  if (playing.value) stop()
  else start()
}

// For videos with sound: the music steps aside, then comes back if it was on. The visitor's saved choice doesn't change.
export function holdMusic() {
  if (!playing.value) return
  stop()
  held = true
}

export function releaseMusic() {
  if (held) start()
}

// Browsers refuse sound until a click or key press, so for someone who left music on last time, their first one brings it back.
function firstGesture(event: Event) {
  const target = event.target as Element | null
  // the music button speaks for itself, and links that leave the site shouldn't set off a song on the way out
  if (target?.closest?.('[data-music], a[href^="http"], a[href^="mailto"]')) return
  if (event instanceof KeyboardEvent && ['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return
  ignoreGestures()
  start()
}

function ignoreGestures() {
  gestures.forEach((name) => window.removeEventListener(name, firstGesture, true))
}

export function setUpMusic() {
  if (!hasMusic) return
  // <body> already says which page is open and, on the media page, which part is on screen
  const { dataset } = document.body
  const follow = () => {
    const now = [dataset.strip, dataset.page].find((name) => name && songs[name])
    if (!now || now === section.value) return
    section.value = now
    mix()
  }
  new MutationObserver(follow).observe(document.body, { attributes: true, attributeFilter: ['data-page', 'data-strip'] })
  follow()

  // quiet while the visitor is in another browser tab, back when they return
  document.addEventListener('visibilitychange', () => {
    if (!playing.value) return
    if (document.hidden) pauseAll()
    else start()
  })
  // headphone and lock screen buttons
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('pause', stop)
    navigator.mediaSession.setActionHandler('play', start)
  }
  if (saved() === 'on') gestures.forEach((name) => window.addEventListener(name, firstGesture, true))
}
