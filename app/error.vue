<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
const { searchOpen } = useWikiUi()

useSeoMeta({
  title: () => (missing.value ? 'Страница не найдена — вики BitBox' : 'Ошибка — вики BitBox'),
  robots: 'noindex, follow'
})
</script>

<template>
  <WikiShell>
    <section class="shell flex min-h-[70svh] flex-col items-start justify-center pt-32 pb-20">
      <p class="font-card text-[clamp(72px,14vw,168px)] leading-none font-black text-cta">{{ error.statusCode }}</p>
      <h1 class="mt-6 font-display text-[clamp(34px,5vw,56px)] leading-[1.05] font-bold tracking-tight">{{ missing ? 'Такой страницы нет' : 'Что-то сломалось' }}</h1>
      <p class="mt-4 max-w-xl text-[17px] leading-relaxed text-soft">{{ missing ? 'Возможно, её переименовали. Попробуйте поиск или вернитесь на главную.' : 'Обновите страницу или вернитесь на главную.' }}</p>
      <div class="mt-8 flex flex-wrap gap-3">
        <UiButton primary @click="clearError({ redirect: '/' })">На главную <WikiIcon name="arrow" :size="16" /></UiButton>
        <UiButton @click="searchOpen = true">Поиск <WikiIcon name="search" :size="16" /></UiButton>
      </div>
    </section>
  </WikiShell>
</template>
