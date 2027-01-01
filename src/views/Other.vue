<template>
  <section id="other" class="part" data-part="other">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="other.webp" />
        <HeaderDrops class="full" name="other.webp" :drops="drops" :phone="phoneDrops" />
        <i class="dots"></i>
      </div>
      <div class="cap"><h1>other media</h1></div>
    </div>

    <div class="main">
      <PageSection title="accounts">
        <ul class="accounts">
          <li v-for="account in accounts" :key="account.name"><AccountButton :account="account" /></li>
        </ul>
      </PageSection>
      <template v-for="board in boards" :key="board.title">
        <PageSection class="pinned" :class="board.pin" :title="board.title" :note="board.note">
          <p>{{ board.text }}</p>
        </PageSection>
        <PageSection class="across pieces" :class="board.pin">
          <PinBoard :pieces="board.pieces" />
          <PostLine v-if="board.posts" :posts="board.posts" />
        </PageSection>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import AccountButton, { type Account } from '@/components/AccountButton.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import HeaderDrops from '@/components/HeaderDrops.vue'
import PageSection from '@/components/PageSection.vue'
import PinBoard, { type Piece } from '@/components/PinBoard.vue'
import PostLine, { type Post } from '@/components/PostLine.vue'
import other from '@/data/other.json'

// Add to src/data/other.json to grow the list. An account without an "href" shows as coming soon,
// "colour" is the main colour of its profile picture, and "ink" is a dark text colour for a light one.
const accounts = other.accounts as Account[]

// Polaroids, one board per section, and "pin" is the colour that marks it: green-pin or blue-pin.
// "posts" are Instagram posts shown in a line under them, newest first.
const boards = other.boards as { title: string; note?: string; pin: string; text: string; pieces: Piece[]; posts?: Post[] }[]

// drops on the header photo: where (shares of its width and height) and how big
const drops: [number, number, number][] = [
  [0.1, 0.74, 46], [0.165, 0.87, 18], [0.05, 0.9, 13], [0.582, 0.42, 66], [0.783, 0.6, 90], [0.9, 0.29, 42], [0.7, 0.18, 24], [0.505, 0.67, 23],
  [0.667, 0.76, 32], [0.935, 0.74, 28], [0.865, 0.89, 24], [0.45, 0.9, 17], [0.56, 0.86, 19], [0.965, 0.5, 15]
]
const phoneDrops: typeof drops = [
  [0.07, 0.5, 42], [0.14, 0.63, 17], [0.34, 0.44, 42], [0.68, 0.57, 64], [0.87, 0.3, 30], [0.45, 0.73, 22], [0.28, 0.77, 14], [0.93, 0.73, 22]
]
</script>
