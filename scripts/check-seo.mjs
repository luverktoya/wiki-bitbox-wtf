// Проверяет собранный сайт: заголовки, описания, canonical, разметку, карту сайта и битые ссылки.
// Запускать после bun run build: bun run check
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SITE_URL } from '../app/utils/site.ts'

const out = fileURLToPath(new URL('../.output/public', import.meta.url))
const pages = readdirSync(out, { recursive: true }).map(String).filter(f => f.endsWith('index.html')).map(f => '/' + f.replace(/\/?index\.html$/, ''))
const errors = []
const isRedirect = p => /http-equiv="refresh"/i.test(readFileSync(`${out}${p === '/' ? '' : p}/index.html`, 'utf8'))
const seen = { title: new Map(), description: new Map() }
const html = new Map(pages.filter(p => !isRedirect(p)).map(p => [p, readFileSync(`${out}${p === '/' ? '' : p}/index.html`, 'utf8')]))
const sitemap = new Set([...readFileSync(`${out}/sitemap.xml`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE_URL, '')))
const attr = (tag, name) => tag?.match(new RegExp(`${name}="([^"]*)"`))?.[1]

for (const [path, doc] of html) {
  const fail = message => errors.push(`${path}: ${message}`)
  const meta = key => attr(doc.match(new RegExp(`<meta [^>]*(?:name|property)="${key}"[^>]*>`))?.[0], 'content')
  const title = doc.match(/<title>([^<]*)<\/title>/)?.[1]
  const description = meta('description')
  for (const [key, value] of Object.entries({ title, description })) {
    if (!value) fail(`нет ${key}`)
    else if (seen[key].has(value)) fail(`${key} повторяет ${seen[key].get(value)}`)
    else seen[key].set(value, path)
  }
  if (title?.length > 70) fail(`длинный title (${title.length})`)
  if (attr(doc.match(/<link [^>]*rel="canonical"[^>]*>/)?.[0], 'href') !== SITE_URL + path) fail('неверный canonical')
  if ((doc.match(/<h1[\s>]/g) ?? []).length !== 1) fail('h1 должен быть один')
  const og = meta('og:image')?.replace(SITE_URL, '')
  if (!og || !existsSync(out + og)) fail(`нет картинки превью ${og}`)
  try { JSON.parse(doc.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1]) } catch { fail('разметка schema.org не читается') }
  if (meta('robots')?.startsWith('noindex') === sitemap.has(path)) fail('карта сайта расходится с robots')
  if (/ЧТО СНЯТЬ|TODO/.test(doc)) fail('рабочие заметки попали на страницу')
  for (const [, href] of doc.matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
    const [target, hash] = href.split('#')
    const page = html.get(target || '/')
    if (!page) fail(`битая ссылка ${href}`)
    else if (hash && !page.includes(`id="${hash}"`)) fail(`нет якоря ${href}`)
  }
  for (const [, src] of doc.matchAll(/<img [^>]*src="(\/[^"]*)"/g)) if (!existsSync(out + src)) fail(`нет картинки ${src}`)
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`всё чисто: ${html.size} страниц, ${sitemap.size} адресов в карте сайта`)
