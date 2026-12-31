<template>
  <ul class="wall">
    <li v-for="piece in pieces" :key="piece.src">
      <button type="button" aria-haspopup="dialog" @click="show(piece)">
        <img :src="piece.small" :alt="piece.alt" width="1200" height="900" loading="lazy" />
        <span class="sr">, open larger</span>
      </button>
    </li>
  </ul>

  <!-- The browser's own dialog: Escape closes it, and focus goes back to the picture that opened it. -->
  <dialog ref="sheet" class="artview" aria-label="artwork" @close="open = null" @click="sheet?.close()">
    <template v-if="open">
      <img :src="open.src" :alt="open.alt" width="2048" height="1536" />
      <button type="button" class="shut" aria-label="close">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
    </template>
  </dialog>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

interface Piece { src: string; small: string; alt: string }

defineProps<{ pieces: Piece[] }>()

const sheet = ref<HTMLDialogElement | null>(null)
const open = ref<Piece | null>(null)

async function show(piece: Piece) {
  open.value = piece
  await nextTick()
  sheet.value?.showModal()
}
</script>
