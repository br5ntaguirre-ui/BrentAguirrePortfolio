<template>
  <PageBuild />
  <!-- The side strip stays mounted between pages so its colour can fade from one tab to the next. -->
  <div class="strip">
    <RouterLink to="/" class="spine">brent aguirre</RouterLink>
  </div>
  <div class="site">
    <Navigation />
    <RouterView :key="pageKey" />
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import Navigation from '@/components/Navigation.vue'
import Footer from '@/components/Footer.vue'
import PageBuild from '@/components/PageBuild.vue'

const route = useRoute()

// Each page's colours hang off body[data-page] (see the palettes in main.css).
watchEffect(() => {
  document.body.setAttribute('data-page', (route.meta.page as string) || 'home')
})

const pageKey = computed(() => (route.meta.page as string) || route.path)
</script>
