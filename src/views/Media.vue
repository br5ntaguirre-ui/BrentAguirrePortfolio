<template>
  <!-- One tab for all the media work: the student society, then the personal account, then where it started. -->
  <div ref="el" class="page" role="main">
    <Esss />
    <Kbt />
    <section class="part club" data-part="kbt">
      <div class="main">
        <PageSection title="social media club">
          <article class="e">
            <p class="m">high school</p>
            <p>I was in my high school’s social media club.</p>
          </article>
        </PageSection>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import PageSection from '@/components/PageSection.vue'
import Esss from '@/views/Esss.vue'
import Kbt from '@/views/Kbt.vue'

// The side strip takes the colour of whichever part is in the middle of the screen.
const el = ref<HTMLElement | null>(null)
let middle: IntersectionObserver | undefined

onMounted(() => {
  middle = new IntersectionObserver((entries) => {
    const entry = entries.find((part) => part.isIntersecting)
    if (entry) document.body.dataset.strip = (entry.target as HTMLElement).dataset.part
  }, { rootMargin: '-50% 0px' })
  el.value?.querySelectorAll('.part').forEach((part) => middle?.observe(part))
})
onUnmounted(() => {
  middle?.disconnect()
  delete document.body.dataset.strip
})
</script>
