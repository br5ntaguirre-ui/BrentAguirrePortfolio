<template>
  <img :src="`/images/art/${name}${dark ? '-dark' : ''}.jpg`" alt="" />
</template>

<script setup lang="ts">
import { dark } from '@/composables/theme'

// A header photo. Each one has a night version for dark mode, named <name>-dark.jpg.
// (Keep the template to one element, so class and alt land on the image.)
defineProps<{ name: string }>()
</script>
