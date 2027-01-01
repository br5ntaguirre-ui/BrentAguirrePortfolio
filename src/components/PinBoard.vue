<template>
  <!-- Polaroids pinned up at odd angles. Videos play in them without sound while they are on screen, and picking one shows it large. -->
  <ul ref="board" class="board">
    <li v-for="(piece, n) in pieces" :key="piece.src" class="polaroid" :class="{ landscape: piece.landscape, phone: piece.whole && piece.shape! < 0.7 }">
      <button type="button" class="shot" :style="piece.whole && { aspectRatio: piece.shape }" aria-haspopup="dialog" @click="show(piece)">
        <video v-if="piece.video" :src="piece.src" :poster="piece.small" :data-n="n" muted loop playsinline preload="none" :aria-label="piece.alt" @play="playing[n] = true" @pause="playing[n] = false"></video>
        <img v-else :src="piece.small" :alt="piece.alt" width="1200" height="900" loading="lazy" />
        <span class="sr">, open larger</span>
      </button>
      <p>
        {{ piece.cap }}
        <button v-if="piece.video" type="button" class="stop" @click="toggle(n)">
          <span class="sr">{{ playing[n] ? 'Pause' : 'Play' }} {{ piece.cap }}</span>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path :d="playing[n] ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15l12-7.5z'" /></svg>
        </button>
      </p>
    </li>
  </ul>

  <!-- The browser's own dialog: Escape closes it, and focus goes back to the Polaroid that opened it. -->
  <dialog ref="sheet" class="artview" :aria-label="open?.cap" @close="closed" @click.self="shut">
    <template v-if="open">
      <video v-if="open.video" :src="open.full ?? open.src" :poster="open.small" :style="{ '--shape': open.shape }" :muted="!open.sound" :aria-label="open.alt" controls autoplay :loop="!open.full" playsinline></video>
      <img v-else :src="open.src" :alt="open.alt" :style="{ '--shape': open.shape, backgroundImage: `url(${open.small})` }" width="2048" height="1536" @click="shut" />
      <button type="button" class="shut" aria-label="close" @click="sheet?.close()">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
    </template>
  </dialog>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { holdMusic, releaseMusic } from '@/composables/music'

export interface Piece {
  src: string // the full picture, or the video
  small: string // the picture on the Polaroid, or the video's first look
  cap: string
  alt: string
  video?: boolean
  full?: string // the whole video, when the Polaroid only plays a short cut of it
  shape?: number // the large version's width divided by its height
  landscape?: boolean // a wide Polaroid instead of a tall one
  whole?: boolean // the Polaroid takes the picture's own shape, so nothing is cut off
  sound?: boolean // a video that has sound when it is opened
}

defineProps<{ pieces: Piece[] }>()

const board = ref<HTMLElement | null>(null)
const sheet = ref<HTMLDialogElement | null>(null)
const open = ref<Piece | null>(null)
const playing = reactive<Record<number, boolean>>({})
const stopped = new Set<HTMLVideoElement>() // paused by the visitor, so scrolling back doesn't start them again
let seen: IntersectionObserver | undefined

const videos = () => [...(board.value?.querySelectorAll('video') ?? [])]

function toggle(n: number) {
  const video = videos().find((v) => v.dataset.n === String(n))
  if (!video) return
  if (video.paused) {
    stopped.delete(video)
    video.play().catch(() => {})
  } else {
    stopped.add(video)
    video.pause()
  }
}

let opener: Element | null = null
let since = 0
async function show(piece: Piece) {
  opener = document.activeElement
  if (piece.sound) holdMusic()
  open.value = piece
  await nextTick()
  sheet.value?.showModal()
  since = performance.now()
}

// The second half of a double click lands on the picture that just opened, and shouldn't close it again.
function shut() {
  if (performance.now() - since > 500) sheet.value?.close()
}

async function closed() {
  open.value = null
  releaseMusic()
  await nextTick()
  // after a video in full screen the browser forgets to hand focus back
  if (document.activeElement === document.body && opener instanceof HTMLElement) opener.focus({ preventScroll: true })
}

onMounted(() => {
  seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const video = target as HTMLVideoElement
      if (!isIntersecting) video.pause()
      else if (!stopped.has(video)) video.play().catch(() => {})
    }
  }, { threshold: 0.3 })
  videos().forEach((video) => seen?.observe(video))
})
onUnmounted(() => {
  seen?.disconnect()
  releaseMusic() // the browser's back button can leave the page with a video still open
})
</script>
