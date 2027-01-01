<template>
  <!-- Opening the site: a railway tunnel or a 3D drift, with the page's own pieces flying into place (src/intro).
       It has sound. Most browsers hold sound back until a click, so then this button plays the opening again with it. -->
  <div class="remote" @pointerenter="keep" @focusin="keep" @pointerleave="leaveSoon" @focusout="leaveSoon">
    <Transition name="remote">
      <button v-if="offer" type="button" data-music @click="press">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
          <path :d="offer === 'mute' ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11'" />
        </svg>
        {{ offer === 'mute' ? 'mute' : 'play with sound' }}
      </button>
    </Transition>
    <Transition name="remote">
      <button v-if="skippable" type="button" data-music @click="skip">skip intro</button>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { playing as songPlaying } from '@/composables/music'
import type { Playing } from '@/intro/play'
import type { SceneName } from '@/intro/scenes'

// index.html adds .opening to <html> before the first paint and picks which opening it is.
const root = document.documentElement
const route = useRoute()
const name = root.dataset.intro as SceneName | undefined
const skippable = ref(false)
const offer = ref<'sound' | 'mute' | null>(null)
const inputs = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
let running: Playing | null = null
let sound: typeof import('@/intro/sound') | undefined
let timer = 0
let visit = 0 // goes up with every change of page

function skip() {
  skippable.value = false
  running?.skip()
  sound?.stopSound()
  if (offer.value === 'mute') offer.value = null
}
// scrolling, clicking or typing anywhere else skips it too
function touched(event: Event) {
  if ((event.target as Element | null)?.closest?.('.remote')) return
  if (event instanceof KeyboardEvent && ['Tab', 'Shift'].includes(event.key)) return
  skip()
}
const listen = (on: boolean) => inputs.forEach((input) => (on ? window.addEventListener(input, touched, { passive: true }) : window.removeEventListener(input, touched)))

const keep = () => clearTimeout(timer)
function leaveSoon() {
  keep()
  // stays a little while after the opening has finished
  if (!running) timer = window.setTimeout(() => (offer.value = null), 6000)
}

async function begin(aloud: boolean) {
  const here = visit
  const { play } = await import('@/intro/play')
  sound ??= await import('@/intro/sound')
  return play(name!, {
    force: new URLSearchParams(location.search).has('intro'),
    // about four seconds after the address was entered, a page that is still empty has waited long enough
    patience: aloud ? 8000 : Math.max(1200, 4000 - performance.now()),
    started: () =>
      sound!.startSound(name!).then((heard) => {
        if (aloud && here !== visit) return
        offer.value = heard ? 'mute' : 'sound'
        skippable.value = true
      })
  })
}
async function open(aloud: boolean) {
  const here = visit
  running = await begin(aloud).catch(() => null) // a file that didn't arrive
  if (aloud && here !== visit) {
    // another page was picked before the replay could start
    running?.stop()
    sound?.stopSound()
    running = null
  }
  if (!running) {
    root.classList.remove('opening', 'go')
    if (aloud) return
    // no way to draw it here, so the calm version takes over
    root.classList.add('building')
    window.dispatchEvent(new Event('build'))
    return
  }
  listen(true)
  await running.done
  running = null
  skippable.value = false
  listen(false)
  root.classList.remove('opening', 'go')
  // the last notes are still ringing
  if (offer.value === 'mute') timer = window.setTimeout(() => (offer.value = null), 1600)
  else leaveSoon()
}

function press() {
  keep()
  if (offer.value === 'mute') {
    sound?.stopSound()
    offer.value = null
    return
  }
  offer.value = null
  if (running) {
    running.done.then(again)
    running.stop()
  } else again()
}
function again() {
  window.scrollTo({ top: 0, behavior: 'instant' })
  root.classList.add('opening')
  open(true)
}

watch(() => route.path, () => {
  visit++
  running?.stop()
  sound?.stopSound()
  offer.value = null
})
watch(songPlaying, (now) => now && sound?.stopSound())
onMounted(async () => {
  if (!name || !root.classList.contains('opening')) return
  // the pieces are measured, so the font and the header photo have to be in first
  const photos = [...document.querySelectorAll<HTMLImageElement>('.art img')].map((img) => img.decode().catch(() => {}))
  await Promise.race([Promise.all([document.fonts.ready, ...photos]), new Promise((done) => setTimeout(done, 1200))])
  open(false)
})
onUnmounted(() => {
  listen(false)
  sound?.stopSound()
})
</script>
