<template>
  <!-- chrome clover defs, referenced by <use href="#cloverArt"> across pages -->
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
      <linearGradient id="chromeG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F6F8FA" /><stop offset=".3" stop-color="#DDE3E9" />
        <stop offset=".47" stop-color="#AAB4BF" /><stop offset=".52" stop-color="#6E7883" />
        <stop offset=".78" stop-color="#DDE3E9" /><stop offset="1" stop-color="#F6F8FA" />
      </linearGradient>
      <linearGradient id="chromeE" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" /><stop offset="1" stop-color="#6E7883" />
      </linearGradient>
      <g id="cloverArt">
        <circle cx="50" cy="27" r="21" fill="url(#chromeG)" stroke="url(#chromeE)" stroke-width="1" />
        <circle cx="73" cy="50" r="21" fill="url(#chromeG)" stroke="url(#chromeE)" stroke-width="1" />
        <circle cx="50" cy="73" r="21" fill="url(#chromeG)" stroke="url(#chromeE)" stroke-width="1" />
        <circle cx="27" cy="50" r="21" fill="url(#chromeG)" stroke="url(#chromeE)" stroke-width="1" />
        <circle cx="50" cy="50" r="17" fill="url(#chromeG)" stroke="url(#chromeE)" stroke-width="1" />
        <circle cx="50" cy="50" r="6.5" fill="#3E464F" />
        <circle cx="48" cy="47.5" r="2.2" fill="#DDE3E9" />
      </g>
    </defs>
  </svg>

  <Navigation />
  <main>
    <RouterView :key="pageKey" />
  </main>
  <Footer />
  <ContactDialog />
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import Navigation from '@/components/Navigation.vue'
import Footer from '@/components/Footer.vue'
import ContactDialog from '@/components/ContactDialog.vue'

const route = useRoute()

// Drives the per-page brand color via body[data-page] (see main.css).
watchEffect(() => {
  const page = (route.meta.page as string) || 'home'
  document.body.setAttribute('data-page', page)
})

// Re-mount (and replay the pageIn animation) per page, but not between
// /projects and /projects/:slug — those share one component instance.
const pageKey = computed(() => (route.meta.page as string) || route.path)
</script>
