/**
 * Layout guard: no overlapping or hidden text on any public page, at phone, tablet and desktop widths,
 * and a phone menu whose every link can be reached. Run it after any change to pages, copy or CSS:
 *
 *   npm run test:layout
 *
 * Each page is scrolled from top to bottom. At every step, the text on screen is checked for:
 *   - overlap: two separate pieces of text drawn on top of each other,
 *   - cover:   text hidden under another element (an image, a badge, a panel, the header bar),
 *   - cut off: text running past the left or right edge of the screen,
 * and the page as a whole must not scroll sideways.
 *
 * Decorative text (aria-hidden) and text that is visually hidden for screen readers are skipped.
 * The fixed header is allowed to cover content that has scrolled beneath it; at the top of the page
 * nothing may sit under it.
 */
import { expect, type Page, test } from '@playwright/test'

import { fallbackNews } from '../../src/lib/fallbackNews'
import { NOINDEX_ROUTES, SITE_PAGES } from '../../src/lib/sitePages'

// LAYOUT_BASE_URL=https://hsmaries.space checks the live site instead of the dev server.
const BASE = process.env.LAYOUT_BASE_URL ?? 'http://localhost:3000'

const VIEWPORTS = [
  { height: 740, name: 'phone', width: 360 },
  { height: 1024, name: 'tablet', width: 768 },
  { height: 900, name: 'desktop', width: 1440 },
] as const

const PAGES = [
  ...SITE_PAGES.map((page) => page.path),
  ...NOINDEX_ROUTES,
  `/news/${fallbackNews[0].slug}`,
  '/team/harsha-vardhan-raju-gottimukkala',
]

type Problem = { kind: 'cover' | 'cut off' | 'overlap' | 'sideways scroll'; detail: string }

/** Fresh visit without the intro animation or the consent panel, with motion reduced so nothing is mid-animation. */
async function openPage(page: Page, path: string) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('hsm-aries-intro', '1')
      localStorage.setItem(
        'hsm-aries-consent',
        JSON.stringify({ analytics: false, decidedAt: new Date().toISOString(), media: false, version: 1 }),
      )
    } catch {}
  })
  const response = await page.goto(BASE + path, { timeout: 180_000, waitUntil: 'load' })
  expect(response?.status(), `${path} responds`).toBeLessThan(400)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
}

