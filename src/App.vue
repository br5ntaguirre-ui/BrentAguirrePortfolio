<template>
  <PageBuild />
  <PageIntro />
  <!-- The side strip stays mounted between pages so its colour can fade from one tab to the next. -->
  <div class="strip">
    <StripIcon />
    <RouterLink to="/" class="spine">brent aguirre</RouterLink>
  </div>
  <div class="site">
    <Navigation />
    <RouterView :key="pageKey" />
    <PageFoot />
  </div>
  <MusicButton />
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import Navigation from '@/components/Navigation.vue'
import MusicButton from '@/components/MusicButton.vue'
import PageFoot from '@/components/PageFoot.vue'
import PageBuild from '@/components/PageBuild.vue'
import PageIntro from '@/components/PageIntro.vue'
import StripIcon from '@/components/StripIcon.vue'

const route = useRoute()

// Each page's colours hang off body[data-page] (see the palettes in main.css).
watchEffect(() => {
  document.body.setAttribute('data-page', (route.meta.page as string) || 'home')
})

const pageKey = computed(() => (route.meta.page as string) || route.path)
</script>
