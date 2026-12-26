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
        My own account on Instagram. These two reels were collaborations between @1030kbt and
        @sfuengineers.
      </p>

      <div class="kbt-sub"><h2 class="label rv">collab reels</h2></div>
      <div class="kbt-grid">
        <a
          v-for="(reel, n) in reels"
          :key="reel.href"
          class="kbt-card gloss rv"
          :style="{ '--rvd': `${n * 110}ms` }"
          :href="reel.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="kbt-num">{{ reel.likes }}</span>
          <span class="label">likes · {{ reel.comments }} comments</span>
          <h3 class="card-title">{{ reel.title }}</h3>
          <p class="card-desc">{{ reel.desc }}</p>
          <span class="label kbt-open">watch on instagram ↗</span>
        </a>
      </div>
      <p class="label" style="margin-top:1.2rem">likes and comments as of dec 19, 2026</p>

      <div class="platforms rv">
        <a class="plat-pill" href="https://instagram.com/1030kbt" target="_blank" rel="noopener noreferrer">follow @1030kbt on instagram<span class="streak"></span></a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'

const reels = [
  {
    title: 'the right-hand rule reel',
    desc: 'Doing the right-hand rule during a physics exam.',
    likes: '177.6K',
    comments: 305,
    href: 'https://www.instagram.com/p/DfXivBeMmZ9/'
  },
  {
    title: 'frosh freshman kickoff',
    desc: 'A promo welcoming first-year engineering science students.',
    likes: '432',
    comments: 23,
    href: 'https://www.instagram.com/p/DdNjTTGMH3s/'
  }
]

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
