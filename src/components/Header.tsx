'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { BrandLogo } from './BrandLogo'

type NavItem = {
  /** exact: current only on this path itself, not on its sub-pages (for an overview child that shares the group's href). */
  children?: Array<{ detail: string; exact?: boolean; href: string; label: string }>
  href: string
  label: string
}

const navigation: NavItem[] = [
  { href: '/about', label: 'About us' },
  {
    children: [
      { detail: 'Project 01 · ERC 2026 finalist', href: '/leap-one', label: 'LEAP-One' },
      { detail: 'In development', href: '/leap-2', label: 'Leap-2' },
    ],
    href: '/leap-one',
    label: 'LEAP Rovers',
  },
  {
    children: [
      { detail: 'Advisors, mentors and alumni', exact: true, href: '/team', label: 'Crew overview' },
      { detail: 'Project 01 · ERC 2026 finals crew', href: '/team/leap-one', label: 'LEAP-One crew' },
      { detail: 'Crew forming', href: '/team/leap-2', label: 'Leap-2 crew' },
    ],
    href: '/team',
    label: 'Team',
  },
  { href: '/news', label: 'News' },
  { href: '/events', label: 'Events' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
]

const SCROLLED_AT = 72

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  // Disclosure state per nav group, keyed by the group's href; at most one group is open at a time.
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  // Keyboard disclosure: focus reveals the menu via :focus-within; Escape dismisses it until focus leaves.
  const [focusGroup, setFocusGroup] = useState<string | null>(null)
  const [dismissedGroup, setDismissedGroup] = useState<string | null>(null)
  const groupOpen = openGroup !== null
  const [scrolled, setScrolled] = useState(false)
  const [readout, setReadout] = useState('')
  const groupRefs = useRef(new Map<string, HTMLDivElement>())
  const navRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
    setOpenGroup(null)
    setDismissedGroup(null)
  }, [pathname])

  // Open drawer: lock the viewport (html class, since body overflow no longer propagates once the
  // base sheet clips html on phones) and make the page behind it inert so Tab cannot leave the menu.
  useEffect(() => {
    document.body.classList.toggle('nav-open', open)
    document.documentElement.classList.toggle('nav-open', open)
    const behind = document.querySelectorAll<HTMLElement>('main#main, .site-shell > footer')
    behind.forEach((element) => element.toggleAttribute('inert', open))
    return () => {
      document.body.classList.remove('nav-open')
      document.documentElement.classList.remove('nav-open')
      behind.forEach((element) => element.removeAttribute('inert'))
    }
  }, [open])

  // Fixed "mission bar": scrolled state + 2px scroll-progress line, one passive listener.
  useEffect(() => {
    let frame = 0

    const measure = () => {
      frame = 0
      const y = window.scrollY
      // No local mirror: React bails out on unchanged values, and the state survives navigations.
      setScrolled(y > SCROLLED_AT)
      const range = document.documentElement.scrollHeight - window.innerHeight
      const progress = range > 0 ? Math.min(1, Math.max(0, y / range)) : 0
      progressRef.current?.style.setProperty('--scroll-progress', progress.toFixed(4))
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  // Section readout: mirrors the current numbered eyebrow ("PROOF IN THE FIELD / 04") in the scrolled bar.
  useEffect(() => {
    setReadout('')
    if (typeof IntersectionObserver === 'undefined') return

    const labels = Array.from(
      document.querySelectorAll<HTMLElement>('main [data-section-label], main .section-label'),
    )
    if (labels.length === 0) return

    const labelText = (element: HTMLElement) =>
      (element.dataset.sectionLabel ?? element.textContent ?? '').replace(/\s+/g, ' ').trim()

    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.42
      let current = ''
      for (const label of labels) {
        if (label.getBoundingClientRect().top <= line) current = labelText(label)
      }
      // No section applies over the closing footer.
      const footer = document.querySelector('.site-footer')
      if (footer && footer.getBoundingClientRect().top <= line) current = ''
      setReadout(current)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    // The observer alone misses jumps that skip its band (PageDown, scrollbar drags, anchors,
    // scroll restoration), so a rAF-throttled scroll listener keeps the readout honest.
    const observer = new IntersectionObserver(schedule, { rootMargin: '0px 0px -58% 0px', threshold: 0 })
    labels.forEach((label) => observer.observe(label))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    update()
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  // Escape closes the mobile drawer and the disclosure; pointerdown outside closes the disclosure.
  useEffect(() => {
    if (!open && !groupOpen) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (open) {
        setOpen(false)
        toggleRef.current?.focus()
      }
      setOpenGroup(null)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (openGroup && !groupRefs.current.get(openGroup)?.contains(event.target as Node)) setOpenGroup(null)
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [groupOpen, open, openGroup])

  // Opening the drawer moves focus to the first nav link so the keyboard follows the menu.
  useEffect(() => {
    if (!open) return
    const frame = window.requestAnimationFrame(() => {
      navRef.current?.querySelector<HTMLElement>('a')?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [open])

  const headerClass = ['site-header', scrolled ? 'is-scrolled' : '', open ? 'is-nav-open' : '']
    .filter(Boolean)
    .join(' ')

  const closeNavigation = () => {
    setOpen(false)
    setOpenGroup(null)
    setFocusGroup(null)
    setDismissedGroup(null)
  }

  return (
    <header className={headerClass}>
      <span aria-hidden="true" className="scroll-progress" ref={progressRef} />
      <BrandLogo priority />
      <span aria-hidden="true" className="site-header__readout" data-empty={readout ? undefined : ''}>
        {readout}
      </span>
      <button
        aria-controls="site-navigation"
        aria-expanded={open}
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        className="menu-toggle"
        onClick={() => setOpen((current) => !current)}
        ref={toggleRef}
        type="button"
      >
        <span />
        <span />
      </button>
      <nav aria-label="Primary" className={open ? 'site-nav is-open' : 'site-nav'} id="site-navigation" ref={navRef}>
        {navigation.map((item) => {
          const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
          if (item.children) {
            const key = item.href
            const thisOpen = openGroup === key
            const thisDismissed = dismissedGroup === key
            const childCurrent = (child: { exact?: boolean; href: string }) =>
              child.exact ? pathname === child.href : isActive(child.href)
            const groupActive = isActive(item.href) || item.children.some((child) => isActive(child.href))
            return (
              <div
                className={['site-nav__group', thisOpen ? 'is-open' : '', thisDismissed ? 'is-dismissed' : '']
                  .filter(Boolean)
                  .join(' ')}
                key={key}
                onBlur={(event) => {
                  if (groupRefs.current.get(key)?.contains(event.relatedTarget as Node)) return
                  setFocusGroup((current) => (current === key ? null : current))
                  setDismissedGroup((current) => (current === key ? null : current))
                }}
                onFocus={() => setFocusGroup(key)}
                onKeyDown={(event) => {
                  // Escape hides the keyboard-revealed menu and returns focus to the trigger; the
                  // drawer path is handled by the window listener above.
                  if (event.key !== 'Escape' || open) return
                  setOpenGroup(null)
                  setDismissedGroup(key)
                  groupRefs.current.get(key)?.querySelector<HTMLElement>('a')?.focus()
                }}
                ref={(element) => {
                  if (element) groupRefs.current.set(key, element)
                  else groupRefs.current.delete(key)
                }}
              >
                <Link
                  aria-expanded={open ? undefined : thisOpen || (focusGroup === key && !thisDismissed)}
                  data-active={groupActive || undefined}
                  href={item.href}
                  onClick={(event) => {
                    if (open) {
                      closeNavigation()
                      return
                    }
                    // Pointers without hover (touch laptops, tablets) get a tap-to-open disclosure.
                    if (!thisOpen && window.matchMedia('(hover: none)').matches && !open) {
                      event.preventDefault()
                      setOpenGroup(key)
                    }
                  }}
                >
                  {item.label}
                  <span aria-hidden="true" className="site-nav__caret" />
                </Link>
                <div aria-label={`${item.label} pages`} className="site-nav__menu" role="group">
                  {item.children.map((child) => (
                    <Link aria-current={childCurrent(child) ? 'page' : undefined} href={child.href} key={child.href} onClick={closeNavigation}>
                      <strong>{child.label}</strong>
                      <small>{child.detail}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )
          }
          return (
            <Link aria-current={isActive(item.href) ? 'page' : undefined} href={item.href} key={item.href} onClick={closeNavigation}>
              {item.label}
            </Link>
          )
        })}
        <Link className="header-cta" href="/join" onClick={closeNavigation}>
          Join the crew
        </Link>
      </nav>
    </header>
  )
}
