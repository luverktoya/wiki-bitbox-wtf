<script setup lang="ts">
import { wikiNav } from '~/wiki/nav'
import { loadWikiPage } from '~/wiki/pages'
import { absoluteUrl } from '~/composables/usePageSeo'

const route = useRoute()
const section = wikiNav.find(s => s.id === route.params.section)
if (!section) throw notFound()

const { data: pages } = await useAsyncData(`section:${section.id}`, () => Promise.all(section.pages.map(async (p) => {
  const page = await loadWikiPage(`${section.id}/${p.slug}`)
  return { ...p, path: `/${section.id}/${p.slug}`, title: page?.meta.title ?? p.title, description: page?.meta.description ?? '' }
})))

usePageSeo({
  title: `${section.title} — вики BitBox, Minecraft BoxPvP`,
  description: section.description,
  path: `/${section.id}`,
  og: section.id,
  crumbs: [{ name: section.title, path: `/${section.id}` }],
  graph: [{
    '@type': 'CollectionPage',
    name: section.title,
    description: section.description,
    url: absoluteUrl(`/${section.id}`),
    inLanguage: 'ru',
    hasPart: (pages.value ?? []).map(p => ({ '@type': 'Article', headline: p.title, url: absoluteUrl(p.path) }))
  }]
})
</script>

<template>
  <WikiLayout v-if="section">
    <WikiCrumbs :items="[{ name: section.title }]" />
    <h1 class="mt-5 font-display text-[clamp(40px,5.2vw,68px)] leading-[1.05] font-bold tracking-[-.03em]">{{ section.title }}</h1>
    <p class="mt-4 max-w-[640px] text-lg leading-relaxed text-soft">{{ section.description }}</p>
    <ul class="mt-10 grid gap-3 sm:grid-cols-2">
      <li v-for="p in pages" :key="p.slug">
        <NuxtLink :to="p.path" class="group flex h-full gap-4 rounded-panel bg-[linear-gradient(155deg,#2a1418,#111115_70%)] p-5 shadow-[inset_0_0_0_1px_rgb(255_255_255/.06)] transition-shadow hover:shadow-[inset_0_0_0_1px_rgb(255_52_58/.6)]">
          <span class="grid size-11 flex-none place-items-center rounded-control bg-cta text-white"><WikiIcon :name="p.icon" :size="21" /></span>
          <span><h2 class="text-[17px] leading-snug font-bold">{{ p.title }}</h2><span class="mt-1.5 block text-sm leading-relaxed text-muted">{{ p.description }}</span></span>
        </NuxtLink>
      </li>
    </ul>
  </WikiLayout>
</template>
