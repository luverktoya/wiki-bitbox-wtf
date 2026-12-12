// Build-time Markdown for the wiki: app/wiki/content/**/*.md is compiled to
// { meta, html, toc, text } during `nuxt build`, so no Markdown parser ships
// to the browser.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { load } from 'js-yaml'

export interface WikiTocItem { id: string, text: string, level: number }

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'yu', я: 'ya'
}

function slugify(text: string): string {
  const s = text.toLowerCase().split('').map(ch => TRANSLIT[ch] ?? ch).join('')
    .replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return s || 'section'
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const HINT_ICONS: Record<string, string> = {
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  tip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>',
  danger: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>'
}

interface Ctx { toc: WikiTocItem[], ids: Set<string>, text: string[], images: string[], publicDir: string }

function uniqueId(ctx: Ctx, text: string): string {
  const base = slugify(text)
  let id = base
  for (let i = 2; ctx.ids.has(id); i++) id = `${base}-${i}`
  ctx.ids.add(id)
  return id
}

function inline(src: string, ctx: Ctx): string {
  const slots: string[] = []
  const keep = (html: string) => `\u0000${slots.push(html) - 1}\u0000`
  let s = src
  // code spans first: commands become copy buttons
  s = s.replace(/`([^`]+)`/g, (_, code: string) => {
    if (code.startsWith('/')) return keep(`<button type="button" class="wk-cmd" data-copy="${esc(code)}" title="Скопировать"><code>${esc(code)}</code></button>`)
    return keep(`<code>${esc(code)}</code>`)
  })
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt: string, src2: string) => keep(image(alt, src2, ctx, true)))
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const external = /^https?:\/\//.test(href)
    return keep(`<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inline(label, ctx)}</a>`)
  })
  s = esc(s)
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>')
  s = s.replace(/ {2}$/g, '<br>')
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => slots[Number(i)] ?? '')
}

function plain(src: string): string {
  return src.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '')
}

function image(alt: string, src: string, ctx: Ctx, inlineMode = false): string {
  const tag = inlineMode ? 'span' : 'figure'
  const cap = inlineMode ? 'span' : 'figcaption'
  if (src.startsWith('shot:')) {
    const id = src.slice(5)
    const file = ['webp', 'jpg', 'png'].map(ext => `/shots/${id}.${ext}`).find(p => existsSync(resolve(ctx.publicDir, '.' + p)))
    // No screenshot yet: render nothing instead of an empty frame.
    if (!file) return ''
    src = file
  }
  ctx.images.push(src)
  // Уменьшенную копию делает `bun run assets`
  const small = src.replace(/^\/shots\//, '/shots/800/')
  const srcset = small !== src && existsSync(resolve(ctx.publicDir, '.' + small)) ? ` srcset="${esc(small)} 800w, ${esc(src)} 1600w" sizes="(max-width: 840px) 100vw, 780px"` : ''
  return `<${tag} class="wk-shot"><span class="wk-shot__frame"><img src="${esc(src)}"${srcset} alt="${esc(alt)}" loading="lazy" decoding="async" width="1600" height="900"></span>${alt ? `<${cap} class="wk-shot__cap">${esc(alt)}</${cap}>` : ''}</${tag}>`
}

function table(lines: string[], ctx: Ctx): string {
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
  const head = cells(lines[0]!)
  const aligns = cells(lines[1]!).map(c => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : ''))
  const al = (i: number) => (aligns[i] ? ` style="text-align:${aligns[i]}"` : '')
  const rows = lines.slice(2).map(cells)
  ctx.text.push(head.join(' '), ...rows.map(r => plain(r.join(' '))))
  return `<div class="wk-table"><table><thead><tr>${head.map((h, i) => `<th${al(i)}>${inline(h, ctx)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${al(i)}>${inline(c, ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}

function list(lines: string[], ctx: Ctx): string {
  const ordered = /^\d+\.\s/.test(lines[0]!.trim())
  const items: string[][] = []
  for (const line of lines) {
    if (/^(\s*)([-*]|\d+\.)\s+/.test(line) && !/^\s{2,}/.test(line)) items.push([line.replace(/^\s*([-*]|\d+\.)\s+/, '')])
    else items[items.length - 1]?.push(line.trim())
  }
  const tag = ordered ? 'ol' : 'ul'
  return `<${tag}>${items.map(parts => {
    const nested = parts.findIndex(p => /^([-*]|\d+\.)\s+/.test(p))
    const head = nested < 0 ? parts : parts.slice(0, nested)
    ctx.text.push(plain(head.join(' ')))
    const sub = nested < 0 ? '' : list(parts.slice(nested), ctx)
    return `<li>${inline(head.join(' '), ctx)}${sub}</li>`
  }).join('')}</${tag}>`
}

function cards(lines: string[], ctx: Ctx): string {
  const items = lines.map(l => l.trim()).filter(l => /^[-*]\s+/.test(l)).map(l => {
    const m = l.replace(/^[-*]\s+/, '').match(/^\[([^\]]+)\]\(([^)]+)\)\s*(?:[—–-]\s*(.*))?$/)
    if (!m) return ''
    ctx.text.push(`${m[1]} ${m[3] ?? ''}`)
    return `<a class="wk-card" href="${esc(m[2]!)}"><strong>${inline(m[1]!, ctx)}</strong>${m[3] ? `<span>${inline(m[3], ctx)}</span>` : ''}<i aria-hidden="true">→</i></a>`
  })
  return `<div class="wk-cards">${items.join('')}</div>`
}

function steps(lines: string[], ctx: Ctx): string {
  const groups: { title: string, body: string[] }[] = []
  const lead: string[] = []
  for (const line of lines) {
    const m = line.match(/^###\s+(.+)$/)
    if (m) groups.push({ title: m[1]!.trim(), body: [] })
    else if (groups.length) groups[groups.length - 1]!.body.push(line)
    else lead.push(line)
  }
  return `${blocks(lead, ctx)}<ol class="wk-steps">${groups.map((g, i) => {
    const id = uniqueId(ctx, g.title)
    ctx.toc.push({ id, text: plain(g.title), level: 3 })
    ctx.text.push(plain(g.title))
    return `<li class="wk-step"><span class="wk-step__n" aria-hidden="true">${i + 1}</span><div class="wk-step__body"><h3 id="${id}">${inline(g.title, ctx)}</h3>${blocks(g.body, ctx)}</div></li>`
  }).join('')}</ol>`
}

function blocks(lines: string[], ctx: Ctx): string {
  const out: string[] = []
  let para: string[] = []
  const flush = () => {
    if (!para.length) return
    ctx.text.push(plain(para.join(' ')))
    out.push(`<p>${inline(para.join('\n').replace(/\n/g, ' ').trim(), ctx)}</p>`)
    para = []
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!
    const t = line.trim()
    if (!t) { flush(); continue }
    const container = t.match(/^:::\s*(\w+)\s*(.*)$/)
    if (container) {
      flush()
      let depth = 1
      const inner: string[] = []
      for (i++; i < lines.length; i++) {
        const s = lines[i]!.trim()
        if (/^:::\s*\w+/.test(s)) depth++
        else if (s === ':::' && --depth === 0) break
        inner.push(lines[i]!)
      }
      const [, type, title] = container
      if (type === 'steps') out.push(steps(inner, ctx))
      else if (type === 'cards') out.push(cards(inner, ctx))
      else if (type === 'soon') out.push(`<div class="wk-soon"><span class="wk-soon__badge">Скоро</span>${blocks(inner, ctx)}</div>`)
      else {
        const kind = HINT_ICONS[type!] ? type! : 'info'
        if (title) ctx.text.push(title)
        out.push(`<div class="wk-hint wk-hint--${kind}"><span class="wk-hint__icon">${HINT_ICONS[kind]}</span><div class="wk-hint__body">${title ? `<p class="wk-hint__title">${inline(title, ctx)}</p>` : ''}${blocks(inner, ctx)}</div></div>`)
      }
      continue
    }
    if (t.startsWith('```')) {
      flush()
      const code: string[] = []
      for (i++; i < lines.length && !lines[i]!.trim().startsWith('```'); i++) code.push(lines[i]!)
      out.push(`<pre class="wk-pre"><code>${esc(code.join('\n'))}</code></pre>`)
      continue
    }
    const heading = t.match(/^(#{2,4})\s+(.+)$/)
    if (heading) {
      flush()
      const level = heading[1]!.length
      const id = uniqueId(ctx, heading[2]!)
      if (level <= 3) ctx.toc.push({ id, text: plain(heading[2]!), level })
      ctx.text.push(plain(heading[2]!))
      out.push(`<h${level} id="${id}"><a class="wk-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inline(heading[2]!, ctx)}</h${level}>`)
      continue
    }
    if (/^(-{3,}|\*{3,})$/.test(t)) { flush(); out.push('<hr>'); continue }
    if (t.startsWith('|') && lines[i + 1]?.trim().match(/^\|?\s*:?-{2,}/)) {
      flush()
      const rows: string[] = []
      for (; i < lines.length && lines[i]!.trim().startsWith('|'); i++) rows.push(lines[i]!)
      i--
      out.push(table(rows, ctx))
      continue
    }
    if (/^([-*]|\d+\.)\s+/.test(t)) {
      flush()
      const items: string[] = []
      for (; i < lines.length; i++) {
        const l = lines[i]!
        if (!l.trim()) { if (/^\s*([-*]|\d+\.)\s+/.test(lines[i + 1] ?? '')) continue; break }
        if (!/^\s*([-*]|\d+\.)\s+/.test(l) && !/^\s{2,}/.test(l)) break
        items.push(l)
      }
      i--
      out.push(list(items, ctx))
      continue
    }
    if (t.startsWith('>')) {
      flush()
      const quote: string[] = []
      for (; i < lines.length && lines[i]!.trim().startsWith('>'); i++) quote.push(lines[i]!.trim().replace(/^>\s?/, ''))
      i--
      out.push(`<div class="wk-hint wk-hint--info"><span class="wk-hint__icon">${HINT_ICONS.info}</span><div class="wk-hint__body">${blocks(quote, ctx)}</div></div>`)
      continue
    }
    const img = t.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/)
    if (img) { flush(); out.push(image(img[1]!, img[2]!, ctx)); continue }
    para.push(t)
  }
  flush()
  return out.join('\n')
}

