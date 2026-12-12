<script setup lang="ts">
const { navOpen, searchOpen, copied } = useWikiUi()
const route = useRoute()
watch(() => route.fullPath, () => { navOpen.value = false })

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') navOpen.value = false
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
useHead({ bodyAttrs: { class: () => (navOpen.value ? 'max-lg:overflow-hidden' : '') } })
</script>

<template>
  <div class="relative isolate flex min-h-svh flex-col overflow-x-clip">
    <main class="flex-1"><slot /></main>
    <SiteFooter />

    <Transition name="fade">
      <div v-if="navOpen" class="fixed inset-0 z-40 overflow-y-auto bg-bg px-4 pt-6 pb-28 lg:hidden"><SideNav /></div>
    </Transition>
    <button type="button" class="fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-50 grid size-14 place-items-center rounded-full border border-edge bg-surface text-text shadow-[0_14px_42px_rgb(0_0_0/.5)] lg:hidden" :aria-expanded="navOpen" :aria-label="navOpen ? 'Закрыть меню' : 'Открыть меню'" @click="navOpen = !navOpen"><WikiIcon :name="navOpen ? 'close' : 'menu'" :size="22" /></button>
    <Transition name="fade">
      <div v-if="copied" role="status" class="fixed inset-x-0 bottom-6 z-[80] mx-auto w-max max-w-[calc(100%-32px)] rounded-control border border-edge bg-surface px-4 py-3 text-sm font-semibold shadow-2xl">Скопировано: <code class="font-mono text-[#a3eb69]">{{ copied }}</code></div>
    </Transition>
    <WikiSearch v-model:open="searchOpen" />
  </div>
</template>
