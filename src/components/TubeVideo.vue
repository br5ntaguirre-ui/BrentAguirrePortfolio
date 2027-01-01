<template>
  <!-- A YouTube video in the same small browser window as SiteWindow. -->
  <figure ref="el" class="window tube">
    <div class="bar">
      <a :href="`https://www.youtube.com/watch?v=${id}`" target="_blank" rel="noopener">youtube.com <i aria-hidden="true">↗</i></a>
      <span>{{ title }}</span>
    </div>
    <div class="screen">
      <img v-if="poster" :src="poster" alt="" width="1280" height="720" loading="lazy" />
      <iframe
        v-if="started" ref="frame" :src="src" :title="title" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin" @load="send({ event: 'listening' })"
      ></iframe>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{ id: string; title: string; poster?: string }>()

// Plays without sound while it is on screen, using YouTube's own player. Nothing loads from YouTube until it is first seen.
const player = 'https://www.youtube-nocookie.com'
const src = `${player}/embed/${props.id}?${new URLSearchParams({ autoplay: '1', mute: '1', playsinline: '1', rel: '0', enablejsapi: '1', origin: location.origin })}`

const el = ref<HTMLElement | null>(null)
const frame = ref<HTMLIFrameElement | null>(null)
const started = ref(false)
let onScreen = false
let stopped = false // the visitor pressed pause, so scrolling back doesn't start it again
let seen: IntersectionObserver | undefined

const send = (message: object) => frame.value?.contentWindow?.postMessage(JSON.stringify(message), player)
const tell = (func: 'playVideo' | 'pauseVideo') => send({ event: 'command', func, args: [] })

function onMessage(event: MessageEvent) {
  if (event.origin !== player || event.source !== frame.value?.contentWindow || typeof event.data !== 'string') return
  try {
    const { info } = JSON.parse(event.data)
    const state = typeof info === 'number' ? info : info?.playerState
    if (state === 1) stopped = false
    if (state === 2 && onScreen) stopped = true
  } catch {
    // not one of the player's updates
  }
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (!started.value) started.value = onScreen
    else if (!onScreen) tell('pauseVideo')
    else if (!stopped) tell('playVideo')
  }, { threshold: 0.4 })
  if (el.value) seen.observe(el.value)
})
onUnmounted(() => {
  window.removeEventListener('message', onMessage)
  seen?.disconnect()
})
</script>
