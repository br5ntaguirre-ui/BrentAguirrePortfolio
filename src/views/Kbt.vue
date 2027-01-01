<template>
  <section id="kbt" class="part" data-part="kbt">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="kbt.webp" />
        <HeaderDrops class="full" name="kbt.webp" :drops="drops" :phone="phoneDrops" />
        <i class="dots"></i>
      </div>
      <div class="cap"><h1>@1030kbt</h1></div>
    </div>

    <div class="main">
      <PageSection title="the account">
        <div class="with">
          <picture>
            <source srcset="/images/kbt-avatar.png" media="(prefers-reduced-motion: reduce)" />
            <img class="ava" src="/images/kbt-avatar-spin.gif" alt="@1030kbt avatar: a drawn character with dark hair and goggles" />
          </picture>
          <div class="text">
            <p>
              I document my life as an engineering student here. I started the account in my first
              year of engineering.
            </p>
            <AppLinks :links="accounts" />
          </div>
        </div>
      </PageSection>

      <PageSection title="so far">
        <StatRow :stats="kbt.totals.stats" />
        <p class="m">counted {{ kbt.totals.countedOn }}</p>
      </PageSection>

      <PageSection title="what I film with">
        <div class="with">
          <figure class="gear">
            <img src="/images/powershot-a570.jpg" alt="A silver Canon PowerShot A570 IS seen from the front" width="860" height="747" loading="lazy" />
            <figcaption>
              Photo: <a href="https://commons.wikimedia.org/wiki/File:Canon_powershot_a570_is.jpg" target="_blank" rel="noopener">Vibrantspirit</a>,
              <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, cropped
            </figcaption>
          </figure>
          <div class="text">
            <p>
              A <a href="https://global.canon/en/c-museum/product/dcc542.html" target="_blank" rel="noopener">Canon PowerShot A570 IS</a>,
              a point-and-shoot from 2007. It has 7.1 megapixels, records 640 by 480 video and runs on
              two AA batteries.
            </p>
            <p>
              The rest of what I use for videos is on
              <a href="https://www.amazon.ca/shop/1030kbt?tag=1030kbt-20" target="_blank" rel="sponsored noopener">my Amazon storefront</a>.
            </p>
            <p class="fine">
              The storefront is an affiliate link. As an Amazon Associate I earn from qualifying
              purchases.
            </p>
          </div>
        </div>
      </PageSection>

      <PageSection title="teaching">
        <div class="text">
          <p>I also use the account to teach and speak in public. This is a talk I gave on object-oriented programming, explained in Minecraft terms.</p>
          <TubeVideo id="WQRgbkbcZ3U" title="Explaining object-oriented programming in Minecraft terms, uncut." />
        </div>
      </PageSection>

      <PageSection title="partners">
        <ul v-if="partners.length" class="posts">
          <li v-for="partner in partners" :key="partner.name">
            <a :href="partner.href" target="_blank" rel="sponsored noopener">{{ partner.name }}</a> {{ partner.what }}
          </li>
        </ul>
        <div v-else class="text">
          <p>No brand partners yet. If your brand would fit @1030kbt, I'd like to hear from you.</p>
        </div>
        <AppLinks class="square" :links="[{ app: 'email', label: 'kaboomtoon@gmail.com', href: 'mailto:kaboomtoon@gmail.com' }]" />
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import AppLinks, { type AppLink } from '@/components/AppLinks.vue'
import ArtPhoto from '@/components/ArtPhoto.vue'
import HeaderDrops from '@/components/HeaderDrops.vue'
import PageSection from '@/components/PageSection.vue'
import StatRow from '@/components/StatRow.vue'
import TubeVideo from '@/components/TubeVideo.vue'
import kbt from '@/data/kbt.json'

const accounts: AppLink[] = [
  { app: 'instagram', label: 'Instagram', href: 'https://instagram.com/1030kbt' },
  { app: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@1030kbt' },
  { app: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@1030kbt' },
  { app: 'spotify', label: 'Spotify', href: 'https://open.spotify.com/user/0vfukv3d3e0gb5i0fbahgjoxq' }
]

interface Partner {
  name: string
  what: string
  href: string
}

// Add a partner here once an agreement is confirmed, e.g.
// { name: 'Brand', what: 'What we make together', href: 'https://…' }
const partners: Partner[] = []

// drops on the header photo: where (shares of its width and height) and how big, kept off Brent
const drops: [number, number, number][] = [
  [0.1, 0.74, 46], [0.165, 0.87, 18], [0.05, 0.9, 13], [0.435, 0.77, 24], [0.39, 0.91, 14], [0.495, 0.87, 17],
  [0.545, 0.55, 15], [0.59, 0.78, 14], [0.625, 0.88, 16], [0.635, 0.42, 32], [0.5, 0.33, 13], [0.945, 0.89, 23]
]
const phoneDrops: typeof drops = [[0.07, 0.5, 42], [0.14, 0.63, 17], [0.3, 0.78, 16], [0.41, 0.6, 15], [0.47, 0.8, 24], [0.56, 0.47, 18]]
</script>
