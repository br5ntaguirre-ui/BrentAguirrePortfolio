<template>
  <!-- Extra reading that stays folded away until someone asks for it. -->
  <div class="more" :class="{ open }">
    <button type="button" :aria-expanded="open" :aria-controls="id" @click="open = !open">{{ label }}<i aria-hidden="true"></i></button>
    <div :id="id" class="fold"><div><slot /></div></div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ label: string }>()
const open = ref(false)
const id = props.label.replace(/\W+/g, '-')
</script>
