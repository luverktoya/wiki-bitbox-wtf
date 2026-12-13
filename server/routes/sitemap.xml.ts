import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { SITE_URL } from '../../app/utils/site'
import { compileWikiMarkdown } from '../../app/wiki/build/markdown'
import { wikiFlat, wikiNav } from '../../app/wiki/nav'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Карта собирается один раз при сборке (см. nitro.prerender), поэтому читает исходники с диска.
export default defineEventHandler(async (event) => {
  const root = process.cwd()
  const pages = (await Promise.all(wikiFlat.map(async (page) => {
    const source = await readFile(resolve(root, `app/wiki/content/${page.key}.md`), 'utf8')
    const { meta, images } = compileWikiMarkdown(source, resolve(root, 'public'))
    const { updated, noindex } = meta as { updated?: string, noindex?: boolean }
    return { path: page.path, section: page.section.id, updated, noindex, images }
  }))).filter(p => !p.noindex)

  const latest = (rows: { updated?: string }[]) => rows.map(r => r.updated ?? '').sort().at(-1) || undefined
  const rows: { path: string, updated?: string, images: string[] }[] = [
    { path: '/', updated: latest(pages), images: [] },
    ...wikiNav.map(s => ({ path: `/${s.id}`, updated: latest(pages.filter(p => p.section === s.id)), images: [] })),
    ...pages
  ]

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.map(r => `<url><loc>${esc(SITE_URL + r.path)}</loc>${r.updated ? `<lastmod>${r.updated}</lastmod>` : ''}${r.images.map(i => `<image:image><image:loc>${esc(SITE_URL + i)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`
})
