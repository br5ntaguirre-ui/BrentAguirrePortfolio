<template>
  <!-- Links to profiles on other sites, or an email address: the app's logo and name, which take on the app's own colours when pointed at.
       A link without an href is a placeholder for an account that isn't up yet. -->
  <ul class="apps">
    <li v-for="link in links" :key="link.label">
      <component :is="link.href ? 'a' : 'span'" :class="[link.app, { soon: !link.href }]" v-bind="link.href ? { href: link.href, ...(link.app !== 'email' && { target: '_blank', rel: 'noopener' }) } : {}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path :d="logos[link.app]" /></svg>
        {{ link.label }}
      </component>
    </li>
  </ul>
</template>

<script setup lang="ts">
import logos from '@/data/logos.json'

export interface AppLink { app: keyof typeof logos; label: string; href?: string }

defineProps<{ links: AppLink[] }>()
</script>
