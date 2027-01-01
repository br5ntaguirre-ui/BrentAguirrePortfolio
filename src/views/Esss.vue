<template>
  <section id="esss" class="part" data-part="esss">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="esss.webp" />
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
            <LinkRow :links="links" />
          </div>
        </div>
        <StatRow :stats="esss.stats" />
      </PageSection>

      <PageSection title="most-liked reel">
        <div class="with top-reel">
          <ReelEmbed :href="featured.href" :label="featured.title" lazy>
            <a :href="featured.href" target="_blank" rel="noopener">Watch on Instagram</a>
          </ReelEmbed>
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
          the SolidWorks and ProtoHacks tiles use stock photos from <a href="https://unsplash.com/" target="_blank" rel="noopener">Unsplash</a>.
        </p>
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import ArtPhoto from '@/components/ArtPhoto.vue'
import EventGrid from '@/components/EventGrid.vue'
import LinkRow from '@/components/LinkRow.vue'
import PageSection from '@/components/PageSection.vue'
import ReelEmbed from '@/components/ReelEmbed.vue'
import StatRow from '@/components/StatRow.vue'
import esss from '@/data/esss.json'

const featured = esss.featured
const roles = (role: string) => role.split(' / ').join(', ')

const links = [
  { label: '@sfuengineers', href: 'https://www.instagram.com/sfuengineers/' },
  { label: 'My LinkedIn', href: 'https://ca.linkedin.com/in/brent-aguirre-84153b336' }
]
</script>
