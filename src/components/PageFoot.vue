<template>
  <!-- The end of every page: how to reach me, and the pages you aren't on. The contact page has the first part already.
       On the media page it takes the colours of the last part, which it follows. -->
  <footer class="foot" :data-part="page === 'media' ? 'other' : undefined">
    <div>
      <section v-if="page !== 'contact'" aria-labelledby="foot-contact">
        <h2 id="foot-contact">contact me</h2>
        <ul class="mails">
          <li v-for="mail in contact.emails" :key="mail.address">
            <a class="write" :href="`mailto:${mail.address}`">{{ mail.address }}</a>
            <span>{{ mail.short }}</span>
          </li>
        </ul>
        <AppLinks :links="contact.links as AppLink[]" />
      </section>
      <nav aria-labelledby="foot-pages">
        <h2 id="foot-pages">my other pages</h2>
        <ul>
          <li v-for="other in others" :key="other.to">
            <RouterLink :to="other.to" :style="{ '--tab': other.colour }">{{ other.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import contact from '@/data/contact.json'

// "colour" is the page's side strip, shown as a small strip beside its name.
const pages = [
  { to: '/', label: 'home', colour: '#a3123a' },
  { to: '/projects', label: 'projects', colour: '#f07818' },
  { to: '/media', label: 'media', colour: '#1b75bb' },
  { to: '/contact', label: 'contact', colour: 'transparent' }
]

const route = useRoute()
const page = computed(() => route.meta.page as string)
const others = computed(() => pages.filter((other) => other.label !== page.value))
</script>
