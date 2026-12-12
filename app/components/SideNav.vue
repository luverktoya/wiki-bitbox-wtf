<script setup lang="ts">
import { wikiNav } from '~/wiki/nav'

const route = useRoute()
const path = computed(() => route.path.replace(/\/$/, ''))
</script>

<template>
  <nav aria-label="Разделы вики" class="space-y-6">
    <section v-for="section in wikiNav" :key="section.id">
      <NuxtLink :to="`/${section.id}`" class="mb-1.5 block px-3 font-display text-[19px] leading-tight font-bold transition-colors hover:text-text" :class="path.startsWith(`/${section.id}`) ? 'text-brand' : 'text-soft'">{{ section.title }}</NuxtLink>
      <NuxtLink
        v-for="p in section.pages" :key="p.slug" :to="`/${section.id}/${p.slug}`"
        class="flex items-center gap-2.5 rounded-control px-3 py-2 text-sm leading-tight font-medium transition-colors"
        :class="path === `/${section.id}/${p.slug}` ? 'bg-text text-[#0b0b0e]' : 'text-muted hover:bg-raised hover:text-text'"
      >
        <WikiIcon :name="p.icon" :size="16" class="flex-none" />{{ p.title }}
      </NuxtLink>
    </section>
  </nav>
</template>
