import { SITE_NAME, SITE_URL, SOCIALS } from '~/utils/site'

interface PageSeo {
  /** Полный <title>. */
  title: string
  description: string
  /** Путь без домена и без слеша в конце, главная: '/'. */
  path: string
  /** Картинка превью из public/og без расширения. */
  og: string
  type?: 'website' | 'article'
  updated?: string
  noindex?: boolean
  /** Хлебные крошки без главной. */
  crumbs?: { name: string, path: string }[]
  /** Дополнительные узлы schema.org. */
  graph?: Record<string, unknown>[]
}

const organization = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'BitBox',
  alternateName: 'БитБокс',
  url: 'https://bitbox.wtf/',
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon-512x512.png`, width: 512, height: 512 },
  sameAs: SOCIALS.map(s => s.url)
}

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: ['BitBox Wiki', 'Вики БитБокс'],
  url: `${SITE_URL}/`,
  inLanguage: 'ru',
  publisher: { '@id': organization['@id'] }
}

export const absoluteUrl = (path: string) => SITE_URL + (path === '/' ? '/' : path)

export function usePageSeo(seo: PageSeo) {
  const url = absoluteUrl(seo.path)
  const image = `${SITE_URL}/og/${seo.og}.jpg`
  const staging = useRuntimeConfig().public.noindex
  const robots = staging
    ? 'noindex, nofollow, noarchive'
    : seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'

  useSeoMeta({
    title: seo.title,
    description: seo.description,
    robots,
    ogType: seo.type ?? 'website',
    ogSiteName: SITE_NAME,
    ogLocale: 'ru_RU',
    ogTitle: seo.title,
    ogDescription: seo.description,
    ogUrl: url,
    ogImage: image,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: seo.title,
    articleModifiedTime: seo.type === 'article' ? seo.updated : undefined,
    twitterCard: 'summary_large_image',
    twitterTitle: seo.title,
    twitterDescription: seo.description,
    twitterImage: image
  })

  const breadcrumbs = seo.crumbs?.length
    ? [{
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumbs`,
        itemListElement: [{ name: 'Вики', path: '/' }, ...seo.crumbs].map((c, i) => ({
          '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path)
        }))
      }]
    : []

  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: [{
      key: 'schema',
      type: 'application/ld+json',
      // «<» экранируем: текст страниц не должен закрыть тег script
      innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization, website, ...breadcrumbs, ...(seo.graph ?? [])] }).replace(/</g, '\\u003c')
    }]
  })
}
