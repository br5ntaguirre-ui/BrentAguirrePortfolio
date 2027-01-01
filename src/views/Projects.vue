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
      </div>
    </div>

    <main>
      <div v-for="(project, n) in projects" :key="project.slug" class="project">
        <PageSection :id="project.slug" class="lead-in" :title="project.title" :logo="project.logo" :style="{ '--line': project.color }">
          <p class="r">{{ project.when }}<br />{{ project.role }}</p>
          <StatRow v-if="project.stats.length" :stats="project.stats" />
          <div class="text">
            <p v-for="para in project.body" :key="para">{{ para }}</p>
          </div>
          <p v-if="project.site" class="more"><a :href="project.site.href" target="_blank" rel="noopener">how it works <i aria-hidden="true">↗</i></a></p>
          <LinkRow v-if="project.links.length" :links="project.links" />
        </PageSection>

        <!-- the big pictures use the title's column as well -->
        <PageSection v-if="project.site" class="wide"><SiteWindow v-bind="project.site" /></PageSection>
        <PageSection v-if="project.video" class="wide"><TubeVideo v-bind="project.video" /></PageSection>
        <PageSection v-if="project.gallery" class="wide" :class="project.color ? 'own-pin' : 'orange-pin'" :style="{ '--pin': project.color }"><PinBoard :pieces="project.gallery" /></PageSection>

        <template v-for="(section, k) in project.sections" :key="section.title">
          <WireRun :shape="k + 1" />
          <PageSection class="sub orange-pin" :title="section.title">
            <div class="text">
              <p v-for="para in section.body" :key="para">{{ para }}</p>
            </div>
            <LinkRow v-if="section.links.length" :links="section.links" />
            <PinBoard v-if="section.gallery" :pieces="section.gallery" />
          </PageSection>
        </template>

        <BuildPath v-if="project.log" :log="project.log" />
        <WireRun :shape="n + 2" />
      </div>

      <div id="apps" class="project own-apps">
        <PageSection class="lead-in" title="personal project apps">
          <p>{{ appsData.intro }}</p>
        </PageSection>
        <PageSection v-for="app in apps" :id="app.slug" :key="app.slug" class="lead-in app own-pin" :title="app.title" :style="{ '--line': app.color, '--pin': app.color }">
          <p class="r">{{ app.about }}</p>
          <div class="text">
            <h3>what it does</h3>
            <p>{{ app.does }}</p>
            <h3>how it works</h3>
            <p v-for="para in app.works" :key="para">{{ para }}</p>
          </div>
          <LinkRow :links="app.links" />
          <PinBoard :pieces="app.gallery" />
        </PageSection>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import BuildPath, { type Stop } from '@/components/BuildPath.vue'
import LinkRow from '@/components/LinkRow.vue'
import PageSection from '@/components/PageSection.vue'
import PinBoard, { type Piece } from '@/components/PinBoard.vue'
import SiteWindow from '@/components/SiteWindow.vue'
import StatRow from '@/components/StatRow.vue'
import TubeVideo from '@/components/TubeVideo.vue'
import WireRun from '@/components/WireRun.vue'
import appsData from '@/data/apps.json'
import projectsData from '@/data/projects.json'

interface Link { label: string; href: string }
interface Project {
  slug: string
  title: string
  logo?: string
  when: string
  role: string
  color?: string // of the bar under its title and its pins, when it isn't the page's orange
  stats: { value: string; label: string }[]
  body: string[]
  links: Link[]
  site?: { href: string; label: string; photo: string }
  video?: { id: string; title: string; poster: string }
  gallery?: Piece[]
  sections: { title: string; body: string[]; links: Link[]; gallery?: Piece[] }[]
  // To add a stop to a build log, set its state to "done" and give it a when, image and alt.
  log?: Stop[]
}

const projects = projectsData as Project[]
const apps = appsData.apps as { slug: string; title: string; about: string; color: string; does: string; works: string[]; links: Link[]; gallery: Piece[] }[]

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
