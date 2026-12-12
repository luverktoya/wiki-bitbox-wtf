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
    <SiteHeader />
    <main class="flex-1"><slot /></main>
    <SiteFooter />

    <Transition name="fade">
      <div v-if="navOpen" class="fixed inset-0 z-40 overflow-y-auto bg-bg px-4 pt-24 pb-10 lg:hidden"><SideNav /></div>
    </Transition>
    <Transition name="fade">
      <div v-if="copied" role="status" class="fixed inset-x-0 bottom-6 z-[80] mx-auto w-max max-w-[calc(100%-32px)] rounded-control border border-edge bg-surface px-4 py-3 text-sm font-semibold shadow-2xl">Скопировано: <code class="font-mono text-[#a3eb69]">{{ copied }}</code></div>
    </Transition>
    <WikiSearch v-model:open="searchOpen" />
  </div>
</template>
