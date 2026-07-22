<template>
  <div ref="root" class="page" id="page-projects">
    <div class="p-streaks" aria-hidden="true">
      <!-- intact wires — drift vertically at differing rates while scrolling -->
      <span class="wire" style="top:14%" data-parallax="0.07"><i class="wl wl--b"></i></span>
      <span class="wire" style="top:17.5%" data-parallax="-0.05"><i class="wl wl--o" style="height:2.5px"></i></span>
      <span class="wire" style="top:21%" data-parallax="0.10"><i class="wl wl--b" style="opacity:.5"></i></span>
      <span class="wire" style="top:52%" data-parallax="-0.08"><i class="wl wl--o" style="opacity:.6"></i></span>
      <span class="wire" style="top:85.5%" data-parallax="0.06"><i class="wl wl--b" style="opacity:.7"></i></span>

      <!-- severed wires — halves pull apart from the cut as you scroll -->
      <span class="wire wire--cut" style="top:33%">
        <i class="cut cut--l" data-parallax-x="-0.13" data-parallax-abs></i>
        <i class="cut cut--r" data-parallax-x="0.13" data-parallax-abs></i>
        <i class="spark"></i>
      </span>
      <span class="wire wire--cut" style="top:55.5%">
        <i class="cut cut--l is-o" data-parallax-x="-0.09" data-parallax-abs></i>
        <i class="cut cut--r is-o" data-parallax-x="0.09" data-parallax-abs></i>
        <i class="spark spark--o" style="animation-delay:-1.4s"></i>
      </span>
      <span class="wire wire--cut" style="top:82%">
        <i class="cut cut--l" data-parallax-x="-0.16" data-parallax-abs></i>
        <i class="cut cut--r" data-parallax-x="0.16" data-parallax-abs></i>
        <i class="spark" style="animation-delay:-2.6s"></i>
      </span>
    </div>
    <div class="p-dots halftone halftone-fade"></div>
    <div class="p-dots2 halftone halftone-fade" aria-hidden="true"></div>
    <svg class="p-swirl" viewBox="0 0 300 160" fill="none" aria-hidden="true">
      <path d="M8 140 C 60 20, 150 10, 190 60 S 260 150, 292 70" stroke="currentColor" stroke-width="1.1" />
      <path d="M30 152 C 90 60, 170 46, 205 88 S 268 158, 296 96" stroke="currentColor" stroke-width=".7" opacity=".6" />
    </svg>
    <span class="p-side-note" aria-hidden="true">built, broken, rebuilt — sfu burnaby</span>
    <div class="wrap inner">
      <!-- list view -->
      <div v-if="!current" class="proj-list">
        <hr class="rule rule--marks" />
        <div class="sec-head">
          <span class="label rv">001 — my projects</span>
        </div>

        <!-- present — projects being built right now -->
        <div class="sec-head tile-head">
          <span class="label rv">present — what i'm building right now</span>
          <span class="label rv" style="--rvd:100ms">select to view detail</span>
        </div>
        <div class="present">
          <button
            v-for="project in featured"
            :key="project.slug"
            type="button"
            class="present-card rv"
            @click="openDetail(project.slug)"
          >
            <figure class="print-frame">
              <img v-if="project.thumb" class="p-img" :src="project.thumb" :alt="project.slides[0]?.cap || project.thumbAlt" />
              <figcaption>{{ project.slides[0]?.cap || `fig. — ${project.title}` }}</figcaption>
            </figure>
            <div class="present-info">
              <span class="label">now — 001</span>
              <h2 class="display">{{ project.title }}</h2>
              <span class="role-line">role — {{ project.role }}</span>
              <p class="card-desc">{{ project.featuredDesc }}</p>
              <span class="p-open">view detail →</span>
            </div>
          </button>
        </div>

        <!-- all projects -->
        <hr class="rule" />
        <div class="sec-head tile-head">
          <span class="label rv">all projects — select to view detail</span>
        </div>
        <div class="tiles">
          <button
            v-for="(project, n) in projects"
            :key="project.slug"
            type="button"
            class="tile rv"
            :style="{ '--rvd': `${n * 110}ms` }"
            @click="openDetail(project.slug)"
          >
            <div class="t-img">
              <img v-if="project.thumb" :src="project.thumb" :alt="project.thumbAlt" />
              <div v-else class="ph-img"><span class="label">in progress</span></div>
            </div>
            <h3 class="card-title">{{ project.title }}</h3>
            <p class="card-desc">{{ project.tileDesc }}</p>
            <span class="t-open">view detail →</span>
          </button>
          <div class="tile tile--slot rv" style="--rvd:220ms" aria-hidden="true">
            <span class="plus">+</span>
            <span class="label">future project slot — add via one json file</span>
          </div>
        </div>
      </div>

      <!-- detail view (/projects/:slug) -->
      <div v-else class="proj-detail">
        <button type="button" class="back-link" @click="backToList">← back to all projects</button>
        <hr class="rule rule--marks" />
        <div class="sec-head">
          <span class="label">{{ current.index }}</span>
        </div>
        <div class="detail-grid">
          <ProjectCarousel :slides="current.slides" />
          <div class="detail-info">
            <h2 class="display">{{ current.title }}</h2>
            <span class="role-line">role — {{ current.role }}</span>
            <div class="detail-body">
              <p v-for="(para, n) in current.body" :key="n">{{ para }}</p>
            </div>
            <div class="detail-links">
              <a
                v-for="link in current.links"
                :key="link.href"
                class="btn-ink"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
              >{{ link.label }}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProjectCarousel, { type Slide } from '@/components/ProjectCarousel.vue'
import { usePageEffects } from '@/composables/usePageEffects'
import projectsData from '@/data/projects.json'

interface Project {
  slug: string
  featured: boolean
  index: string
  title: string
  role: string
  tileDesc: string
  featuredDesc: string
  thumb: string | null
  thumbAlt: string
  body: string[]
  links: { label: string; href: string }[]
  slides: Slide[]
}

const projects = projectsData as Project[]
const featured = projects.filter((p) => p.featured)

const route = useRoute()
const router = useRouter()

const current = computed(() =>
  projects.find((p) => p.slug === route.params.slug) ?? null
)

const root = ref<HTMLElement | null>(null)
const { refresh } = usePageEffects(root)

// Re-run reveals when switching between list and detail (same component instance).
watch(current, () => nextTick(refresh))

function openDetail(slug: string) {
  router.push(`/projects/${slug}`)
}
function backToList() {
  router.push('/projects')
}
</script>
