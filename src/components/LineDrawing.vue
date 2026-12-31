<template>
  <svg class="drawing" viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" role="img" :aria-label="alt">
    <g v-if="name === 'frame'">
      <path d="M16 108 80 140l64-32-64-32zM16 108v9l64 32 64-32v-9M80 140v9" />
      <path class="paper" d="m104 84 16 8V36l-16-8z" />
      <path class="paper" d="m60 68 60-30v18L60 86z" />
      <path class="paper" d="m44 114 16 8V66l-16-8z" />
      <path class="paper blue" d="m82 52 16-8v30l-16 8z" />
      <path class="orange" d="M90 78v18" />
    </g>
    <g v-else-if="name === 'motion'">
      <rect x="22" y="52" width="58" height="58" rx="8" />
      <circle cx="51" cy="81" r="20" />
      <circle v-for="[x, y] in [[30, 60], [72, 60], [30, 102], [72, 102]]" :key="`${x}${y}`" :cx="x" :cy="y" r="2.6" />
      <path class="orange" stroke-width="4" stroke-linecap="butt" stroke-dasharray="4 1.6" d="M51 69h71a12 12 0 0 1 0 24H51a12 12 0 0 1 0-24z" />
      <circle class="blue" cx="51" cy="81" r="4" />
      <circle class="blue" cx="122" cy="81" r="4" />
      <path d="M106 126h32M122 98v28" />
    </g>
    <g v-else-if="name === 'electronics'">
      <rect x="30" y="26" width="100" height="84" rx="5" />
      <rect x="20" y="72" width="20" height="18" class="paper" />
      <g v-for="x in [42, 63, 84, 105]" :key="x">
        <rect :x="x" y="36" width="14" height="26" />
        <path :d="`M${x + 4} 44h6v8h-6z`" />
      </g>
      <rect x="58" y="78" width="46" height="13" />
      <path d="M62 78v-4m8 4v-4m8 4v-4m8 4v-4m8 4v-4M62 91v4m8-4v4m8-4v4m8-4v4m8-4v4" />
      <path class="blue" stroke-width="3" d="M116 104c0 26-26 18-40 24s-20 14-34 16" />
      <path class="orange" stroke-width="3" d="M122 104c2 34-20 30-36 34s-14 8-22 10" />
    </g>
    <g v-else-if="name === 'first cut'">
      <path d="M66 14h28v26l-5 8H71l-5-8zM66 40h28" />
      <path class="blue" d="M74 48v42l6 8 6-8V48M74 62l12-8M74 74l12-8M74 86l12-8" />
      <path d="M12 98h60M88 98h60v34H12V98M72 98v10h16V98" />
      <path class="orange" stroke-width="3" stroke-dasharray=".1 7" d="M94 90c8-14 18-18 28-14M66 90c-6-10-14-12-22-8" />
    </g>
    <g v-else-if="name === 'cad'">
      <path class="paper" d="M72.2 86.1 123.3 115.6 82.4 139.2 31.3 109.7z" />
      <path class="paper" d="M123.3 127.4 82.4 151.0 82.4 139.2 123.3 115.6z" />
      <path class="paper" d="M62.0 38.9 72.2 44.8 31.3 68.4 21.1 62.5z" />
      <path class="paper" d="M72.2 86.1 31.3 109.7 31.3 68.4 72.2 44.8z" />
      <path class="paper" d="M21.1 115.6 82.4 151.0 82.4 139.2 31.3 109.7 31.3 68.4 21.1 62.5z" />
      <circle class="blue" r="9.5" transform="matrix(-.866 .5 0 -1 51.8 75.5)" />
      <circle class="blue" r="9.5" transform="matrix(.866 .5 -.866 .5 79.4 113.8)" />
      <path d="M18.1 117.4L3.8 125.6M79.4 152.8L65.1 161.0" />
      <path class="orange" stroke-width="2.4" d="M6.8 123.9L68.1 159.3" />
      <path class="paper" d="M118 34v25l6-5 4.5 9 4.5-2-4.5-9h8z" />
    </g>
    <g v-else-if="name === 'assembly'">
      <path class="orange" stroke-width="2.4" stroke-dasharray="9 5 .1 5" d="M80 8v146" />
      <path class="paper" d="M74 30v22a6 3.5 0 0 0 12 0V30" />
      <path class="paper" d="M95.0 20.0v10L87.5 37.5 72.5 37.5 65.0 30.0v-10" />
      <path class="paper" d="M95.0 20.0 87.5 27.5 72.5 27.5 65.0 20.0 72.5 12.5 87.5 12.5zM87.5 27.5v10M72.5 27.5v10" />
      <path class="paper" d="M125.0 74.0 80.0 100.0 35.0 74.0 35.0 80.0 80.0 106.0 125.0 80.0z" />
      <path class="paper" d="M80.0 48.0 125.0 74.0 80.0 100.0 35.0 74.0zM80.0 100.0v6" />
      <ellipse class="blue" cx="80" cy="74" rx="8.6" ry="5" />
      <path class="paper" d="M125.0 108.0 80.0 134.0 35.0 108.0 35.0 114.0 80.0 140.0 125.0 114.0z" />
      <path class="paper" d="M80.0 82.0 125.0 108.0 80.0 134.0 35.0 108.0zM80.0 134.0v6" />
      <ellipse class="blue" cx="80" cy="108" rx="8.6" ry="5" />
      <path class="paper" d="M93.0 140.0v8L86.5 154.5 73.5 154.5 67.0 148.0v-8" />
      <path class="paper" d="M93.0 140.0 86.5 146.5 73.5 146.5 67.0 140.0 73.5 133.5 86.5 133.5zM86.5 146.5v8M73.5 146.5v8" />
      <ellipse class="blue" cx="80" cy="140" rx="6" ry="3.5" />
    </g>
    <g v-else-if="name === 'pitch'">
      <path class="paper" d="M49 88 24 138a6 6 0 0 0 11 5l27-49z" />
      <circle class="paper" cx="62" cy="78" r="21" />
      <path stroke-width="1" d="M81.1 69.2L66.1 98.6M75.3 61.8L56.7 98.3M67.3 57.7L48.7 94.2M57.9 57.4L42.9 86.8M82.6 73.9L53.2 58.9M82.3 83.3L45.8 64.7M78.2 91.3L41.7 72.7M70.8 97.1L41.4 82.1" />
      <path stroke-width="4" class="blue" d="m42.5 92.5 20 10.5" />
      <path class="paper" d="M88 16h46a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10h-26L94 84V72h-6a10 10 0 0 1-10-10V26a10 10 0 0 1 10-10z" />
      <path class="orange" stroke-width="2.4" d="M106 52c0-5-6-7-6-14a11 11 0 0 1 22 0c0 7-6 9-6 14zM107 57h8M109 61h4" />
      <path d="M111 52v-9l-4-4m4 4 4-4" />
    </g>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ name: string; alt: string }>()
</script>
