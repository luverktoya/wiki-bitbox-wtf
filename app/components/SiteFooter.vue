<script setup lang="ts">
import { SHOP_URL, SOCIALS } from '~/utils/site'
</script>

<template>
  <footer class="shell relative flex flex-wrap items-center justify-between gap-x-7 gap-y-4 pt-10 pb-9 text-[13px] text-muted">
    <p class="flex items-baseline gap-2.5"><strong class="font-display text-2xl leading-none font-bold tracking-wider text-[#d7d6da]">BITBOX</strong> © 2026</p>
    <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Ссылки проекта">
      <a :href="SHOP_URL" class="transition-colors hover:text-text">Магазин</a>
      <a v-for="s in SOCIALS" :key="s.id" :href="s.url" target="_blank" rel="noopener" class="transition-colors hover:text-text">{{ s.label }}</a>
      <a href="mailto:support@bitbox.wtf" class="transition-colors hover:text-text">support@bitbox.wtf</a>
    </nav>
  </footer>
</template>
