<template>
  <section id="esss" class="part" data-part="esss">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="esss.webp" />
        <HeaderDrops class="full" name="esss.webp" :drops="drops" :phone="phoneDrops" />
        <i class="dots"></i>
      </div>
      <div class="cap"><h1>esss</h1></div>
    </div>

    <div class="main">
      <PageSection title="spirit director">
        <div class="with">
          <img class="logo" src="/images/esss-logo.png" alt="Engineering Science Student Society logo" />
          <div class="text">
            <p>
              Since May 2026 I’ve been the Spirit Director for the SFU Engineering Science Student
              Society. My job is to keep students engaged and make our events feel worth showing up
              to: filming, interviewing, editing, and helping lead and run events on the ground.
            </p>
            <AppLinks class="square" :links="links" />
          </div>
        </div>
        <StatRow :stats="esss.stats" />
      </PageSection>

      <PageSection title="most-liked reel">
        <div class="with top-reel">
          <ReelEmbed :href="featured.href" :label="featured.title" lazy />
          <div class="text">
            <p class="big">{{ featured.likes }}<span>likes, {{ featured.comments }} comments</span></p>
            <h3>{{ featured.title }}</h3>
            <p class="r">{{ roles(featured.role) }}</p>
            <p>{{ featured.desc }}</p>
            <p>{{ featured.takeaway }}</p>
          </div>
        </div>
      </PageSection>

      <PageSection class="across" title="events">
        <p>Pick an event to see its reels.</p>
        <EventGrid :events="esss.events" />
        <p class="fine">
          Likes and comments as of {{ esss.countedOn }}. Event photos from
          <a href="https://www.esss.ca/" target="_blank" rel="noopener">esss.ca</a>;
          the ProtoHacks tile uses a stock photo from <a href="https://unsplash.com/" target="_blank" rel="noopener">Unsplash</a>.
        </p>
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import EventGrid from '@/components/EventGrid.vue'
import HeaderDrops from '@/components/HeaderDrops.vue'
import PageSection from '@/components/PageSection.vue'
import ReelEmbed from '@/components/ReelEmbed.vue'
import StatRow from '@/components/StatRow.vue'
import esss from '@/data/esss.json'

const featured = esss.featured
const roles = (role: string) => role.split(' / ').join(', ')

// the society's own accounts
const links: AppLink[] = [
  { app: 'instagram', label: '@sfuengineers', href: 'https://www.instagram.com/sfuengineers/' },
  { app: 'linkedin', label: 'ESSS on LinkedIn', href: 'https://www.linkedin.com/company/sfu-engineering-science-student-society/' }
]

// kept off Brent's face and the faces in the group
const drops: [number, number, number][] = [
  [0.1, 0.74, 46], [0.165, 0.87, 18], [0.05, 0.9, 13], [0.35, 0.9, 15], [0.405, 0.68, 12], [0.635, 0.88, 19],
  [0.712, 0.8, 30], [0.765, 0.91, 14], [0.845, 0.84, 42], [0.915, 0.9, 16], [0.955, 0.77, 25]
]
const phoneDrops: typeof drops = [[0.07, 0.5, 42], [0.14, 0.63, 17], [0.19, 0.8, 15], [0.63, 0.63, 15], [0.69, 0.76, 29], [0.93, 0.75, 25], [0.85, 0.82, 14]]
</script>
