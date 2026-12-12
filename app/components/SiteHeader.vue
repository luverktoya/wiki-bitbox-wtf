<script setup lang="ts">
import { SHOP_URL } from '~/utils/site'

const { searchOpen, navOpen } = useWikiUi()
const isMac = ref(false)
onMounted(() => { isMac.value = /Mac|iPhone|iPad/.test(navigator.platform) })
const iconLink = 'grid size-11 flex-none place-items-center rounded-2xl text-[#a09ba5] transition-colors hover:bg-[#242027] hover:text-text'
</script>

<template>
  <header class="pointer-events-none fixed inset-x-3 top-[max(12px,env(safe-area-inset-top))] z-50 flex justify-center">
    <div class="pointer-events-auto flex h-16 w-full max-w-[720px] items-center gap-1 rounded-full border border-edge bg-surface pr-3 pl-3.5 shadow-[0_8px_26px_#0005,inset_0_1px_0_#ffffff05]">
      <NuxtLink to="/" class="flex flex-none items-center gap-2 rounded-xl pr-2 text-lg font-medium tracking-tight" aria-label="Вики BitBox, на главную">
        <img src="/assets/logo.png" alt="" width="44" height="47" class="h-[47px] w-11 object-contain">
        <span class="max-[420px]:hidden">BitBox</span>
        <span class="text-[13px] text-[#655f69] max-[420px]:hidden" aria-hidden="true">×</span>
        <span class="text-brand">Вики</span>
      </NuxtLink>
      <button type="button" class="ml-auto flex h-11 items-center gap-2.5 rounded-full px-3 text-sm text-[#a09ba5] transition-colors hover:text-text sm:mx-2 sm:flex-1 sm:bg-deep sm:px-4" aria-label="Поиск по вики" @click="searchOpen = true">
        <WikiIcon name="search" :size="18" />
        <span class="max-sm:hidden">Найти механику...</span>
        <kbd class="ml-auto font-sans text-xs text-[#85808a] max-sm:hidden">{{ isMac ? '⌘' : 'Ctrl' }} K</kbd>
      </button>
      <NuxtLink to="/#sections" :class="iconLink" class="max-lg:hidden" title="Разделы" aria-label="Разделы"><WikiIcon name="sections" :size="21" /></NuxtLink>
      <a :href="SHOP_URL" :class="iconLink" title="Магазин" aria-label="Магазин BitBox"><WikiIcon name="store" :size="21" /></a>
      <button type="button" :class="iconLink" class="lg:hidden" :aria-expanded="navOpen" :aria-label="navOpen ? 'Закрыть меню' : 'Открыть меню'" @click="navOpen = !navOpen"><WikiIcon :name="navOpen ? 'close' : 'menu'" :size="21" /></button>
    </div>
  </header>
</template>
