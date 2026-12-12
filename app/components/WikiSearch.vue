<script setup lang="ts">
// Ctrl/⌘+K search over all wiki pages. Page chunks load only when the
// dialog is opened for the first time.
import { wikiFlat } from '~/wiki/nav'
import { wikiLoaders } from '~/wiki/pages'

const open = defineModel<boolean>('open', { default: false })
const query = ref('')
const input = ref<HTMLInputElement | null>(null)
const active = ref(0)
const index = ref<{ path: string, title: string, section: string, icon: string, text: string, toc: { id: string, text: string }[] }[]>([])
let loading: Promise<void> | null = null

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

function buildIndex() {
  loading ??= Promise.all(wikiFlat.map(async (page) => {
    const data = await wikiLoaders[page.key]?.()
    return {
      path: page.path,
      title: data?.meta.title ?? page.title,
      section: page.section.title,
      icon: page.icon,
      text: data?.text ?? '',
      toc: (data?.toc ?? []).map(t => ({ id: t.id, text: t.text }))
    }
  })).then((rows) => { index.value = rows })
  return loading
}

const results = computed(() => {
  const q = norm(query.value.trim())
  if (!q) return []
  const words = q.split(/\s+/).filter(Boolean)
  return index.value.flatMap((row) => {
    const title = norm(row.title)
    const body = norm(row.text)
    let score = 0
    for (const w of words) {
      if (title.includes(w)) score += title.startsWith(w) ? 12 : 8
      else if (row.toc.some(t => norm(t.text).includes(w))) score += 4
      else if (body.includes(w)) score += 1
      else return []
    }
    const heading = row.toc.find(t => words.some(w => norm(t.text).includes(w)))
    const at = body.indexOf(words[0]!)
    const snippet = at < 0 ? '' : (at > 40 ? '…' : '') + row.text.slice(Math.max(0, at - 40), at + 90).trim() + '…'
    return [{ ...row, score, heading, snippet, href: heading ? `${row.path}#${heading.id}` : row.path }]
  }).sort((a, b) => b.score - a.score).slice(0, 8)
})

watch(results, () => { active.value = 0 })
watch(open, async (value) => {
  if (!value) return
  query.value = ''
  buildIndex()
  await nextTick()
  input.value?.focus()
})

function go(href: string) {
  open.value = false
  navigateTo(href)
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
  else if (event.key === 'ArrowDown') { active.value = Math.min(active.value + 1, results.value.length - 1); event.preventDefault() }
  else if (event.key === 'ArrowUp') { active.value = Math.max(active.value - 1, 0); event.preventDefault() }
  else if (event.key === 'Enter' && results.value[active.value]) go(results.value[active.value]!.href)
}

function onGlobalKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
  if ((event.key === 'k' || event.key === 'K' || event.key === 'л' || event.key === 'Л') && (event.ctrlKey || event.metaKey)) { event.preventDefault(); open.value = !open.value }
  else if (event.key === '/' && !typing && !open.value) { event.preventDefault(); open.value = true }
}
onMounted(() => window.addEventListener('keydown', onGlobalKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-[100] flex items-start justify-center bg-[#040408]/75 px-4 pt-[12vh] pb-4 backdrop-blur-[9px]" role="dialog" aria-modal="true" aria-label="Поиск по вики" @click.self="open = false">
      <div class="flex max-h-[72vh] w-full max-w-[660px] flex-col overflow-hidden rounded-panel border border-edge bg-surface shadow-2xl" @keydown="onKey">
        <label class="flex h-[60px] flex-none items-center gap-3 px-5 text-muted shadow-[inset_0_-1px_var(--color-line)] focus-within:shadow-[inset_0_-2px_var(--color-brand)]">
          <WikiIcon name="search" :size="19" class="flex-none" />
          <input ref="input" v-model="query" type="search" aria-label="Поиск по вики" placeholder="Найти механику, команду, ивент..." autocomplete="off" spellcheck="false" class="h-full min-w-0 flex-1 bg-transparent text-[17px] text-white outline-none placeholder:text-[#97929b] [&::-webkit-search-cancel-button]:hidden">
          <button type="button" aria-label="Закрыть поиск" class="-mr-2 grid size-10 place-items-center hover:text-text" @click="open = false"><WikiIcon name="close" :size="18" /></button>
        </label>
        <div class="overflow-y-auto p-2">
          <p v-if="!query.trim()" class="flex flex-wrap items-center gap-2 px-3 py-4 text-sm text-muted">Например:
            <button v-for="word in ['кирка', 'стекло', 'рейд', 'клан']" :key="word" type="button" class="rounded-control border border-[#34343c] bg-raised px-3 py-1.5 text-soft hover:border-[#64616a] hover:text-text" @click="query = word; input?.focus()">{{ word }}</button>
          </p>
          <p v-else-if="!index.length" class="px-3 py-4 text-sm text-muted">Загружаем вики...</p>
          <p v-else-if="!results.length" class="px-3 py-4 text-sm text-muted">Ничего не нашлось. Попробуйте другое слово.</p>
          <a v-for="(r, i) in results" :key="r.href" :href="r.href" class="flex items-center gap-3.5 rounded-control p-3" :class="{ 'bg-[#242027]': i === active }" @mouseenter="active = i" @click.prevent="go(r.href)">
            <span class="grid size-9 flex-none place-items-center rounded-control text-white" :class="i === active ? 'bg-cta' : 'bg-raised'"><WikiIcon :name="r.icon" :size="17" /></span>
            <span class="min-w-0 flex-1">
              <strong class="block truncate text-[15px]">{{ r.title }}<span v-if="r.heading" class="font-medium text-muted"> / {{ r.heading.text }}</span></strong>
              <span class="block truncate text-[13px] text-muted">{{ r.snippet || r.section }}</span>
            </span>
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>
