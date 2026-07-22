<template>
  <div ref="root" class="page" id="page-kbt">
    <div class="kbt-bg" data-parallax="-0.09" aria-hidden="true"></div>
    <div class="bub" style="width:110px;height:110px;left:5%;top:18%" data-parallax="0.07"></div>
    <div class="bub" style="width:48px;height:48px;left:12%;top:46%" data-parallax="0.1"></div>
    <div class="bub" style="width:24px;height:24px;left:8%;top:62%" data-parallax="0.13"></div>
    <svg class="k-clover bob" width="66" height="66" viewBox="0 0 100 100" aria-hidden="true"><use href="#cloverArt" /></svg>
    <div class="wrap inner">
      <hr class="rule rule--marks" />
      <div class="kbt-head">
        <span class="label rv">003 — @1030kbt</span>
        <h2 class="display rv" style="--rvd:100ms">@1030kbt</h2>
      </div>
      <p class="kbt-desc rv" style="--rvd:150ms">
        Your account description goes here — replace this with how you'd describe @1030kbt in your
        own words.
      </p>

      <div class="kbt-sub"><span class="label rv">recent posts</span></div>
      <div class="kbt-grid">
        <a
          v-for="(post, n) in posts"
          :key="n"
          class="kbt-card gloss rv"
          :style="{ '--rvd': `${post.delay}ms` }"
          href="https://instagram.com/1030kbt"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div class="card-img"><img :src="post.src" :alt="`Recent post ${n + 1}`" /></div>
          <h3 class="card-title">recent post {{ String(n + 1).padStart(2, '0') }}</h3>
          <p class="card-desc">placeholder — swap for your latest post</p>
        </a>
      </div>

      <div class="kbt-sub" style="margin-top:clamp(2rem,4.5vw,3rem)"><span class="label rv">other platforms</span></div>
      <div class="platforms rv">
        <a class="plat-pill" href="https://instagram.com/1030kbt" target="_blank" rel="noopener noreferrer">instagram<span class="streak"></span></a>
        <a class="plat-pill" href="https://youtube.com/@yourusername" target="_blank" rel="noopener noreferrer">youtube<span class="streak"></span></a>
        <a class="plat-pill" href="https://tiktok.com/@yourusername" target="_blank" rel="noopener noreferrer">tiktok<span class="streak"></span></a>
        <a class="plat-pill" href="https://facebook.com/yourusername" target="_blank" rel="noopener noreferrer">facebook<span class="streak"></span></a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'

const posts = [
  { src: '/images/kbt-post-01.jpg', delay: 0 },
  { src: '/images/rain-glass.jpg', delay: 110 },
  { src: '/images/kbt-post-03.jpg', delay: 220 },
  { src: '/images/kbt-post-04.jpg', delay: 160 },
  { src: '/images/city-night.jpg', delay: 270 },
  { src: '/images/kbt-post-06.jpg', delay: 330 }
]

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
