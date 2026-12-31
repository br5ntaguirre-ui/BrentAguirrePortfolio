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
      <PageSection title="accounts">
        <ul class="accounts">
          <li v-for="account in accounts" :key="account.name"><AccountButton :account="account" /></li>
        </ul>
      </PageSection>
      <PageSection title="my art">
        <p>{{ other.art.text }}</p>
      </PageSection>
      <PageSection class="across pieces"><ArtWall :pieces="other.art.pieces" /></PageSection>
      <PageSection title="social media club">
        <p>{{ other.club }}</p>
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import AccountButton, { type Account } from '@/components/AccountButton.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import ArtWall from '@/components/ArtWall.vue'
import PageSection from '@/components/PageSection.vue'
import other from '@/data/other.json'

// Add to src/data/other.json to grow the list. An account without an "href" shows as coming soon,
// "colour" is the main colour of its profile picture, and "ink" is a dark text colour for a light one.
const accounts = other.accounts as Account[]
</script>
