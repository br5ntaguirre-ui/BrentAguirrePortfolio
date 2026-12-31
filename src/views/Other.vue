<template>
  <section id="other" class="part" data-part="other">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="other" />
        <i class="dots"></i>
      </div>
      <div class="cap"><h1>other media</h1></div>
    </div>

    <div class="main">
      <PageSection v-for="item in items" :key="item.title" :title="item.title">
        <p>{{ item.text }}</p>
        <AppLinks v-if="item.links.length" :links="item.links" />
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import PageSection from '@/components/PageSection.vue'
import other from '@/data/other.json'

// Add to src/data/other.json to grow this part. A link without an "href" shows as coming soon.
const items = other as { title: string; text: string; links: AppLink[] }[]
</script>
