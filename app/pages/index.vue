<script setup lang="ts">
import { wikiNav } from '~/wiki/nav'
import { SITE_URL } from '~/utils/site'

// Ритм сетки как в каталоге магазина: крупная, широкая, две маленькие и наоборот
const sizes = ['large', 'wide', 'small', 'small', 'wide', 'large', 'small', 'small'] as const
const spans = { large: 'sm:col-span-2 lg:col-span-6 lg:row-span-2', wide: 'sm:col-span-2 lg:col-span-6', small: 'lg:col-span-3' }

usePageSeo({
  title: 'Вики BitBox — гайд по Minecraft BoxPvP серверу',
  description: 'База знаний Minecraft-сервера BitBox: первые шаги, кирки и шахты, сеты, ивенты, кланы, экономика, команды и донат. IP: mc.bitbox.wtf.',
  path: '/',
  og: 'home',
  graph: [{
    '@type': 'ItemList',
    name: 'Разделы вики BitBox',
    itemListElement: wikiNav.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: `${SITE_URL}/${s.id}` }))
  }]
})
</script>

<template>
  <div class="relative">
    <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div v-for="row in 13" :key="row" class="outline-type" :style="{ marginLeft: `${[-.12, -2.15, -1.08, -3.05][row % 4]}em` }">
        <div class="marquee" :class="{ '[animation-direction:reverse]': row % 2 }"><span v-for="word in 8" :key="word">bitbox.wtf</span></div>
      </div>
      <div class="absolute inset-0 bg-shard [clip-path:polygon(63%_0,100%_0,100%_70%,21%_100%)] [mask-image:linear-gradient(#000_55%,transparent)]" />
    </div>

    <section class="shell relative py-6 lg:py-8">
      <!-- Видимого заголовка нет, этот для поисковиков и скринридеров -->
      <h1 class="sr-only">Вики BitBox: гайд по BoxPvP</h1>
      <div class="grid gap-3 sm:grid-cols-2 lg:auto-rows-[229px] lg:grid-cols-12">
        <SectionCard v-for="(section, i) in wikiNav" :key="section.id" :section="section" :size="sizes[i]!" :eager="i < 4" :class="spans[sizes[i]!]" />
      </div>
    </section>
  </div>
</template>
