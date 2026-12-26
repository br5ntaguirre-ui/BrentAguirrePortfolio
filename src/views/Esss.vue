<template>
  <div ref="root" class="page" id="page-esss">
    <div class="bgfade"></div>
    <div class="n-dots halftone halftone-fade"></div>
    <div class="wrap inner">
      <div class="esss-ghost" aria-hidden="true" data-parallax="-0.04">
        <span class="g1">esss</span><span class="g2">esss</span>
      </div>
      <hr class="rule rule--marks" />
      <div class="sec-head">
        <h1 class="label rv">002 — esss spirit director</h1>
      </div>

      <div class="esss-intro rv">
        <span class="logo-chip"><img src="/images/esss-logo.png" alt="ESSS logo" /></span>
        <div>
          <p class="esss-role">
            Since May 2026 I've been the <strong>Spirit Director</strong> for the SFU Engineering
            Science Student Society. My job is to keep students engaged and make our events feel
            worth showing up to: filming, interviewing, editing, and helping lead and run events on
            the ground.
          </p>
          <div class="esss-links">
            <a href="https://ca.linkedin.com/in/brent-aguirre-84153b336" target="_blank" rel="noopener noreferrer">my linkedin ↗</a>
            <a href="https://www.instagram.com/sfuengineers/" target="_blank" rel="noopener noreferrer">@sfuengineers ↗</a>
          </div>
        </div>
      </div>

      <dl class="esss-stats rv">
        <div v-for="stat in esss.stats" :key="stat.label">
          <dt class="label">{{ stat.label }}</dt>
          <dd>{{ stat.value }}</dd>
        </div>
      </dl>

      <div class="esss-sub"><h2 class="label rv">most-liked reel</h2></div>
      <a class="reel-card rv" :href="esss.featured.href" target="_blank" rel="noopener noreferrer">
        <div class="reel-stat">
          <span class="reel-num">{{ esss.featured.likes }}</span>
          <span class="label">likes · {{ esss.featured.comments }} comments</span>
        </div>
        <div class="reel-body">
          <h3 class="card-title">{{ esss.featured.title }}</h3>
          <p class="card-desc">{{ esss.featured.desc }}</p>
          <p class="reel-takeaway">{{ esss.featured.takeaway }}</p>
          <span class="role">role: {{ esss.featured.role }}</span>
          <span class="reel-open">watch on instagram ↗</span>
        </div>
      </a>

      <div class="esss-sub"><h2 class="label rv">events — what i film and help run</h2></div>
      <div class="event-grid">
        <article
          v-for="(event, n) in esss.events"
          :key="event.title"
          class="event-card rv"
          :style="{ '--rvd': `${(n % 2) * 110}ms` }"
        >
          <span class="label">{{ event.when }}</span>
          <h3 class="card-title">{{ event.title }}</h3>
          <p class="card-desc">{{ event.desc }}</p>
          <span class="role">role: {{ event.role }}</span>
          <ul class="post-list">
            <li v-for="post in event.posts" :key="post.href">
              <a :href="post.href" target="_blank" rel="noopener noreferrer">
                <span>{{ post.label }} ↗</span>
                <span class="post-likes">{{ post.likes }} likes</span>
              </a>
            </li>
          </ul>
        </article>
      </div>
      <p class="label esss-note">likes and comments as of {{ esss.countedOn }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePageEffects } from '@/composables/usePageEffects'
import esss from '@/data/esss.json'

const root = ref<HTMLElement | null>(null)
usePageEffects(root)
</script>
