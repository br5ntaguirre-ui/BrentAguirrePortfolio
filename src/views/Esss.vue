<template>
  <div ref="root" class="page" id="page-esss">
    <div class="bgimg"></div>
    <div class="bgfade"></div>
    <div class="n-dots halftone halftone-fade"></div>
    <div class="wrap inner">
      <div class="esss-ghost" aria-hidden="true" data-parallax="-0.04">
        <span class="g1">esss</span><span class="g2">esss</span>
      </div>
      <hr class="rule rule--marks" />
      <div class="sec-head">
        <span class="label rv">002 — esss</span>
      </div>

      <div class="esss-intro rv">
        <span class="logo-chip"><img src="/images/esss-logo.png" alt="ESSS logo" /></span>
        <p class="esss-role">
          <strong>Spirit Director</strong> at the SFU Engineering Science Student Society.
          Placeholder for your role description — what you do, the energy you bring, and why it
          matters.
        </p>
      </div>

      <div class="esss-sub"><span class="label rv">videos — what i work on</span></div>
      <div class="video-grid">
        <article class="video-card rv">
          <div class="v-thumb">
            <img src="/images/city-night.jpg" alt="Video title placeholder" />
            <span class="v-play" aria-hidden="true"></span>
          </div>
          <div class="v-body">
            <h3 class="card-title">Video Title Placeholder</h3>
            <p class="card-desc">Short description of a video you produced or edited for the ESSS.</p>
          </div>
        </article>
        <article class="video-card rv" style="--rvd:130ms">
          <div class="v-thumb">
            <img src="/images/rain-glass.jpg" alt="Video title placeholder" />
            <span class="v-play" aria-hidden="true"></span>
          </div>
          <div class="v-body">
            <h3 class="card-title">Another Video Placeholder</h3>
            <p class="card-desc">Short description of another video — swap in the real embed or link later.</p>
          </div>
        </article>
      </div>

      <div class="esss-sub"><span class="label rv">events — what i help set up</span></div>
      <div class="event-grid">
        <article class="event-card rv">
          <figure class="card-img" style="margin:0 0 1rem">
            <img src="/images/esss-event-01.jpg" alt="ESSS Event 1" />
          </figure>
          <h3 class="card-title">ESSS Event 1</h3>
          <p class="card-desc">Your ESSS Spirit Director achievements and highlights</p>
          <span class="role">role: spirit director</span>
        </article>
        <article class="event-card rv" style="--rvd:130ms">
          <figure class="card-img" style="margin:0 0 1rem">
            <img src="/images/esss-event-02.jpg" alt="ESSS Campaign" />
          </figure>
          <h3 class="card-title">ESSS Campaign</h3>
          <p class="card-desc">Society initiatives and community impact</p>
          <span class="role">role: spirit director</span>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
