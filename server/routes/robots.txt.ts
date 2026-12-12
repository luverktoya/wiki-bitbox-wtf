import { SITE_URL } from '../../app/utils/site'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  // На стейдже обход разрешён намеренно: иначе поисковик не увидит noindex.
  if (useRuntimeConfig(event).public.noindex) return 'User-agent: *\nAllow: /\n'
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
})