/** Заголовки третьего уровня считаются вопросами, текст под ними ответами. */
function collectFaq(body: string) {
  return body.split(/^###\s+/m).slice(1).map((chunk) => {
    const [question = '', ...rest] = chunk.split('\n')
    const answer = plain(rest.join('\n').split(/^##\s/m)[0]!).replace(/\s+/g, ' ').trim()
    return { question: plain(question).trim(), answer }
  }).filter(item => item.question && item.answer)
}

export function compileWikiMarkdown(source: string, publicDir: string) {
  let body = source.replace(/\r\n/g, '\n').replace(/^﻿/, '')
  let meta: Record<string, unknown> = {}
  const fm = body.match(/^---\n([\s\S]*?)\n---\n?/)
  if (fm) {
    try {
      meta = (load(fm[1]!) as Record<string, unknown>) ?? {}
    } catch {
      // Hand-written front matter often has a ':' inside the description — read it as plain "key: value" lines.
      meta = Object.fromEntries(fm[1]!.split('\n').map(l => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map(m => [m![1], m![2]!.replace(/^["']|["']$/g, '')]))
    }
    body = body.slice(fm[0].length)
  }
  body = body.replace(/<!--[\s\S]*?-->/g, '') // TODO notes never reach players
  const ctx: Ctx = { toc: [], ids: new Set(), text: [], images: [], publicDir }
  const html = blocks(body.split('\n'), ctx)
  if (meta.updated instanceof Date) meta.updated = meta.updated.toISOString().slice(0, 10)
  return {
    meta: { ...meta, noindex: String(meta.noindex) === 'true' || undefined },
    html,
    toc: ctx.toc,
    text: ctx.text.join(' ').replace(/\s+/g, ' ').trim(),
    images: ctx.images,
    ...(String(meta.faq) === 'true' ? { faq: collectFaq(body) } : {})
  }
}

/** Vite plugin: `import page from './content/x/y.md'` → compiled page object. */
export function wikiMarkdownPlugin(publicDir: string) {
  return {
    name: 'bitbox-wiki-markdown',
    enforce: 'pre' as const,
    transform(_code: string, id: string) {
      const file = id.split('?')[0]!
      if (!file.endsWith('.md') || !file.replace(/\\/g, '/').includes('/app/wiki/content/')) return null
      const compiled = compileWikiMarkdown(readFileSync(file, 'utf8'), publicDir)
      return { code: `export default ${JSON.stringify(compiled)}`, map: null }
    }
  }
}
