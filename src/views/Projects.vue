<template>
  <div class="page">
    <div class="hero">
      <div ref="art" class="art" aria-hidden="true">
        <ArtPhoto name="projects-a" class="pa" />
        <ArtPhoto name="projects-b" class="pb" />
        <ArtPhoto name="projects-c" class="pc" />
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
          <VideoClip v-if="project.clip" v-bind="project.clip" />
          <div class="text">
            <p v-for="para in project.body" :key="para">{{ para }}</p>
          </div>
          <LinkRow v-if="project.links.length" :links="project.links" />
          <MorePanel v-if="project.how" label="how it works">
            <div class="how">
              <ol>
                <li v-for="step in project.how.steps" :key="step.name"><b>{{ step.name }}</b> {{ step.text }}</li>
              </ol>
              <VideoClip v-bind="project.how.clip" />
            </div>
            <LinkRow :links="[project.how.link]" />
          </MorePanel>
        </PageSection>

        <template v-for="(section, k) in project.sections" :key="section.title">
          <WireRun :shape="k + 1" />
          <PageSection class="sub" :title="section.title">
            <div v-if="section.body.length" class="text">
              <p v-for="para in section.body" :key="para">{{ para }}</p>
            </div>
            <LinkRow v-if="section.links.length" :links="section.links" />
            <figure v-if="section.photo" class="shot">
              <img :src="section.photo.src" :alt="section.photo.alt" width="1600" height="1067" loading="lazy" />
              <figcaption>{{ section.photo.cap }}</figcaption>
            </figure>
          </PageSection>
        </template>

        <template v-if="project.photos.length">
          <WireRun :shape="0" />
          <PageSection class="sub" title="along the way">
            <div class="photos">
              <figure v-for="photo in project.photos" :key="photo.src">
                <img :src="photo.src" :alt="photo.alt" loading="lazy" />
                <figcaption>{{ photo.cap }}</figcaption>
              </figure>
            </div>
            <VideoClip v-if="project.result" v-bind="project.result" />
          </PageSection>
        </template>

        <BuildPath v-if="project.log" :log="project.log" />
        <WireRun v-if="n < projects.length - 1" :shape="n + 2" />
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import BuildPath, { type Stop } from '@/components/BuildPath.vue'
import LinkRow from '@/components/LinkRow.vue'
import MorePanel from '@/components/MorePanel.vue'
import PageSection from '@/components/PageSection.vue'
import StatRow from '@/components/StatRow.vue'
import VideoClip from '@/components/VideoClip.vue'
import WireRun from '@/components/WireRun.vue'
import projectsData from '@/data/projects.json'

interface Link { label: string; href: string }
interface Clip { src: string; poster: string; alt: string; cap: string }
interface Photo { src: string; alt: string; cap: string }
interface Project {
  slug: string
  title: string
  when: string
  role: string
  stats: { value: string; label: string }[]
  clip?: Clip
  result?: Clip
  body: string[]
  links: Link[]
  how?: { steps: { name: string; text: string }[]; clip: Clip; link: Link }
  photos: Photo[]
  sections: { title: string; body: string[]; links: Link[]; photo?: Photo }[]
  // To add a stop to a build log, set its state to "done" and give it a when, image and alt.
  log?: Stop[]
}

const projects = projectsData as Project[]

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
