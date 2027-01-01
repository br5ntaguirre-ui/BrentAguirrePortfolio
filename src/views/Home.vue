<template>
  <div class="page">
    <div class="hero">
      <div class="art">
        <img class="blend" src="/images/art/dream.webp" alt="Brent Aguirre in two blended photos: playing a guitar, and sitting beside a train track among green trees" width="1950" height="705" />
        <svg class="flowers" aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
          <g v-for="([x, y, turn, size, opacity], n) in flowers" :key="n" :transform="`translate(${x} ${y}) rotate(${turn}) scale(${size})`" :opacity="opacity">
            <g class="turn" :style="{ animationDuration: `${36 + n * 5}s` }">
              <ellipse v-for="petal in 6" :key="petal" cy="-9.5" rx="3.1" ry="6" :transform="`rotate(${petal * 60})`" />
              <circle r="2.4" />
            </g>
          </g>
        </svg>
      </div>
      <div class="cap">
        <h1><span>brent</span> <span>aguirre</span></h1>
      </div>
    </div>

    <div ref="doors" class="doors">
      <RouterLink class="door" to="/projects">
        <div class="scene">
          <video src="/videos/jumper-cut.mp4" poster="/videos/jumper-cut.jpg" muted loop playsinline preload="metadata" aria-hidden="true" @play="playing = true" @pause="playing = false"></video>
        </div>
        <h2>projects</h2>
        <p>wire jumper factory, handmade CNC machine</p>
      </RouterLink>
      <RouterLink class="door media" to="/media">
        <div class="scene">
          <div class="half"><i class="dots"></i><img src="/images/esss-logo.png" alt="" /></div>
          <div class="half">
            <div class="slants" aria-hidden="true">
              <span v-for="name in slants" :key="name">
                <video v-if="name.startsWith('/videos')" :src="`${name}.mp4`" :poster="`${name}.jpg`" muted loop playsinline preload="metadata"></video>
                <img v-else :src="`${name}.jpg`" alt="" />
              </span>
            </div>
            <img class="kbt" src="/images/kbt-avatar.png" alt="" />
          </div>
        </div>
        <h2>media</h2>
        <p>engineering science student society, @1030kbt</p>
      </RouterLink>
      <button type="button" class="hold" :aria-label="playing ? 'Pause the videos' : 'Play the videos'" @click="toggle">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path :d="playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15l12-7.5z'" /></svg>
      </button>
    </div>

    <main>
      <PageSection v-if="home.about.length || home.draft" title="about me">
        <div class="beside">
        <div class="text own">
          <p v-for="line in home.about" :key="line">
            <template v-for="(part, n) in line.split(/(jumperfactory\.ca)/)" :key="n">
              <a v-if="n % 2" :href="`https://${part}/`" target="_blank" rel="noopener">{{ part }}</a><template v-else>{{ part }}</template>
            </template>
          </p>
          <p v-if="!home.about.length" class="slot">This part is waiting for your own words.</p>
        </div>
        <ul class="board red-pin snaps">
          <li v-for="photo in home.photos" :key="photo.src" class="polaroid">
            <img class="shot" :src="photo.src" :alt="photo.alt" width="640" height="480" loading="lazy" />
            <p>{{ photo.cap }}</p>
          </li>
        </ul>
        </div>
      </PageSection>
      <PageSection title="experience">
        <ExperienceTabs :groups="groups" />
      </PageSection>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PageSection from '@/components/PageSection.vue'
import ExperienceTabs from '@/components/ExperienceTabs.vue'
import home from '@/data/home.json'

// While home.json says "draft", empty parts show where the missing words go. Otherwise they stay hidden.
const groups = home.experience.filter((group) => group.entries.length || home.draft)

// Brent's own clips and photo blends, in gray, from left to right behind the @1030kbt drawing.
const slants = ['/videos/strip-1', '/images/art/strip-1', '/videos/strip-2', '/videos/strip-3', '/images/art/strip-2']

// The clips have no sound, so they play for everyone, and one button stops them all.
const doors = ref<HTMLElement | null>(null)
const playing = ref(false)
function setPlaying(on: boolean) {
  doors.value?.querySelectorAll('video').forEach((clip) => {
    clip.muted = true
    if (on) clip.play().catch(() => {})
    else clip.pause()
  })
}
function toggle() {
  setPlaying(!playing.value)
}
onMounted(() => setPlaying(true))

// x, y, rotation, scale, opacity
const flowers = [
  [92, 92, 8, 1.4, 0.55], [150, 178, 30, 1.9, 0.9], [262, 96, 12, 1, 0.8], [228, 292, 40, 1.9, 0.35],
  [360, 148, 20, 1.4, 0.95], [474, 104, 50, 1.9, 0.9], [212, 436, 33, 1, 0.8], [560, 236, 14, 1.4, 0.7],
  [300, 352, 48, 1, 0.6], [96, 398, 26, 1.4, 0.5]
]
</script>
