import type { Metadata } from 'next'
import Link from 'next/link'

import { JsonLd } from '@/components/JsonLd'
import { PageShell } from '@/components/PageShell'
import {
  EVENT_KIND_LABEL,
  EVENT_STATUS_LABEL,
  eventJsonLd,
  formatEventDate,
  getEvents,
  isUpcoming,
  registrationHref,
  type SiteEvent,
} from '@/lib/events'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'

import '../styles/events.css'

// Events come from the CMS; upcoming and past are worked out at render, refreshed at most every five minutes.
export const revalidate = 300

const DESCRIPTION =
  'Where to meet HSM Aries: talks, live rover demos, workshops and competitions, with the Alpine Rover Challenge and the European Rover Challenge in 2027.'

export const metadata: Metadata = pageMetadata({
  description: DESCRIPTION,
  image: '/media/og/events.jpg',
  imageAlt: 'The HSM Aries team gathered around LEAP-One and the quadcopter at the Space Night 2026 exhibition in Jena',
  path: '/events',
  title: 'Events',
})

const isExternal = (href: string) => /^https?:\/\//.test(href)

function EventRow({ event, upcoming }: { event: SiteEvent; upcoming: boolean }) {
  const linkLabel = event.linkLabel ?? (event.link && isExternal(event.link) ? 'Event website' : 'Read the story')
  return (
    <li className="events-list__item">
      <div className="events-list__when">
        {event.dateNote ? <span className="events-list__date">{event.dateNote}</span> : <time dateTime={event.startsAt}>{formatEventDate(event)}</time>}
        <span>{EVENT_KIND_LABEL[event.kind]}</span>
      </div>
      <div className="events-list__body">
        <h3>{event.title}</h3>
        {event.location ? <p className="events-list__where">{event.location}</p> : null}
        {event.summary ? <p>{event.summary}</p> : null}
        {(upcoming || event.attendance || event.link) ? (
          <div className="events-list__meta">
            {upcoming ? <span className={`events-badge events-badge--${event.status}`}>{EVENT_STATUS_LABEL[event.status]}</span> : null}
            {upcoming && event.openToPublic ? <span className="events-badge events-badge--open">Open to visitors</span> : null}
            {!upcoming && event.attendance ? <span className="events-list__attendance"><b>{event.attendance}</b> attended</span> : null}
            {upcoming && event.openToPublic ? (
              <a className="text-link" href={registrationHref(event)}>
                {event.registrationUrl ? 'Register →' : 'Register by email →'}
              </a>
            ) : null}
            {event.link ? (
              isExternal(event.link) ? (
                <a className="text-link" href={event.link} rel="noopener noreferrer" target="_blank">
                  {linkLabel} ↗
                </a>
              ) : (
                <Link className="text-link" href={event.link}>
                  {linkLabel} →
                </Link>
              )
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}

export default async function EventsPage() {
  const events = await getEvents()
  const now = Date.now()
  const upcoming = events.filter((event) => isUpcoming(event, now))
  const past = events.filter((event) => !isUpcoming(event, now)).reverse()
  const structured = events.map(eventJsonLd).filter(Boolean)

  return (
    <PageShell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Events' }])} />
      {structured.length > 0 ? <JsonLd data={{ '@context': 'https://schema.org', '@graph': structured }} /> : null}
      <section className="editorial-hero">
        <div className="editorial-hero__copy">
          <span className="hero__eyebrow">HSM ARIES // EVENTS</span>
          <h1>Where to<br /><em>find us.</em></h1>
          <p>Talks, live rover demos, workshops and competitions. Upcoming first, then what we have done.</p>
        </div>
        <div className="editorial-hero__archive" aria-label={`${upcoming.length} upcoming events`}>
          <span>Upcoming</span>
          <strong>{String(upcoming.length).padStart(2, '0')}</strong>
          <p>Want us at your event, school or company? <Link href="/contact">Write to the team</Link>.</p>
        </div>
      </section>

      <section className="events-section" aria-labelledby="events-upcoming-title">
        <header className="events-section__header">
          <span className="hero__eyebrow">01 // Upcoming</span>
          <h2 id="events-upcoming-title">Next on the <em>calendar.</em></h2>
        </header>
        {upcoming.length > 0 ? (
          <ol className="events-list">
            {upcoming.map((event) => <EventRow event={event} key={event.slug} upcoming />)}
          </ol>
        ) : (
          <p className="events-empty">No events are scheduled right now. New dates appear here and in the news.</p>
        )}
      </section>

      {past.length > 0 ? (
        <section className="events-section events-section--past" aria-labelledby="events-past-title">
          <header className="events-section__header">
            <span className="hero__eyebrow">02 // Past</span>
            <h2 id="events-past-title">Where we <em>have been.</em></h2>
          </header>
          <ol className="events-list">
            {past.map((event) => <EventRow event={event} key={event.slug} upcoming={false} />)}
          </ol>
        </section>
      ) : null}
    </PageShell>
  )
}
