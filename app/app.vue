<script setup lang="ts">
import interCyrillic from '@fontsource-variable/inter/files/inter-cyrillic-wght-normal.woff2?url'
import oswaldCyrillic from '@fontsource-variable/oswald/files/oswald-cyrillic-wght-normal.woff2?url'

// Шрифты первого экрана грузим сразу, чтобы заголовок не прыгал
useHead({
  link: [interCyrillic, oswaldCyrillic].map(href => ({ rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: 'anonymous' }))
})
</script>

<template>
  <WikiShell>
    <NuxtPage />
  </WikiShell>
</template>
