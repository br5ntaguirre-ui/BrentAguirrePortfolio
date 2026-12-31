<template>
  <div class="page">
    <main>
      <h1><span class="wide">get in touch.</span><span class="narrow">contact</span></h1>
      <ul class="mail">
        <li v-for="mail in emails" :key="mail.address">
          <span>{{ mail.use }}</span>
          <a :href="`mailto:${mail.address}`">{{ mail.address }} <i aria-hidden="true">↗</i></a>
        </li>
      </ul>
      <AppLinks :links="links" />
      <p class="where">SFU Burnaby<br />Engineering Science</p>
    </main>
    <figure class="art">
      <ArtPhoto class="full" name="contact" alt="Evergreens on the shore of Garibaldi Lake, reflected in turquoise water" />
      <figcaption>Garibaldi Lake</figcaption>
    </figure>
  </div>
</template>

<script setup lang="ts">
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'

const emails = [
  { use: 'job opportunities', address: 'br5ntaguirre@gmail.com' },
  { use: 'sponsors and @1030kbt', address: 'kaboomtoon@gmail.com' }
]

const links: AppLink[] = [
  { app: 'linkedin', label: 'LinkedIn', href: 'https://ca.linkedin.com/in/brent-aguirre-84153b336' },
  { app: 'instagram', label: 'Instagram', href: 'https://instagram.com/1030kbt' }
]
</script>
