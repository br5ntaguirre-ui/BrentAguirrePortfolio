<template>
  <!-- One long button for an account: its picture, name and what it is, in the picture's colour.
       Without an href it is a placeholder for an account that isn't up yet.
       Until there is a picture, the app's logo takes its place. -->
  <component
    :is="account.href ? 'a' : 'div'" class="account" :class="{ soon: !account.href }" :style="{ '--own': account.colour, '--own-ink': account.ink }"
    v-bind="account.href ? { href: account.href, target: '_blank', rel: 'noopener' } : {}"
  >
    <span class="face">
      <img v-if="account.picture" :src="account.picture" alt="" width="72" height="72" loading="lazy" />
      <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="logos[account.app]" /></svg>
    </span>
    <span class="says">
      <b>{{ account.name }}<span class="sr"> on {{ names[account.app] }}</span></b>
      <span>{{ account.text }}</span>
    </span>
    <svg v-if="account.picture" class="on" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="logos[account.app]" /></svg>
  </component>
</template>

<script setup lang="ts">
import logos from '@/data/logos.json'

const names = { youtube: 'YouTube', instagram: 'Instagram', pinterest: 'Pinterest' }

export interface Account { app: keyof typeof names; name: string; text: string; href?: string; picture?: string; colour?: string; ink?: string }

defineProps<{ account: Account }>()
</script>
