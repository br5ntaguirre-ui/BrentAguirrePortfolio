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
    <g v-else-if="name === 'camera'">
      <rect x="16" y="48" width="128" height="78" rx="13" />
      <path d="M30 48v-6h24v6M16 74h46M124 74h20" />
      <rect x="28" y="56" width="22" height="10" rx="2" />
      <rect x="62" y="54" width="12" height="8" rx="2" />
      <circle class="paper" cx="93" cy="88" r="33" />
      <circle cx="93" cy="88" r="24" />
      <circle class="blue" cx="93" cy="88" r="11" />
      <path class="orange" d="M86 82a10 10 0 0 1 6-4" />
    </g>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ name: string; alt: string }>()
</script>
