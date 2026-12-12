<script setup lang="ts">
defineProps<{ items: { name: string, path?: string }[] }>()
</script>

<template>
  <nav aria-label="Хлебные крошки" class="flex flex-wrap items-center gap-1.5 text-sm font-medium text-muted">
    <NuxtLink to="/" class="transition-colors hover:text-text">Вики</NuxtLink>
    <template v-for="item in items" :key="item.name">
      <WikiIcon name="chevron" :size="14" />
      <NuxtLink v-if="item.path" :to="item.path" class="transition-colors hover:text-text">{{ item.name }}</NuxtLink>
      <span v-else aria-current="page" class="text-soft">{{ item.name }}</span>
    </template>
  </nav>
</template>