/** Runs in the browser: checks the text currently on screen. `atTop` is true for the first screen. */
function checkScreen(atTop: boolean): Problem[] {
  const problems: Problem[] = []
  const vw = window.innerWidth
  const vh = window.innerHeight
  const header = document.querySelector<HTMLElement>('.site-header')
  const headerBottom = header ? header.getBoundingClientRect().bottom : 0
  const label = (el: Element) => {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50)
    const cls = typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/)[0]}` : ''
    return `<${el.tagName.toLowerCase()}${cls}> "${text}"`
  }

  const BLOCK = new Set(['block', 'flex', 'grid', 'list-item', 'table', 'table-cell', 'flow-root', 'inline-block', 'inline-flex', 'inline-grid'])
  const blockOf = (el: Element) => {
    let node: Element | null = el
    while (node && !BLOCK.has(getComputedStyle(node).display)) node = node.parentElement
    return node ?? document.body
  }

  // Skipped: decorative copies, screen-reader-only text, anything not actually painted.
  const skip = (el: Element) => {
    if (el.closest('[aria-hidden="true"], script, style, noscript, template, nextjs-portal, .sr-only, .visually-hidden')) return true
    const visible = (el as HTMLElement).checkVisibility?.({
      checkOpacity: true,
      checkVisibilityCSS: true,
      contentVisibilityAuto: true,
      opacityProperty: true,
      visibilityProperty: true,
    } as CheckVisibilityOptions)
    if (visible === false) return true
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.clip && style.clip !== 'auto') return true
      if (node.getBoundingClientRect().width <= 1 || node.getBoundingClientRect().height <= 1) return true
    }
    return false
  }

  // Fixed and sticky elements (header, chapter bars, section navs) float over content that scrolls under
  // them. Once the page has scrolled, their contact with that content is by design.
  const floatingLayer = (el: Element): Element | null => {
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const position = getComputedStyle(node).position
      if (position === 'fixed' || position === 'sticky') return node
    }
    return null
  }

  // Only the part of a line that is actually painted counts: clamped excerpts and scrolling rails clip
  // their text, but the browser still reports where the hidden lines would be.
  type Box = { bottom: number; left: number; right: number; top: number }
  const visibleArea = (el: Element): Box => {
    const area: Box = { bottom: vh, left: 0, right: vw, top: 0 }
    for (let node: Element | null = el; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
      const rect = node.getBoundingClientRect()
      if (style.overflowX !== 'visible') { area.left = Math.max(area.left, rect.left); area.right = Math.min(area.right, rect.right) }
      if (style.overflowY !== 'visible') { area.top = Math.max(area.top, rect.top); area.bottom = Math.min(area.bottom, rect.bottom) }
    }
    return area
  }
  const clipTo = (rect: DOMRect, area: Box) => {
    const left = Math.max(rect.left, area.left)
    const right = Math.min(rect.right, area.right)
    const top = Math.max(rect.top, area.top)
    const bottom = Math.min(rect.bottom, area.bottom)
    return right - left > 2 && bottom - top > 2 ? new DOMRect(left, top, right - left, bottom - top) : null
  }

  type Piece = { block: Element; el: Element; layer: Element | null; painted: DOMRect[]; rects: DOMRect[] }
  const pieces: Piece[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const el = node.parentElement
    if (!el || skip(el)) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const rects = [...range.getClientRects()].filter(
      (rect) => rect.width > 2 && rect.height > 2 && rect.bottom > 0 && rect.top < vh,
    )
    const area = visibleArea(el)
    const painted = rects.flatMap((rect) => clipTo(rect, area) ?? [])
    if (rects.length) pieces.push({ block: blockOf(el), el, layer: floatingLayer(el), painted, rects })
  }

  const clippedByAncestor = (el: Element) => {
    for (let node = el.parentElement; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.overflowX !== 'visible' || style.overflowY !== 'visible') return true
    }
    return false
  }

  for (const piece of pieces) {
    // Cut off at the screen edge (html clips sideways overflow on phones, so the page will not scroll to it).
    const outside = piece.rects.find((rect) => rect.right > vw + 1 || rect.left < -1)
    if (outside && !clippedByAncestor(piece.el) && getComputedStyle(piece.el).position !== 'fixed') {
      problems.push({ detail: `${label(piece.el)} spans ${Math.round(outside.left)}–${Math.round(outside.right)}px of ${vw}px`, kind: 'cut off' })
    }

    // Covered: whatever is painted at the middle of each line must be this text's element (or inside/around it).
    for (const rect of piece.painted.slice(0, 3)) {
      const x = rect.left + rect.width / 2
      const y = rect.top + rect.height / 2
      if (x < 0 || x > vw || y < 0 || y > vh) continue
      // Below the top of the page the fixed header may cover what has scrolled under it.
      if (!atTop && y < headerBottom) continue
      if (header?.contains(piece.el)) continue
      const hit = document.elementFromPoint(x, y)
      if (!hit || hit === piece.el || piece.el.contains(hit) || hit.contains(piece.el)) continue
      if (getComputedStyle(piece.el).pointerEvents === 'none') continue
      // Large display type with a tight line-height reports hits in the empty font ascent above its box.
      // That is not a cover; real contact between two texts is judged by the overlap check below.
      const box = hit.getBoundingClientRect()
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) continue
      // A transparent header box is not a cover; its logo and buttons are.
      if (header && header.contains(hit) && (hit === header || getComputedStyle(hit).pointerEvents === 'none')) continue
      // Content scrolled beneath a sticky bar is covered by design.
      const hitLayer = floatingLayer(hit)
      if (!atTop && hitLayer && hitLayer !== piece.layer) continue
      problems.push({ detail: `${label(piece.el)} is under ${label(hit)}`, kind: 'cover' })
      break
    }
  }

  // Overlap: two pieces of text from different blocks whose letters share space.
  const shrink = (rect: DOMRect) => {
    const dy = rect.height * 0.2
    return { bottom: rect.bottom - dy, left: rect.left + 1, right: rect.right - 1, top: rect.top + dy }
  }
  for (let i = 0; i < pieces.length; i++) {
    for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i]
      const b = pieces[j]
      // Lines of one block (tight headings, <br> breaks, inline <em>) may touch by design.
      if (a.block === b.block) continue
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue
      if (!atTop && a.layer !== b.layer) continue
      const hit = a.painted.some((ra) =>
        b.painted.some((rb) => {
          const p = shrink(ra)
          const q = shrink(rb)
          return Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2
        }),
      )
      if (hit) problems.push({ detail: `${label(a.el)} overlaps ${label(b.el)}`, kind: 'overlap' })
    }
  }

  return problems
}

/** Scrolls the page one screen at a time and collects every distinct problem. */
async function scanPage(page: Page): Promise<Problem[]> {
  const found = new Map<string, Problem>()
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (sideways > 1) found.set('sideways', { detail: `page is ${sideways}px wider than the screen`, kind: 'sideways scroll' })

  for (let step = 0; step < 60; step++) {
    const problems = await page.evaluate(checkScreen, step === 0)
    for (const problem of problems) found.set(`${problem.kind}:${problem.detail}`, problem)
    const moved = await page.evaluate(() => {
      const before = window.scrollY
      const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      window.scrollBy(0, Math.max(200, window.innerHeight - header - 60))
      return window.scrollY !== before
    })
    if (!moved) break
    await page.waitForTimeout(350)
  }
  return [...found.values()]
}

const report = (problems: Problem[]) => problems.map((problem) => `  [${problem.kind}] ${problem.detail}`).join('\n')

test.describe('Layout: no overlapping, covered or cut-off text', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  for (const viewport of VIEWPORTS) {
    for (const path of PAGES) {
      test(`${path} at ${viewport.name} (${viewport.width}px)`, async ({ page }) => {
        test.setTimeout(240_000)
        await page.setViewportSize({ height: viewport.height, width: viewport.width })
        await openPage(page, path)
        const problems = await scanPage(page)
        expect(problems, `Layout problems on ${path} at ${viewport.width}px:\n${report(problems)}`).toEqual([])
      })
    }
  }
})

test.describe('Layout: the checker itself', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('flags planted overlapping and cut-off text', async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ height: 900, width: 1440 })
    await openPage(page, '/about')
    await page.evaluate(() => {
      const heading = document.querySelector('main h1')!.getBoundingClientRect()
      const plant = (text: string, style: string) => {
        const element = document.createElement('p')
        element.textContent = text
        element.setAttribute('style', `position:absolute;z-index:50;margin:0;white-space:nowrap;font-size:40px;color:#fff;${style}`)
        document.body.append(element)
      }
      plant('PLANTED OVER THE HEADING', `left:${heading.left + 10}px;top:${heading.top + window.scrollY + 10}px;background:#000`)
      plant('PLANTED PAST THE RIGHT EDGE OF THE SCREEN', `left:${window.innerWidth - 120}px;top:${window.scrollY + 400}px`)
    })
    const kinds = new Set((await page.evaluate(checkScreen, true)).map((problem) => problem.kind))
    expect(kinds.has('overlap') || kinds.has('cover'), 'planted overlap is reported').toBe(true)
    expect(kinds.has('cut off'), 'planted cut-off text is reported').toBe(true)
  })
})

