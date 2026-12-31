<template>
  <div class="page">
    <div class="hero">
      <div class="art" aria-hidden="true">
        <ArtPhoto class="full" name="home" />
        <svg class="flowers" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
          <g v-for="([x, y, turn, size, opacity], n) in flowers" :key="n" :transform="`translate(${x} ${y}) rotate(${turn}) scale(${size})`" :opacity="opacity">
            <g class="turn" :style="{ animationDuration: `${36 + n * 5}s` }">
              <ellipse v-for="petal in 6" :key="petal" cy="-9.5" rx="3.1" ry="6" :transform="`rotate(${petal * 60})`" />
              <circle r="2.4" />
            </g>
          </g>
        </svg>
      </div>
      <figure class="me">
        <img src="/images/brent.jpg" alt="Brent Aguirre in the SFU lab, holding a spool of black wire" width="480" height="600" />
      </figure>
      <div class="cap">
        <h1><span>brent</span> <span>aguirre</span></h1>
        <p class="lede">
          I started Engineering Science at Simon Fraser University in 2025, in the systems
          engineering option, and I expect to graduate in 2029 or 2030. I work on the wire jumper
          factory, and I film, edit and help run events for the Engineering Science Student Society.
        </p>
      </div>
    </div>

    <main>
      <div class="col">
        <PageSection title="projects">
          <article v-for="project in projects" :key="project.slug" class="e">
            <p class="m">{{ project.when }}</p>
            <div class="b">
              <h3><RouterLink :to="`/projects#${project.slug}`">{{ project.title }}</RouterLink></h3>
              <p class="r">{{ project.role }}</p>
              <p>{{ project.summary }}</p>
            </div>
          </article>
        </PageSection>
        <PageSection title="experience">
          <article class="e">
            <p class="m">may 2026 to now</p>
            <div class="b">
              <h3><RouterLink to="/media#esss">Spirit Director, Engineering Science Student Society</RouterLink></h3>
              <p class="r">film, interview, edit, help run events</p>
              <p>
                I keep students engaged between events and make the events worth showing up to. 16
                posts so far, with about 179K likes in total.
              </p>
            </div>
          </article>
        </PageSection>
      </div>

      <div class="col">
        <PageSection title="skills">
          <dl>
            <div><dt>design</dt><dd>SolidWorks, Fusion</dd></div>
            <div><dt>lab</dt><dd>Oscilloscopes and other electronics lab equipment</dd></div>
            <div><dt>media</dt><dd>Filming, interviewing, video and photo editing</dd></div>
          </dl>
        </PageSection>
        <PageSection title="achievements">
          <dl>
            <div>
              <dt>certificate</dt>
              <dd>
                <a href="https://cv.virtualtester.com/qr/?b=SLDWRKS&amp;i=C-WDQ6G25UN3" target="_blank" rel="noopener">SolidWorks Design Associate (CSWA)</a>,
                December 2026
              </dd>
            </div>
            <div><dt>scholarship</dt><dd>C.W. Mackenzie Fund scholarship, $500, May 2025</dd></div>
            <div>
              <dt>award</dt>
              <dd>
                Engineering Science Undergraduate Student Project Award (ESSEF), received twice with
                the wire jumper factory team, including $550 in 2026
              </dd>
            </div>
            <div>
              <dt>press</dt>
              <dd>
                <a href="https://eimtechnology.com/stem-pioneers-pdf-read/#flipbook-df_6307/21/" target="_blank" rel="noopener">Wire jumper factory featured in STEM Pioneers magazine, issue&nbsp;2</a>
              </dd>
            </div>
          </dl>
        </PageSection>
        <PageSection title="outside school">
          <div class="text">
            <p>Volleyball, music, making art and hiking. My favourite hike was to Garibaldi Lake.</p>
            <p>I document my life as an engineering student on <RouterLink to="/media#kbt">@1030kbt</RouterLink>.</p>
          </div>
        </PageSection>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ArtPhoto from '@/components/ArtPhoto.vue'
import PageSection from '@/components/PageSection.vue'
import projects from '@/data/projects.json'

// x, y, rotation, scale, opacity
const flowers = [
  [92, 92, 8, 1.4, 0.55], [150, 178, 30, 1.9, 0.9], [262, 96, 12, 1, 0.8], [228, 292, 40, 1.9, 0.35],
  [360, 148, 20, 1.4, 0.95], [474, 104, 50, 1.9, 0.9], [212, 436, 33, 1, 0.8], [560, 236, 14, 1.4, 0.7],
  [300, 352, 48, 1, 0.6], [96, 398, 26, 1.4, 0.5]
]
</script>
