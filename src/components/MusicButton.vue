<template>
  <template v-if="hasMusic || dailyOpen">
    <!-- Off, it is a CD in a sleeve the colour of the section. On, Spotify's player takes its place. -->
    <button v-if="!on" type="button" class="player" data-music @click="start">
      <span class="case" aria-hidden="true"><i></i><b></b></span>
      <span class="tune"><b>play music</b><i v-if="failed" role="status">Spotify didn’t load, try again</i></span>
    </button>
    <div v-else-if="!dailyOpen" class="player deck" data-music role="group" aria-label="music">
      <SpotifyPlayer :song="song" @failed="fail" />
      <button type="button" aria-label="turn music off" title="turn music off" @click="setMusic(false)">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
    </div>
  </template>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SpotifyPlayer from '@/components/SpotifyPlayer.vue'
import { dailyOpen, hasMusic, on, setMusic, setUpMusic, song } from '@/composables/music'

const failed = ref(false)

function start() {
  failed.value = false
  setMusic(true)
}
function fail() {
  failed.value = true
  setMusic(false)
}

onMounted(setUpMusic)
</script>
