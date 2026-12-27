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
      <p class="boxes">
        <a v-for="link in links" :key="link.href" :href="link.href" target="_blank" rel="noopener">{{ link.label }} <i aria-hidden="true">↗</i></a>
      </p>
      <p class="where">SFU Burnaby<br />Engineering Science</p>
    </main>
    <figure class="art">
      <ArtPhoto class="full" name="contact" alt="Evergreens on the shore of Garibaldi Lake, reflected in turquoise water" />
      <figcaption>Garibaldi Lake</figcaption>
    </figure>
  </div>
</template>

<script setup lang="ts">
import ArtPhoto from '@/components/ArtPhoto.vue'
const emails = [
  { use: 'job opportunities', address: 'br5ntaguirre@gmail.com' },
  { use: 'sponsors and @1030kbt', address: 'kaboomtoon@gmail.com' }
]

const links = [
  { label: 'LinkedIn', href: 'https://ca.linkedin.com/in/brent-aguirre-84153b336' },
  { label: 'Instagram', href: 'https://instagram.com/1030kbt' }
]
</script>
