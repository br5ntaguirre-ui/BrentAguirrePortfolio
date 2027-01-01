<template>
  <!-- All the icons are stacked here; main.css ("side strip icon") shows the one for the open tab or media part.
       Pressing it goes back to the top of the page. -->
  <button type="button" class="signs" ref="signs" aria-label="Back to the top of the page" title="Back to the top" @click="toTop">
    <svg aria-hidden="true" class="sign home" viewBox="0 0 68 68">
      <path pathLength="1" d="M7 33 34 9l27 24" />
      <path pathLength="1" d="M14 28v31h40V28" />
      <path pathLength="1" d="M27 59V42h14v17" />
    </svg>
    <!-- a gear with a jumper wire running out of it, stripped at the end -->
    <svg aria-hidden="true" class="sign projects" viewBox="0 0 68 68">
      <path pathLength="1" :d="gear" />
      <path pathLength="1" d="M28 35a7 7 0 1 1 .1 0c0 17 10 25 28 25" />
      <path pathLength="1" class="tip" d="M57 60h8" />
    </svg>
    <img class="sign esss" src="/images/esss-logo.png" alt="" />
    <img class="sign kbt" src="/images/kbt-avatar-head.png" alt="" />
    <!-- a stack of posts with a play button -->
    <svg aria-hidden="true" class="sign other" viewBox="0 0 68 68">
      <path pathLength="1" d="M7 24h42v37H7z" />
      <path pathLength="1" d="M23 34v17l14-8.5z" />
      <path pathLength="1" d="M14 16h43v37M21 8h43v37" />
    </svg>
    <svg aria-hidden="true" class="sign contact" viewBox="0 0 68 68">
      <path pathLength="1" d="M6 15h56v39H6z" />
      <path pathLength="1" d="m6 16 28 23 28-23" />
    </svg>
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const signs = ref<HTMLElement | null>(null)

// One turn on the way up. The page glides, or jumps for visitors who turned animations off (html scroll-behavior in main.css).
function toTop() {
  signs.value?.animate([{ rotate: '0turn' }, { rotate: '1turn' }], { duration: 800, easing: 'cubic-bezier(.3,0,.1,1)' })
  window.scrollTo({ top: 0 })
}

// eight teeth around (28, 28): each one steps out to radius 25 and back to 18.5
const gear = `M${Array.from({ length: 8 }, (_, n) =>
  [[-0.27, 18.5], [-0.17, 25], [0.17, 25], [0.27, 18.5]]
    .map(([turn, r]) => {
      const angle = (n * Math.PI) / 4 + turn
      return `${(28 + r * Math.cos(angle)).toFixed(1)} ${(28 + r * Math.sin(angle)).toFixed(1)}`
    })
    .join('L')
).join('L')}Z`
</script>
