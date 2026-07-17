<template>
  <div ref="root" class="page" id="page-home">
    <header class="hero wrap">
      <span class="label rv">• 001 — portfolio</span>
      <div class="logo-stack" data-parallax="-0.03">
        <div class="logo-ghost logotype" aria-hidden="true">brent aguirre</div>
        <h1 class="logotype chrome-sheen rv" style="--rvd:90ms">brent aguirre</h1>
      </div>
      <p class="editorial rv" style="--rvd:200ms">
        Engineering student with a focus on digital creation and community impact. Placeholder for
        your about description here.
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
          I'm Brent Aguirre, an engineering student passionate about creating digital experiences
          that matter. My journey spans from building robust technical solutions to crafting
          compelling digital narratives.
        </p>
        <p class="editorial rv" style="--rvd:130ms">
          Beyond the code, I've built a strong presence in social media content creation—managing
          campaigns for student societies and personal projects that have reached and inspired
          thousands. I believe in the power of combining technical excellence with creative vision
          to build something truly impactful.
        </p>
      </div>
      <figure class="about-band rv" style="--rvd:200ms;margin-left:auto;margin-right:auto">
        <img src="/images/rain-glass.jpg" alt="rain droplets on glass, city lights in bokeh" />
        <span class="cap">signal through glass — 10:30pm</span>
      </figure>
      <!-- placeholder hrefs — insert real links later -->
      <div class="else-row rv" style="--rvd:280ms">
        <span class="label">elsewhere —</span>
        <a class="else-pill" href="#" @click.prevent title="link coming soon">spotify</a>
        <a class="else-pill" href="#" @click.prevent title="link coming soon">pinterest</a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
