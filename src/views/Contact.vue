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
      <SongsOfTheDay />
      <p class="where">SFU Burnaby<br />Engineering Science</p>
    </main>
    <figure class="art">
      <ContactWave />
    </figure>
  </div>
</template>

<script setup lang="ts">
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import SongsOfTheDay from '@/components/SongsOfTheDay.vue'
import ContactWave from '@/components/ContactWave.vue'
import contact from '@/data/contact.json'

const emails = contact.emails
const links = contact.links as AppLink[]
</script>
