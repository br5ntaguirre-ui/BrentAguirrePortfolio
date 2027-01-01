<template>
  <!-- A CD in a sleeve the colour of the section. The disc slides out and turns while the music plays. -->
  <button v-if="hasMusic" type="button" class="player" :class="{ on: playing }" data-music @click="toggleMusic">
    <span class="case" aria-hidden="true"><i></i><b></b></span>
    <Transition name="tune" mode="out-in">
      <span v-if="playing && song" :key="song.src" class="tune"><span class="sr">pause music: </span><b>{{ song.title }}</b><i v-if="song.artist">{{ song.artist }}</i></span>
      <span v-else class="tune"><b>play music</b></span>
    </Transition>
  </button>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { hasMusic, playing, setUpMusic, song, toggleMusic } from '@/composables/music'

onMounted(setUpMusic)
</script>
