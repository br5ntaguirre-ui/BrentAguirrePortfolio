<template>
  <div class="spot" :class="{ changing }" :style="{ '--grow': grow }">
    <div class="bubble"><div ref="slot"></div></div>
    <i class="cd" aria-hidden="true"></i>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { held, on, paused, playing, setMusic } from '@/composables/music'
import { spotify, type Player } from '@/composables/spotify'
import { unit } from '@/composables/unit'

// Plays `song` whenever music is on, and changes over when `song` changes. Without `next`, a finished song starts again.
const props = defineProps<{ song: string; next?: () => void }>()
const emit = defineEmits<{ failed: [] }>()

const slot = ref<HTMLElement | null>(null)
let player: Player | undefined

// Spotify draws this player 80px tall and nothing else, so on very wide windows it is scaled up along with the page
const grow = ref(unit())
const resize = () => (grow.value = unit())
let gone = false
let starting = true // from loading a song until it is first heard; being paused then isn't the visitor's doing
let last = 0
let wait = 0

// Spotify gives sites no volume control, so songs can't fade. Instead the old one stops, the player closes into a spinning CD,
// and it opens again once the new one can be heard.
const CLOSING = 400
const changing = ref(false)
let opening = 0
function open() {
  clearTimeout(opening)
  changing.value = false
}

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
  clearTimeout(opening)
  const change = () => {
    wait = 0
    starting = true
    player?.loadEntity(song)
    if (wanted()) begin()
    opening = window.setTimeout(open, wanted() ? 2500 : 600) // in case it never starts
  }
  const close = () => {
    if (!player) return change()
    changing.value = true
    starting = true
    if (playing.value) player.pause()
    wait = window.setTimeout(change, CLOSING)
  }
  wait = window.setTimeout(close, props.next ? 0 : 500)
})
watch([on, held, paused], () => {
  if (wait) return // a new song is on its way
  if (!wanted()) {
    if (playing.value) player?.pause()
  } else if (starting) begin()
  else if (!playing.value) player?.resume()
})

onMounted(async () => {
  window.addEventListener('resize', resize)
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
      if (changing.value && wait) { // the old song, on its way out
        playing.value = false
        return
      }
      const was = playing.value
      playing.value = !data.isPaused
      if (!data.isPaused) {
        starting = false
        last = data.position
        if (changing.value) {
          clearTimeout(opening)
          opening = window.setTimeout(open, 350) // long enough to see the CD turn
        }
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
  window.removeEventListener('resize', resize)
  clearTimeout(wait)
  clearTimeout(opening)
  playing.value = false
  player?.destroy()
})
</script>
