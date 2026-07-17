<template>
  <nav class="nav" aria-label="site">
    <div class="nav-inner">
      <RouterLink to="/" class="brand" aria-label="home">ba</RouterLink>
      <ul>
        <li><RouterLink to="/">home</RouterLink></li>
        <li><RouterLink to="/projects">projects</RouterLink></li>
        <li><RouterLink to="/esss">esss</RouterLink></li>
        <li><RouterLink to="/kbt">@1030kbt</RouterLink></li>
        <li><button type="button" class="contact-link" @click="open">contact</button></li>
      </ul>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useContactDialog } from '@/composables/useContactDialog'

const { open } = useContactDialog()
</script>
