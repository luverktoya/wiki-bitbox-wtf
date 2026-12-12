// Lazy loaders for compiled wiki pages (one small chunk per page).
import type { WikiTocItem } from './build/markdown'

export interface WikiPageData {
  meta: { title?: string, description?: string, icon?: string, updated?: string, noindex?: boolean }
  html: string
  toc: WikiTocItem[]
  text: string
  /** Пути картинок страницы: og:image, карта сайта. */
  images: string[]
  /** Вопросы и ответы для разметки FAQPage (только у страниц с `faq: true`). */
  faq?: { question: string, answer: string }[]
}

const modules = import.meta.glob<{ default: WikiPageData }>('./content/**/*.md')

export const wikiLoaders: Record<string, () => Promise<WikiPageData>> = Object.fromEntries(
  Object.entries(modules).map(([file, load]) => [
    file.replace(/^\.\/content\//, '').replace(/\.md$/, ''),
    () => load().then(m => m.default)
  ])
)

export async function loadWikiPage(key: string): Promise<WikiPageData | null> {
  const load = wikiLoaders[key]
  return load ? load() : null
}
