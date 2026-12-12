<script setup lang="ts">
import { wikiFlat } from '~/wiki/nav'
import { loadWikiPage } from '~/wiki/pages'
import { humanDate } from '~/utils/format'
import { SITE_URL } from '~/utils/site'
import { absoluteUrl } from '~/composables/usePageSeo'

definePageMeta({ key: route => route.path })

const route = useRoute()
const router = useRouter()
const { copy } = useWikiUi()

const position = wikiFlat.findIndex(p => p.key === `${route.params.section}/${route.params.slug}`)
const current = wikiFlat[position]
if (!current) throw notFound()
const prev = wikiFlat[position - 1]
const next = wikiFlat[position + 1]

const { data: page } = await useAsyncData(`wiki:${current.key}`, () => loadWikiPage(current.key))
if (!page.value) throw notFound()

const { meta, toc, images, faq } = page.value
const title = meta.title ?? current.title
const url = absoluteUrl(current.path)

usePageSeo({
  title: `${title} — вики BitBox, Minecraft BoxPvP`,
  description: meta.description ?? current.section.description,
  path: current.path,
  og: current.key,
  type: 'article',
  updated: meta.updated,
  noindex: meta.noindex,
  crumbs: [{ name: current.section.title, path: `/${current.section.id}` }, { name: title, path: current.path }],
  graph: [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: title,
      description: meta.description,
      mainEntityOfPage: url,
      inLanguage: 'ru',
      articleSection: current.section.title,
      image: [`${SITE_URL}/og/${current.key}.jpg`, ...images.map(i => SITE_URL + i)],
      dateModified: meta.updated,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      author: { '@id': `${SITE_URL}/#organization` },
      publisher: { '@id': `${SITE_URL}/#organization` }
    },
    ...(faq?.length
      ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }]
      : [])
  ]
})

// Внутренние ссылки из текста ведём через роутер, команды копируем
function onContentClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  const command = target.closest<HTMLElement>('.wk-cmd')?.dataset.copy
  if (command) return copy(command)
  const link = target.closest<HTMLAnchorElement>('a[href]')
  const href = link?.getAttribute('href') ?? ''
  if (link && href.startsWith('/') && !link.target && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
    event.preventDefault()
    router.push(href)
  }
}

// Подсветка текущего заголовка в оглавлении
const activeId = ref(toc[0]?.id ?? '')
let observer: IntersectionObserver | undefined
onMounted(() => {
  const visible = new Set<string>()
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)
    const first = toc.find(t => visible.has(t.id))
    if (first) activeId.value = first.id
  }, { rootMargin: '-96px 0px -60% 0px' })
  for (const t of toc) {
    const el = document.getElementById(t.id)
    if (el) observer.observe(el)
  }
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <WikiLayout v-if="page && current">
    <article>
      <WikiCrumbs :items="[{ name: current.section.title, path: `/${current.section.id}` }, { name: title }]" />
      <h1 class="mt-5 font-display text-[clamp(38px,4.8vw,62px)] leading-[1.08] font-bold tracking-[-.03em] text-balance">{{ title }}</h1>
      <p v-if="meta.description" class="mt-4 text-lg leading-relaxed text-soft">{{ meta.description }}</p>
      <p v-if="meta.updated" class="mt-4 text-sm text-muted">Обновлено <time :datetime="meta.updated">{{ humanDate(meta.updated) }}</time></p>

      <details v-if="toc.length > 1" class="mt-6 rounded-panel bg-surface shadow-[inset_0_0_0_1px_var(--color-line)] xl:hidden">
        <summary class="px-4 py-3.5 text-[15px] font-semibold">На этой странице</summary>
        <ul class="px-4 pb-3"><li v-for="t in toc" :key="t.id" :class="{ 'pl-4': t.level > 2 }"><a :href="`#${t.id}`" class="block py-1.5 text-sm text-muted hover:text-text">{{ t.text }}</a></li></ul>
      </details>

      <!-- eslint-disable-next-line vue/no-v-html: свой Markdown, собранный при сборке -->
      <div class="wk-prose mt-9 border-t border-line pt-9" @click="onContentClick" v-html="page.html" />

      <nav class="mt-14 grid gap-3 sm:grid-cols-2" aria-label="Соседние страницы">
        <template v-for="(link, i) in [prev, next]" :key="i">
          <NuxtLink v-if="link" :to="link.path" class="rounded-panel border border-line bg-surface p-5 transition-colors hover:border-[#64616a]" :class="{ 'sm:col-start-2 sm:text-right': i }">
            <span class="text-sm text-muted">{{ i ? 'Дальше' : 'Назад' }}</span>
            <strong class="mt-1 block font-display text-[22px] leading-tight font-bold">{{ link.title }}</strong>
          </NuxtLink>
        </template>
      </nav>
    </article>

    <template #toc>
      <nav v-if="toc.length > 1" aria-label="На этой странице">
        <p class="mb-3 text-sm font-bold">На этой странице</p>
        <a v-for="t in toc" :key="t.id" :href="`#${t.id}`" class="block border-l-2 py-1.5 text-[13.5px] leading-snug transition-colors hover:text-text" :class="[t.level > 2 ? 'pl-6' : 'pl-3.5', activeId === t.id ? 'border-brand text-text' : 'border-white/15 text-soft/85']">{{ t.text }}</a>
      </nav>
    </template>
  </WikiLayout>
</template>