test.describe('Layout: phone menu', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  for (const size of [
    { height: 640, width: 360 },
    { height: 740, width: 360 },
    { height: 844, width: 390 },
  ]) {
    test(`every menu link can be reached and is not covered (${size.width}×${size.height})`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize(size)
      await openPage(page, '/')
      await page.locator('.menu-toggle').click()
      await page.waitForTimeout(400)

      const problems = await page.evaluate(async () => {
        const out: string[] = []
        const nav = document.querySelector<HTMLElement>('#site-navigation')!
        const header = document.querySelector<HTMLElement>('.site-header')!
        // The logo and the close button sit above the drawer; nothing in the drawer may be under them.
        const chrome = [...header.querySelectorAll<HTMLElement>('.brand-logo, .menu-toggle')].map((el) => el.getBoundingClientRect())
        const links = [...nav.querySelectorAll<HTMLAnchorElement>('a')]
        nav.scrollTop = 0
        if (links[0].getBoundingClientRect().top < Math.max(...chrome.map((rect) => rect.bottom))) {
          out.push(`first link "${links[0].textContent?.trim()}" starts behind the header`)
        }
        for (const link of links) {
          link.scrollIntoView({ block: 'nearest' })
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const rect = link.getBoundingClientRect()
          const name = (link.textContent ?? '').replace(/\s+/g, ' ').trim()
          if (rect.top < 0 || rect.bottom > window.innerHeight + 1) out.push(`"${name}" cannot be scrolled fully into view`)
          for (const box of chrome) {
            const overlapX = Math.min(rect.right, box.right) - Math.max(rect.left, box.left)
            const overlapY = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top)
            if (overlapX > 1 && overlapY > 1) out.push(`"${name}" is behind the logo or close button`)
          }
          const hit = document.elementFromPoint(rect.left + Math.min(40, rect.width / 2), rect.top + rect.height / 2)
          if (!hit) out.push(`"${name}" is off screen`)
          else if (!(hit === link || link.contains(hit))) out.push(`"${name}" is covered by <${hit.tagName.toLowerCase()}> ${hit.className}`)
        }
        return out
      })
      expect(problems, problems.join('\n')).toEqual([])
    })
  }
})
