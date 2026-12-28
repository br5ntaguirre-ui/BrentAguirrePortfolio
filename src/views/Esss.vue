<template>
  <section id="esss" class="part" data-part="esss">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="esss" />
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
        <div class="with">
          <p class="big">{{ featured.likes }}<span>likes, {{ featured.comments }} comments</span></p>
          <div class="text">
            <h3>{{ featured.title }}</h3>
            <p class="r">{{ roles(featured.role) }}</p>
            <p>{{ featured.desc }}</p>
            <p>{{ featured.takeaway }}</p>
            <LinkRow :links="[{ label: 'Watch on Instagram', href: featured.href }]" />
          </div>
        </div>
      </PageSection>

      <PageSection title="events">
        <article v-for="event in esss.events" :key="event.title" class="e">
          <p class="m">{{ event.when }}</p>
          <div class="b">
            <h3>{{ event.title }}</h3>
            <p class="r">{{ roles(event.role) }}</p>
            <p>{{ event.desc }}</p>
          </div>
          <ul class="posts">
            <li v-for="post in event.posts" :key="post.href">
              <a :href="post.href" target="_blank" rel="noopener">{{ post.label }}</a> <span>{{ post.likes }} likes</span>
            </li>
          </ul>
        </article>
        <p class="m">likes and comments as of {{ esss.countedOn }}</p>
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import ArtPhoto from '@/components/ArtPhoto.vue'
import LinkRow from '@/components/LinkRow.vue'
import PageSection from '@/components/PageSection.vue'
import StatRow from '@/components/StatRow.vue'
import esss from '@/data/esss.json'

const featured = esss.featured
const roles = (role: string) => role.split(' / ').join(', ')

const links = [
  { label: '@sfuengineers', href: 'https://www.instagram.com/sfuengineers/' },
  { label: 'My LinkedIn', href: 'https://ca.linkedin.com/in/brent-aguirre-84153b336' }
]
</script>
