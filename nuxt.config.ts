import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { wikiMarkdownPlugin } from './app/wiki/build/markdown'
import { FIRST_PAGE, wikiFlat, wikiNav } from './app/wiki/nav'

const publicDir = fileURLToPath(new URL('./public', import.meta.url))
// Сборка для стейджа: WIKI_NOINDEX=1 закрывает весь сайт от поисковиков.
const noindex = process.env.WIKI_NOINDEX === '1'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  // Markdown страниц превращается в HTML при сборке, парсер в браузер не попадает.
  vite: { plugins: [tailwindcss(), wikiMarkdownPlugin(publicDir)] },
  runtimeConfig: { public: { noindex } },
  // Все страницы статичные: поисковик и игрок сразу получают готовый HTML.
  nitro: {
    preset: 'bun',
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: ['/', '/sitemap.xml', '/robots.txt', ...wikiNav.map(s => `/${s.id}`), ...wikiFlat.map(p => p.path)]
    }
  },
  routeRules: {
    // 302, а не 301: браузеры не запомнят навсегда, если первая статья сменится
    '/': { redirect: { to: FIRST_PAGE, statusCode: 302 } },
    // Старые адреса вики внутри магазина
    '/wiki': { redirect: { to: FIRST_PAGE, statusCode: 301 } },
    '/wiki/**': { redirect: { to: '/**', statusCode: 301 } },
    '/shots/**': { headers: { 'cache-control': 'public, max-age=604800' } },
    '/og/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/**': {
      headers: {
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
        ...(noindex ? { 'x-robots-tag': 'noindex, nofollow, noarchive' } : {})
      }
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      meta: [
        { name: 'theme-color', content: '#0c0c10' },
        { name: 'color-scheme', content: 'dark' },
        // Коды подтверждения из Google Search Console и Яндекс Вебмастера
        ...(process.env.WIKI_GOOGLE_VERIFICATION ? [{ name: 'google-site-verification', content: process.env.WIKI_GOOGLE_VERIFICATION }] : []),
        ...(process.env.WIKI_YANDEX_VERIFICATION ? [{ name: 'yandex-verification', content: process.env.WIKI_YANDEX_VERIFICATION }] : [])
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon-192x192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ]
    }
  }
})
