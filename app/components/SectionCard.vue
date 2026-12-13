<script setup lang="ts">
import type { WikiNavSection } from '~/wiki/nav'
import { plural } from '~/utils/format'

defineProps<{ section: WikiNavSection, size: 'large' | 'wide' | 'small', eager?: boolean }>()
</script>

<template>
  <NuxtLink
    :to="`/${section.id}`"
    class="group relative isolate flex min-h-[220px] flex-col justify-end overflow-hidden rounded-panel shadow-[inset_0_0_0_1px_rgb(255_255_255/.05)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--accent),0_18px_40px_-18px_var(--accent)]"
    :class="size === 'large' ? 'p-6 lg:min-h-[470px]' : 'p-[18px]'"
    :style="{ '--accent': section.color[0] }"
  >
    <span class="absolute inset-0 -z-10 bg-[#0c0c0f]">
      <img :src="`/shots/800/${section.cover}.webp`" :srcset="`/shots/800/${section.cover}.webp 800w, /shots/${section.cover}.webp 1600w`" :sizes="size === 'small' ? '(max-width: 640px) 100vw, 360px' : '(max-width: 1024px) 100vw, 740px'" alt="" width="800" height="450" :loading="eager ? 'eager' : 'lazy'" :decoding="eager ? 'sync' : 'async'" class="size-full object-cover transition-transform duration-500 group-hover:scale-105">
      <span class="absolute inset-0 bg-[linear-gradient(155deg,color-mix(in_srgb,var(--accent)_34%,transparent),transparent_45%),linear-gradient(to_top,#0c0c0f_12%,rgb(12_12_15/.72)_48%,transparent)]" />
    </span>
    <span class="absolute top-4 left-4 rounded-panel bg-(--accent) px-2 py-1.5 text-[11.5px] leading-none font-extrabold text-[#0b0b0e]">{{ section.pages.length }} {{ plural(section.pages.length, 'страница', 'страницы', 'страниц') }}</span>
    <h2 class="font-card leading-none font-black tracking-[-.03em] text-white uppercase" :class="size === 'large' ? 'text-[clamp(26px,3.4vw,50px)]' : size === 'wide' ? 'text-[clamp(22px,2.1vw,30px)]' : 'text-[clamp(19px,1.45vw,22px)]'">{{ section.title }}</h2>
    <span class="mt-3 flex items-end justify-between gap-4">
      <span class="text-[13.5px] leading-snug text-[#cfced4]" :class="{ 'line-clamp-2': size !== 'large', 'max-w-md text-[15px]': size === 'large' }">{{ section.pages.map(p => p.title).join(', ') }}</span>
      <span class="grid size-[46px] flex-none place-items-center rounded-panel bg-(--accent) text-[#0b0b0e] transition-[filter] group-hover:brightness-110"><WikiIcon name="chevron" :size="18" /></span>
    </span>
  </NuxtLink>
</template>
