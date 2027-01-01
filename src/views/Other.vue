<template>
  <section id="other" class="part" data-part="other">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="other.webp" />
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
</script>
