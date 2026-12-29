<template>
  <section id="kbt" class="part" data-part="kbt">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="kbt" />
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
            <p class="links">
              <a href="https://instagram.com/1030kbt" target="_blank" rel="noopener">Instagram</a>
              <a href="https://www.tiktok.com/@1030kbt" target="_blank" rel="noopener">TikTok</a>
              <a href="https://www.youtube.com/@1030kbt" target="_blank" rel="noopener">YouTube</a>
              <a href="https://open.spotify.com/user/0vfukv3d3e0gb5i0fbahgjoxq" target="_blank" rel="noopener">Spotify</a>
              <a href="https://www.pinterest.com/1030kbt" target="_blank" rel="noopener">Pinterest</a>
            </p>
          </div>
        </div>
      </PageSection>

      <PageSection title="so far">
        <StatRow :stats="kbt.totals.stats" />
        <p class="m">counted {{ kbt.totals.countedOn }}</p>
      </PageSection>

      <PageSection title="what I film with">
        <div class="with">
          <LineDrawing class="gear" name="camera" alt="Line drawing of a small point-and-shoot camera" />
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

      <PageSection title="partners">
        <ul v-if="partners.length" class="posts">
          <li v-for="partner in partners" :key="partner.name">
            <a :href="partner.href" target="_blank" rel="sponsored noopener">{{ partner.name }}</a> {{ partner.what }}
          </li>
        </ul>
        <div v-else class="text">
          <p>No brand partners yet. If your brand would fit @1030kbt, I'd like to hear from you.</p>
        </div>
        <p class="links"><a href="mailto:kaboomtoon@gmail.com">kaboomtoon@gmail.com</a></p>
      </PageSection>
    </div>
  </section>
</template>

<script setup lang="ts">
import ArtPhoto from '@/components/ArtPhoto.vue'
import LineDrawing from '@/components/LineDrawing.vue'
import PageSection from '@/components/PageSection.vue'
import StatRow from '@/components/StatRow.vue'
import kbt from '@/data/kbt.json'

interface Partner {
  name: string
  what: string
  href: string
}

// Add a partner here once an agreement is confirmed, e.g.
// { name: 'Brand', what: 'What we make together', href: 'https://…' }
const partners: Partner[] = []
</script>
