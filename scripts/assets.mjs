// Готовит картинки: уменьшенные скриншоты (public/shots/800) и превью для соцсетей (public/og).
// Запускать после добавления страниц или скриншотов: bun run assets
import { mkdir, readFile, readdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import sharp from 'sharp'
import { compileWikiMarkdown } from '../app/wiki/build/markdown.ts'
import { wikiFlat, wikiNav } from '../app/wiki/nav.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const pub = `${root}public`
const require = createRequire(import.meta.url)

await mkdir(`${pub}/shots/800`, { recursive: true })
for (const file of await readdir(`${pub}/shots`)) {
  if (file.endsWith('.webp')) await sharp(`${pub}/shots/${file}`).resize(800).webp({ quality: 78 }).toFile(`${pub}/shots/800/${file}`)
}

const font = async (name, pkg, weight) => Promise.all(['cyrillic', 'latin'].map(async subset => ({
  name: `${name}-${subset}`, weight, style: 'normal',
  data: await readFile(require.resolve(`@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-normal.woff`))
})))
const fonts = [...await font('Oswald', 'oswald', 700), ...await font('Inter', 'inter', 600)]
const OSWALD = 'Oswald-cyrillic, Oswald-latin'
const INTER = 'Inter-cyrillic, Inter-latin'
const logo = `data:image/png;base64,${(await readFile(`${pub}/assets/logo.png`)).toString('base64')}`

const el = (type, style, children, props = {}) => ({ type, props: { style: { display: 'flex', ...style }, children, ...props } })

async function og(out, { title, eyebrow, shot }) {
  const photo = (await sharp(`${pub}${shot}`).resize(1200, 675).jpeg({ quality: 90 }).toBuffer()).toString('base64')
  const background = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
    <defs><clipPath id="c"><path d="M760 0H1200V630H600Z"/></clipPath>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0c0c10" stop-opacity="0"/><stop offset="1" stop-color="#0c0c10" stop-opacity=".55"/></linearGradient></defs>
    <rect width="1200" height="630" fill="#0c0c10"/>
    <path d="M736 0H790L640 630H576Z" fill="#ad1d29"/>
    <g clip-path="url(#c)"><image xlink:href="data:image/jpeg;base64,${photo}" x="300" y="-22" width="1200" height="675"/><rect x="560" width="640" height="630" fill="url(#g)"/></g>
  </svg>`
  const size = title.length > 22 ? 62 : title.length > 14 ? 74 : 92
  const text = await satori(el('div', { width: 1200, height: 630, padding: '56px 60px', flexDirection: 'column', justifyContent: 'space-between', color: '#f4f3f1' }, [
    el('div', { alignItems: 'center', gap: 16, fontFamily: INTER, fontSize: 30 }, [
      el('img', { width: 56, height: 60 }, undefined, { src: logo, width: 56, height: 60 }),
      el('span', {}, 'BitBox'), el('span', { color: '#8a898f' }, 'Вики')
    ]),
    el('div', { flexDirection: 'column', width: 540 }, [
      el('div', { fontFamily: INTER, fontSize: 24, color: '#ff343a', marginBottom: 14 }, eyebrow),
      el('div', { fontFamily: OSWALD, fontSize: size, lineHeight: 1.12, letterSpacing: -1 }, title)
    ]),
    el('div', { fontFamily: INTER, fontSize: 24, color: '#a3a2a8' }, 'wiki.bitbox.wtf')
  ]), { width: 1200, height: 630, fonts })
  await mkdir(out.replace(/\/[^/]+$/, ''), { recursive: true })
  await sharp(new Resvg(background).render().asPng())
    .composite([{ input: new Resvg(text).render().asPng() }])
    .jpeg({ quality: 84, mozjpeg: true }).toFile(out)
}

await rm(`${pub}/og`, { recursive: true, force: true })
await og(`${pub}/og/home.jpg`, { title: 'Гайд по BoxPvP', eyebrow: 'Minecraft-сервер BitBox', shot: '/shots/start-about-spawn.webp' })
for (const s of wikiNav) await og(`${pub}/og/${s.id}.jpg`, { title: s.title, eyebrow: 'Раздел вики', shot: `/shots/${s.cover}.webp` })
for (const p of wikiFlat) {
  const { meta, images } = compileWikiMarkdown(await readFile(`${root}app/wiki/content/${p.key}.md`, 'utf8'), pub)
  const shot = images.find(i => existsSync(pub + i)) ?? `/shots/${p.section.cover}.webp`
  await og(`${pub}/og/${p.key}.jpg`, { title: meta.title ?? p.title, eyebrow: p.section.title, shot })
}
console.log(`готово: ${wikiFlat.length + wikiNav.length + 1} превью`)
