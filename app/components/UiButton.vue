<script setup lang="ts">
import { NuxtLink } from '#components'

defineProps<{ to?: string, primary?: boolean }>()
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="flex h-[52px] items-center justify-between gap-6 rounded-control border px-4 text-[15px] font-semibold tracking-tight whitespace-nowrap transition-colors [&>svg]:flex-none"
    :class="primary ? 'border-cta bg-cta text-white hover:border-cta-hover hover:bg-cta-hover' : 'border-[#34343c] bg-raised text-[#f1f0f3] hover:border-[#64616a] hover:bg-[#23232a]'"
  >
    <slot />
  </component>
</template>
