<template>
  <template v-if="tracks.length">
    <button type="button" class="lamp sound" data-music aria-label="background music" :title="label" :aria-pressed="playing" @click="toggleMusic">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
        <path v-for="(d, n) in bars" :key="n" :d="d" :style="{ '--n': n }" />
        <path class="off" d="M4 4l16 16" />
      </svg>
    </button>
    <p class="song" :class="{ show: naming }" aria-hidden="true">{{ track?.title }}<span v-if="track?.artist"> {{ track.artist }}</span></p>
  </template>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { playing, setUpMusic, toggleMusic, track, tracks } from '@/composables/music'

const bars = ['M5 7.5v9', 'M9.7 4v16', 'M14.3 6v12', 'M19 8.5v7']
const label = computed(() => (playing.value ? `pause ${track.value?.title}` : 'play music'))

// names the song for a few seconds whenever one starts, so nobody has to hunt for where the sound comes from
const naming = ref(false)
let timer = 0
watch([playing, track], ([on]) => {
  clearTimeout(timer)
  naming.value = on
  if (on) timer = window.setTimeout(() => (naming.value = false), 5000)
})

onMounted(setUpMusic)
onUnmounted(() => clearTimeout(timer))
</script>
