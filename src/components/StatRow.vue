<template>
  <dl class="stats">
    <div v-for="stat in stats" :key="stat.label">
      <dt>{{ stat.label }}</dt>
      <dd>{{ stat.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
defineProps<{ stats: { value: string; label: string }[] }>()
</script>
