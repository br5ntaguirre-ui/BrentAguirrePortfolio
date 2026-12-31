<template>
  <button v-if="hasMusic" type="button" class="music" :class="{ on: playing }" data-music @click="toggleMusic">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
      <path v-for="(d, n) in bars" :key="n" :d="d" :style="{ '--n': n }" />
      <path class="off" d="M4 4l16 16" />
    </svg>
    <Transition name="tune" mode="out-in">
      <span v-if="playing && song" :key="song.src" class="tune"><span class="sr">pause music: </span><b>{{ song.title }}</b><i v-if="song.artist">{{ song.artist }}</i></span>
      <span v-else class="tune">play music</span>
    </Transition>
  </button>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { hasMusic, playing, setUpMusic, song, toggleMusic } from '@/composables/music'

const bars = ['M5 7.5v9', 'M9.7 4v16', 'M14.3 6v12', 'M19 8.5v7']

onMounted(setUpMusic)
</script>
