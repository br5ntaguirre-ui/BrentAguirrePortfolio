<template>
  <section v-if="today.length && !gone" class="daily" data-music aria-labelledby="daily">
    <h2 id="daily">songs of the day</h2>
    <div class="picks" role="group" aria-label="pick a song">
      <button v-for="(_, n) in today" :key="n" type="button" :aria-pressed="n === at" @click="choose(n)"><span class="sr">song </span>{{ n + 1 }}</button>
      <button type="button" class="mixer" @click="shuffle">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.7 0 2.9-1.1 3.9-2.7M13.6 9.7C14.6 8.1 15.8 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3" /></svg>
        shuffle
      </button>
    </div>
    <p>pulled from my @1030kbt Spotify</p>
    <AppLinks :links="account" />
    <SpotifyPlayer :song="today[at]" :next="shuffle" @failed="gone = true" />
  </section>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import SpotifyPlayer from '@/components/SpotifyPlayer.vue'
import { dailySongs as all, setMusic } from '@/composables/music'

// Three songs from the @1030kbt playlist, a new three every day. Spotify no longer lets a website read a playlist by itself,
// so its songs are listed in songs-of-the-day.json. To add more, copy songs in Spotify's desktop app and paste the links there.

// The whole list is dealt out three at a time, so nothing repeats until every song has had its day; then it is shuffled again.
function picks(date: Date) {
  if (all.length <= 3) return all
  const day = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000)
  const hands = Math.floor(all.length / 3)
  let seed = Math.floor(day / hands) + 1
  const deck = [...all]
  for (let n = deck.length - 1; n > 0; n--) {
    seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5) | 0
    const other = ((seed ^ (seed >>> 13)) >>> 0) % (n + 1)
    ;[deck[n], deck[other]] = [deck[other], deck[n]]
  }
  const hand = (day % hands) * 3
  return deck.slice(hand, hand + 3)
}

const account: AppLink[] = [{ app: 'spotify', label: 'open Spotify', href: 'https://open.spotify.com/user/0vfukv3d3e0gb5i0fbahgjoxq' }]
const today = picks(new Date())
const at = ref(0)
const gone = ref(false)

async function choose(n: number) {
  at.value = n
  await nextTick() // the player has the new song before it is told to play
  setMusic(true)
}
const shuffle = () => choose((at.value + 1 + Math.floor(Math.random() * (today.length - 1))) % today.length)
</script>
