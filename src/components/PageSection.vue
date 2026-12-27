<template>
  <section class="s">
    <h2>{{ title }}</h2>
    <div class="c"><slot /></div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string }>()
</script>
