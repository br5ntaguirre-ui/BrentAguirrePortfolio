<template>
  <div ref="root" class="page" id="page-home">
    <header class="hero wrap">
      <span class="label rv">• 001 — portfolio</span>
      <div class="logo-stack" data-parallax="-0.03">
        <div class="logo-ghost logotype" aria-hidden="true">brent aguirre</div>
        <h1 class="logotype chrome-sheen rv" style="--rvd:90ms">brent aguirre</h1>
      </div>
      <p class="editorial rv" style="--rvd:200ms">
        Engineering student with a focus on digital creation and community impact.
      </p>
      <div class="hero-meta rv" style="--rvd:280ms">
        <span class="label">portfolio / 2026</span>
        <span class="label">•2026 — ver 2.0</span>
      </div>
      <div class="clover-wrap rv" style="--rvd:360ms" data-parallax="0.06">
        <svg class="bob" width="58" height="58" viewBox="0 0 100 100" aria-hidden="true"><use href="#cloverArt" /></svg>
      </div>
    </header>

    <section class="about wrap">
      <div class="ghost-word" aria-hidden="true" data-parallax="0.05">about</div>
      <div class="about-head">
        <span class="label rv">about — who i am</span>
        <h2 class="display text-chrome rv" style="--rvd:100ms">who i am</h2>
      </div>
      <div class="about-grid">
        <p class="editorial rv">
          I'm Brent. I started Engineering Science at Simon Fraser University in 2025, in the
          systems engineering option of the Bachelor of Applied Science, and I expect to graduate
          in 2029 or 2030.
        </p>
        <p class="editorial rv" style="--rvd:130ms">
          I work on the wire jumper factory, a machine that prepares jumper wires for SFU's
          engineering labs. As Spirit Director of the Engineering Science Student Society, I film,
          interview, edit and help run events.
        </p>
      </div>
      <figure class="about-band rv" style="--rvd:200ms;margin-left:auto;margin-right:auto">
        <img src="/images/rain-glass.jpg" alt="rain droplets on glass, city lights in bokeh" />
        <span class="cap">signal through glass — 10:30pm</span>
      </figure>
    </section>

    <section class="achievements wrap" aria-labelledby="skillsTitle">
      <h2 id="skillsTitle" class="display text-chrome rv">skills</h2>
      <ul>
        <li v-for="item in skills" :key="item.when" class="rv">
          <span class="label">{{ item.when }}</span>
          <span>{{ item.text }}</span>
        </li>
      </ul>
    </section>

    <section class="achievements wrap" aria-labelledby="achTitle">
      <h2 id="achTitle" class="display text-chrome rv">achievements</h2>
      <ul>
        <li v-for="item in achievements" :key="item.text" class="rv">
          <span class="label">{{ item.when }}</span>
          <a v-if="item.href" :href="item.href" target="_blank" rel="noopener noreferrer">{{ item.text }} ↗</a>
          <span v-else>{{ item.text }}</span>
        </li>
      </ul>
    </section>

    <section class="achievements wrap" aria-labelledby="outsideTitle">
      <h2 id="outsideTitle" class="display text-chrome rv">outside school</h2>
      <p class="rv">
        I like volleyball, music, making art and hiking. My favourite hike was to Garibaldi Lake.
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'

const skills = [
  { when: 'design', text: 'SolidWorks, Fusion' },
  { when: 'lab', text: 'Oscilloscopes and other electronics lab equipment' },
  { when: 'media', text: 'Filming, interviewing, video and photo editing' }
]

const achievements = [
  { when: 'scholarship', text: 'C.W. Mackenzie Fund scholarship, $500' },
  {
    when: 'award',
    text: 'Engineering Science Undergraduate Student Project Award (ESSEF), received twice with the wire jumper factory team'
  },
  {
    when: 'press',
    text: 'Wire jumper factory featured in STEM Pioneers magazine, issue 2',
    href: 'https://eimtechnology.com/stem-pioneers-pdf-read/#flipbook-df_6307/21/'
  }
]

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
