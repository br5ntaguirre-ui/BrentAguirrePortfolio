import { computed, ref } from 'vue'
import music from '@/data/music.json'

export interface Track { title: string; artist?: string; src: string }

// Songs live in src/data/music.json and play in that order, round and round. With none listed, the button isn't shown.
export const tracks: Track[] = music.tracks
const at = ref(0)
export const track = computed<Track | undefined>(() => tracks[at.value])
export const playing = ref(false)

const gestures = ['click', 'keydown'] as const
let audio: HTMLAudioElement | undefined
let wanted = false // the visitor's choice, which outlives a pause while they are in another browser tab
let fade = 0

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

// iPhones ignore volume set from a page, so songs should be exported on the quiet side as well.
function fadeTo(level: number, done?: () => void) {
  clearInterval(fade)
  const el = audio!
  const step = (level - el.volume) / 20
  let left = 20
  fade = window.setInterval(() => {
    left -= 1
    el.volume = left ? Math.min(1, Math.max(0, el.volume + step)) : level
    if (left) return
    clearInterval(fade)
    done?.()
  }, 40)
}

function player() {
  if (audio) return audio
  audio = new Audio(tracks[at.value].src)
  audio.volume = 0
  audio.loop = tracks.length === 1
  audio.addEventListener('ended', () => {
    at.value = (at.value + 1) % tracks.length
    audio!.src = tracks[at.value].src
    start()
  })
  audio.addEventListener('playing', () => (playing.value = true))
  audio.addEventListener('pause', () => (playing.value = false))
  return audio
}

async function start() {
  wanted = true
  const el = player()
  try {
    await el.play()
  } catch {
    return false // the browser wants a click first, or the file is missing
  }
  // switched off, or the page was hidden, while the song was still loading
  if (!wanted || document.hidden) {
    el.pause()
    return true
  }
  playing.value = true // pressed again mid-fade, it never stopped, so no event says so
  if ('mediaSession' in navigator && track.value) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.value.title, artist: track.value.artist ?? '' })
  }
  fadeTo(music.volume)
  return true
}

function stop() {
  wanted = false
  if (audio) fadeTo(0, () => audio!.pause())
}

export function toggleMusic() {
  ignoreGestures()
  if (wanted && playing.value) {
    save('off')
    playing.value = false
    stop()
  } else {
    save('on')
    start()
  }
}

// Browsers refuse sound until the visitor clicks or presses a key, so the first one anywhere on the page starts it.
async function firstGesture(event: Event) {
  const target = event.target as Element | null
  // the music button speaks for itself, and links that leave the site shouldn't set off a song on the way out
  if (target?.closest?.('[data-music], a[href^="http"], a[href^="mailto"]')) return
  if (event instanceof KeyboardEvent && ['Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return
  if (await start()) ignoreGestures()
}

function ignoreGestures() {
  gestures.forEach((name) => window.removeEventListener(name, firstGesture, true))
}

export function setUpMusic() {
  if (!tracks.length) return
  // quiet while the visitor is in another browser tab, back when they return
  document.addEventListener('visibilitychange', () => {
    if (!wanted || !audio) return
    if (document.hidden) audio.pause()
    else start()
  })
  if (saved() === 'off') return
  gestures.forEach((name) => window.addEventListener(name, firstGesture, true))
}
