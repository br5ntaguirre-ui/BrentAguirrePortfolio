<template>
  <div class="page">
    <div class="hero">
      <div ref="art" class="art" aria-hidden="true">
        <img src="/images/art/projects-a.jpg" alt="" class="pa" />
        <img src="/images/art/projects-b.jpg" alt="" class="pb" />
        <img src="/images/art/projects-c.jpg" alt="" class="pc" />
        <i class="dots d1"></i>
        <i class="dots d2"></i>
        <!-- Two jumper wires run out of the side strip. The orange one is cut, and its ends drift apart on scroll. -->
        <svg class="wires" viewBox="0 0 1176 520" preserveAspectRatio="none" fill="none">
          <g class="wire blue">
            <path d="M-20 118C180 96 268 300 420 342S640 210 520 128 250 176 330 330 700 470 860 366 1060 214 1200 262" />
          </g>
          <g class="wire orange left">
            <path d="M-20 398C130 430 236 372 300 262S470 40 610 104 640 300 566 338" />
            <path class="copper" d="M566 338L538 354" />
          </g>
          <g class="wire orange right">
            <path d="M494 392C430 452 560 508 720 452S980 96 1200 74" />
            <path class="copper" d="M494 392L518 374" />
          </g>
        </svg>
      </div>
      <div class="cap">
        <h1>projects</h1>
        <p class="lede">What I build, and the part I play in it.</p>
      </div>
    </div>

    <main>
      <template v-for="(project, n) in projects" :key="project.slug">
        <PageSection :id="project.slug" :title="project.title">
          <p class="r">{{ project.when }}<br />{{ project.role }}</p>
          <StatRow v-if="project.stats.length" :stats="project.stats" />
          <div class="text">
            <p v-for="para in project.body" :key="para">{{ para }}</p>
          </div>
          <LinkRow v-if="project.links.length" :links="project.links" />
        </PageSection>
        <WireRun v-if="project.photos.length" :shape="1" />
        <PageSection v-if="project.photos.length">
          <div class="photos">
            <figure v-for="photo in project.photos" :key="photo.src">
              <img :src="photo.src" :alt="photo.alt" loading="lazy" />
              <figcaption>{{ photo.cap }}</figcaption>
            </figure>
          </div>
        </PageSection>
        <template v-for="(section, k) in project.sections" :key="section.title">
          <WireRun :shape="k + 2" />
          <PageSection class="sub" :title="section.title">
            <div class="text">
              <p v-for="para in section.body" :key="para">{{ para }}</p>
            </div>
            <LinkRow v-if="section.links.length" :links="section.links" />
          </PageSection>
        </template>
        <WireRun :shape="n + 2" />
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import LinkRow from '@/components/LinkRow.vue'
import PageSection from '@/components/PageSection.vue'
import StatRow from '@/components/StatRow.vue'
import WireRun from '@/components/WireRun.vue'
import projects from '@/data/projects.json'

const art = ref<HTMLElement | null>(null)
let ticking = false

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    art.value?.style.setProperty('--gap', `${Math.min(window.scrollY / 6, 60)}px`)
  })
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>
