<template>
  <div class="spot"><div ref="slot"></div></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { held, on, paused, playing, setMusic } from '@/composables/music'
import { spotify, type Player } from '@/composables/spotify'

// Plays `song` whenever music is on, and changes over when `song` changes. Without `next`, a finished song starts again.
const props = defineProps<{ song: string; next?: () => void }>()
const emit = defineEmits<{ failed: [] }>()

const slot = ref<HTMLElement | null>(null)
let player: Player | undefined
let gone = false
let starting = true // from loading a song until it is first heard; being paused then isn't the visitor's doing
let last = 0
let wait = 0

const wanted = () => on.value && !paused.value && !held.value

// If the browser refuses to start it, Spotify's own play button is right there.
function begin() {
  starting = true
  last = 0
  player?.play()
}

// scrolling past several sections shouldn't start every song on the way
watch(() => props.song, (song) => {
  clearTimeout(wait)
  wait = window.setTimeout(() => {
    wait = 0
    starting = true
    player?.loadEntity(song)
    if (wanted()) begin()
  }, props.next ? 0 : 500)
})
watch([on, held, paused], () => {
  if (wait) return // a new song is on its way
  if (!wanted()) {
    if (playing.value) player?.pause()
  } else if (starting) begin()
  else if (!playing.value) player?.resume()
})

onMounted(async () => {
  const api = await spotify().catch(() => undefined)
  if (gone) return
  if (!api) return emit('failed')
  const first = props.song
  api.createController(slot.value!, { url: first, width: '100%', height: 80 }, (made) => {
    if (gone) return made.destroy()
    made.addListener('ready', () => {
      if (player) return
      player = made
      if (props.song !== first) made.loadEntity(props.song)
      if (wanted()) begin()
    })
    made.addListener('playback_update', ({ data }) => {
      if (gone) return
      const was = playing.value
      playing.value = !data.isPaused
      if (!data.isPaused) {
        starting = false
        last = data.position
        // started with Spotify's own button
        if (!on.value) setMusic(true)
        paused.value = false
        return
      }
      if (starting || held.value || !on.value) return
      const over = data.duration > 0 && Math.max(last, data.position) >= data.duration - 1500
      if (!over) {
        if (was) paused.value = true
      } else if (props.next) props.next()
      else {
        starting = true
        made.restart()
      }
    })
  })
})
onUnmounted(() => {
  gone = true
  clearTimeout(wait)
  playing.value = false
  player?.destroy()
})
</script>
