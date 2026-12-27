<template>
  <header class="top">
    <nav aria-label="Site">
      <RouterLink to="/">home</RouterLink>
      <RouterLink to="/projects">projects</RouterLink>
      <RouterLink to="/esss">esss</RouterLink>
      <RouterLink to="/kbt">@1030kbt</RouterLink>
      <RouterLink to="/contact">contact</RouterLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>
