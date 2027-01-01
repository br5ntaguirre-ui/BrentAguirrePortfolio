<template>
  <div class="exp">
    <div class="exp-tabs" role="tablist" aria-label="Experience" @keydown="move">
      <button
        v-for="(group, n) in groups" :id="`exp-tab-${n}`" :key="group.title" type="button" role="tab"
        :aria-selected="n === open" :aria-controls="`exp-${n}`" :tabindex="n === open ? 0 : -1" @click="open = n"
      >{{ group.title }}</button>
    </div>
    <!-- every panel shares one grid cell, so the page never jumps when a tab changes -->
    <div class="exp-panels">
      <div v-for="(group, n) in groups" :id="`exp-${n}`" :key="group.title" role="tabpanel" :aria-labelledby="`exp-tab-${n}`" :data-title="group.title" :class="{ shown: n === open }">
        <article v-for="entry in group.entries" :key="entry.title">
          <p class="m">{{ entry.when }}</p>
          <div>
            <h3>{{ entry.title }}</h3>
            <p v-if="entry.where" class="r">{{ entry.where }}</p>
            <p v-if="entry.text">{{ entry.text }}</p>
            <RouterLink v-if="entry.to" :to="entry.to">{{ entry.link }}</RouterLink>
            <a v-else-if="entry.href" :href="entry.href" target="_blank" rel="noopener">{{ entry.link }}</a>
          </div>
          <img v-if="entry.logo" class="crest" :src="entry.logo" alt="" loading="lazy" />
        </article>
        <p v-if="!group.entries.length" class="slot">This part is waiting for your own words.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'

interface Entry { when: string; title: string; where?: string; text?: string; to?: string; href?: string; link?: string; logo?: string }
const props = defineProps<{ groups: { title: string; entries: Entry[] }[] }>()

// opens on the first section that has something in it
const open = ref(Math.max(0, props.groups.findIndex((group) => group.entries.length)))

function move(event: KeyboardEvent) {
  const count = props.groups.length
  const to = { ArrowRight: open.value + 1, ArrowLeft: open.value - 1, Home: 0, End: count - 1 }[event.key]
  if (to === undefined) return
  event.preventDefault()
  open.value = (to + count) % count
  nextTick(() => document.getElementById(`exp-tab-${open.value}`)?.focus())
}
</script>
