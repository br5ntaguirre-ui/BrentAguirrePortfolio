<template>
  <!-- One Instagram post in Instagram's own frame, which brings its own links to the post and the profile. -->
  <figure class="reel">
    <div class="frame" :style="height ? { height: `${height}px` } : undefined">
      <p aria-hidden="true">loading from Instagram</p>
      <iframe v-if="!wait" ref="frame" :src="`${href}embed/`" :title="`Instagram post: ${label}`" :loading="lazy ? 'lazy' : 'eager'" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen scrolling="no"></iframe>
    </div>
    <figcaption v-if="$slots.default"><slot /></figcaption>
  </figure>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

defineProps<{ href: string; label: string; lazy?: boolean; wait?: boolean }>()

// Instagram's frame says how tall its post is once it has loaded. Until then it keeps the usual height of a reel.
const frame = ref<HTMLIFrameElement | null>(null)
const height = ref(0)

function onMessage(event: MessageEvent) {
  if (event.origin !== 'https://www.instagram.com' || event.source !== frame.value?.contentWindow) return
  try {
    const said = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
    const tall = Number(said?.details?.height)
    if (said?.type === 'MEASURE' && tall > 200) height.value = Math.min(tall, 1400)
  } catch {
    // not one of the messages this is waiting for
  }
}

onMounted(() => window.addEventListener('message', onMessage))
onUnmounted(() => window.removeEventListener('message', onMessage))
</script>
