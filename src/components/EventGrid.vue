<template>
  <ul class="tiles">
    <li v-for="event in events" :key="event.title">
      <button type="button" aria-haspopup="dialog" @click="show(event)">
        <span class="pic">
          <img :src="(event.photos[0] ?? event.stock)?.src" alt="" width="960" height="720" loading="lazy" />
        </span>
        <span class="name">{{ event.title }}</span>
        <span class="m">{{ event.when }}, {{ event.posts.length === 1 ? '1 post' : `${event.posts.length} posts` }}</span>
      </button>
    </li>
  </ul>

  <!-- The browser's own dialog: Escape closes it, focus stays inside, then goes back to the tile. -->
  <dialog ref="sheet" class="sheet" aria-labelledby="sheet-title" @close="open = null" @click.self="sheet?.close()">
    <div v-if="open" class="inner">
      <button type="button" class="close" aria-label="close" @click="sheet?.close()">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
      <div class="about">
        <h3 id="sheet-title">{{ open.title }}</h3>
        <p class="m">{{ open.when }}</p>
        <p>{{ open.desc }}</p>
        <p class="m">my part: {{ open.role.split(' / ').join(', ') }}</p>
      </div>
      <!-- Reels first; the photos fill whatever room is left beside them, or go underneath. -->
      <div class="spread" :data-reels="Math.min(open.posts.length, 3)">
        <ReelEmbed v-for="post in open.posts" :key="post.href" :href="post.href" :label="post.label">
          <b>{{ post.label }}</b> {{ post.likes }} likes<br />
          <a :href="post.href" target="_blank" rel="noopener">Open on Instagram</a>
        </ReelEmbed>
        <div v-if="open.photos.length" class="shots">
          <figure v-for="photo in open.photos" :key="photo.src">
            <img :src="photo.src" :alt="photo.alt" width="960" height="720" />
            <figcaption v-if="photo.cap">{{ photo.cap }}</figcaption>
          </figure>
        </div>
        <div v-else-if="open.stock" class="shots stock">
          <figure>
            <img :src="open.stock.src" :alt="open.stock.alt" width="960" height="720" />
            <figcaption>Stock photo, not from the event: <a :href="open.stock.href" target="_blank" rel="noopener">{{ open.stock.by }} on Unsplash</a></figcaption>
          </figure>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import ReelEmbed from '@/components/ReelEmbed.vue'

interface SocietyEvent {
  title: string
  when: string
  role: string
  desc: string
  // The first photo is the tile's picture. Without any, the tile shows a stock photo, labelled as one.
  photos: { src: string; alt: string; cap?: string }[]
  stock?: { src: string; alt: string; by: string; href: string }
  posts: { label: string; likes: number; href: string }[]
}

defineProps<{ events: SocietyEvent[] }>()

const sheet = ref<HTMLDialogElement | null>(null)
const open = ref<SocietyEvent | null>(null)

// The reels are only fetched for the event that is open, and go away (sound included) when it closes.
async function show(event: SocietyEvent) {
  open.value = event
  await nextTick()
  sheet.value?.showModal()
  sheet.value?.scrollTo(0, 0)
}
</script>
