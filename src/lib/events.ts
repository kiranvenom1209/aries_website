import { TEAM_CONTACT } from './contact'
import { absoluteUrl, SITE_NAME, SITE_URL } from './seo'

export type EventKind = 'competition' | 'demo' | 'exhibition' | 'talk' | 'visit' | 'workshop'
export type EventStatus = 'confirmed' | 'planned' | 'registered'

export type SiteEvent = {
  /** Past events only: a counted number such as "50+", never an estimate. */
  attendance?: string
  /** Shown instead of the date while it is not fixed; `startsAt` then only sorts. */
  dateNote?: string
  endsAt?: string
  kind: EventKind
  link?: string
  linkLabel?: string
  location?: string
  openToPublic?: boolean
  /** Partner logos are seen here (on the rover, the stand or team clothing): listed on /partner while upcoming. */
  partnerVisibility?: boolean
  registrationUrl?: string
  showTime?: boolean
  slug: string
  startsAt: string
  status: EventStatus
  summary?: string
  title: string
}

export const EVENT_KIND_LABEL: Record<EventKind, string> = {
  competition: 'Competition',
  demo: 'Live demo',
  exhibition: 'Exhibition',
  talk: 'Presentation',
  visit: 'Industry visit',
  workshop: 'Workshop',
}

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  confirmed: 'Confirmed',
  planned: 'Planned',
  registered: 'Registered',
}

export const IEW_STORY_SLUG = 'live-demo-and-talk-at-the-international-engineering-week-2026'
/** Recap of the IEW demo and presentation (11 Dec 2026); the event links here now that it is past. */
export const IEW_RECAP_STORY_SLUG = 'leap-one-demo-and-team-presentation-at-the-international-engineering-week-2026'

/**
 * Code list of events (team facts as of 2026-12-08). The CMS `events` collection is overlaid on it by slug.
 * Date-only events are stored at 12:00 UTC so the calendar day is the same in every time zone.
 */
export const fallbackEvents: SiteEvent[] = [
  // Past events, taken from the news stories they link to.
  {
    kind: 'demo',
    link: '/news/innovation-in-focus-thuringias-minister-of-science-christian-tischner-visits-hsm-aries-space',
    location: 'Robotics laboratory, Hochschule Schmalkalden',
    slug: 'visit-by-thuringias-minister-of-science-2025',
    // "This past Friday" in the story published Monday 17 November 2025.
    startsAt: '2025-11-14T12:00:00.000Z',
    status: 'confirmed',
    summary: 'Thuringia’s Minister of Science, Christian Tischner, visited the robotics laboratory, saw LEAP-One and took the controls for a test drive.',
    title: 'Lab visit by Thuringia’s Minister of Science',
  },
  {
    endsAt: '2025-11-20T12:00:00.000Z',
    kind: 'visit',
    link: '/news/industry-outreach-hsm-aries-space-explores-the-future-of-aerospace-at-space-tech-expo-bremen-2025',
    location: 'Messe Bremen',
    slug: 'space-tech-expo-europe-2025',
    startsAt: '2025-11-18T12:00:00.000Z',
    status: 'confirmed',
    summary: 'A delegation from the LEAP-One team attended Europe’s largest space technology trade fair to benchmark the rover against industry standards and open partnership conversations.',
    title: 'Space Tech Expo Europe 2025',
  },
  {
    kind: 'exhibition',
    link: '/news/state-leadership-aerospace-innovation-hsm-aries-space-shines-at-space-night-2026',
    location: 'Ernst-Abbe-Hochschule Jena',
    slug: 'space-night-2026',
    startsAt: '2026-04-28T12:00:00.000Z',
    status: 'confirmed',
    summary: 'We represented Hochschule Schmalkalden at Space Night 2026, organised by VESPE Jena e.V., and exhibited LEAP-One and the AQUILA drone, including a conversation with Minister-President Voigt.',
    title: 'Space Night 2026, Jena',
  },
  {
    endsAt: '2026-09-06T12:00:00.000Z',
    kind: 'competition',
    link: '/news/mission-complete-hsm-aries-space-finishes-17th-of-25-at-the-erc-2026-finals-in-krakow',
    linkLabel: 'Read the finals report',
    location: 'AGH University, Kraków, Poland',
    slug: 'european-rover-challenge-2026-finals',
    startsAt: '2026-09-04T12:00:00.000Z',
    status: 'confirmed',
    summary: 'Our first ERC: LEAP-One qualified 1st of 124 teams and finished 17th of 25 in the finals with 1492.25 of 3000 points, 4th in documentation.',
    title: 'European Rover Challenge 2026 finals',
  },
  {
    attendance: '50+',
    kind: 'talk',
    location: 'Hochschule Schmalkalden',
    slug: 'presentation-to-masters-students-2026',
    startsAt: '2026-11-18T12:00:00.000Z',
    status: 'confirmed',
    summary: 'We presented HSM Aries and the LEAP rover programme to Master’s students.',
    title: 'Presentation to Master’s students',
  },
  {
    kind: 'demo',
    link: `/news/${IEW_RECAP_STORY_SLUG}`,
    linkLabel: 'Read the recap',
    location: 'Hochschule Schmalkalden',
    partnerVisibility: true,
    showTime: true,
    slug: 'international-engineering-week-2026',
    // 12:00 in Schmalkalden (CET, UTC+1).
    startsAt: '2026-12-11T11:00:00.000Z',
    status: 'confirmed',
    summary:
      'A live demo and a presentation during the International Engineering Week, the week of engineering lectures, workshops and events that students of Hochschule Schmalkalden have organised every December since 2011.',
    title: 'Live demo and presentation at the International Engineering Week 2026',
  },
  {
    dateNote: 'December 2026 · dates to be announced',
    endsAt: '2026-12-18T12:00:00.000Z',
    kind: 'workshop',
    location: 'Schmalkalden',
    openToPublic: true,
    slug: 'ros-workshop-december-2026',
    startsAt: '2026-12-14T12:00:00.000Z',
    status: 'confirmed',
    summary: 'Three days of ROS, the robotics framework behind our rover software, run by the team. Open to participants from outside the team.',
    title: 'Three-day ROS workshop',
  },
  {
    endsAt: '2027-06-06T12:00:00.000Z',
    kind: 'competition',
    link: 'https://alpinerover.ch',
    location: 'Davos, Switzerland',
    partnerVisibility: true,
    slug: 'alpine-rover-challenge-2027',
    startsAt: '2027-06-02T12:00:00.000Z',
    status: 'registered',
    summary:
      'The first edition of a rover and drone challenge in real alpine terrain: a science task on the Flüelapass and navigation and maintenance tasks in the Davos Kurpark, alongside the Davos Tech Summit.',
    title: 'Alpine Rover Challenge 2027',
  },
  {
    dateNote: '2027 · dates not yet announced',
    kind: 'competition',
    link: 'https://roverchallenge.eu',
    partnerVisibility: true,
    slug: 'european-rover-challenge-2027',
    // Sort key only: ERC dates are not announced. Not shown and not given to search engines while dateNote is set.
    startsAt: '2027-09-01T12:00:00.000Z',
    status: 'planned',
    summary: 'The European Rover Challenge. In 2026 LEAP-One qualified 1st of 124 teams and finished 17th of 25 in the finals.',
    title: 'European Rover Challenge 2027',
  },
]

const KINDS = new Set<string>(Object.keys(EVENT_KIND_LABEL))
const STATUSES = new Set<string>(Object.keys(EVENT_STATUS_LABEL))
const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

const byStart = (a: SiteEvent, b: SiteEvent) => Date.parse(a.startsAt) - Date.parse(b.startsAt)

/** Every public event, oldest first: CMS rows overlaid on the code list by slug. */
export async function getEvents(): Promise<SiteEvent[]> {
  try {
    const [{ getPayload }, configModule] = await Promise.all([import('payload'), import('@/payload.config')])
    const payload = await getPayload({ config: await configModule.default })
    // Hidden rows are read too, so that a code event the team switched off in the CMS stays hidden.
    const result = await payload.find({ collection: 'events', depth: 0, limit: 200, overrideAccess: true })
    const cms = new Map<string, SiteEvent | null>()
    for (const doc of result.docs) {
      if (doc.isPublic === false) {
        cms.set(doc.slug, null)
        continue
      }
      cms.set(doc.slug, {
        attendance: text(doc.attendance),
        dateNote: text(doc.dateNote),
        endsAt: text(doc.endsAt),
        kind: KINDS.has(doc.kind) ? (doc.kind as EventKind) : 'talk',
        link: text(doc.link),
        linkLabel: text(doc.linkLabel),
        location: text(doc.location),
        openToPublic: doc.openToPublic === true,
        partnerVisibility: doc.partnerVisibility === true,
        registrationUrl: text(doc.registrationUrl),
        showTime: doc.showTime === true,
        slug: doc.slug,
        startsAt: doc.startsAt,
        status: STATUSES.has(doc.status) ? (doc.status as EventStatus) : 'confirmed',
        summary: text(doc.summary),
        title: doc.title,
      })
    }
    const merged = fallbackEvents.flatMap((event) => {
      if (!cms.has(event.slug)) return [event]
      const row = cms.get(event.slug)
      return row ? [row] : []
    })
    const added = [...cms.entries()]
      .filter(([slug, row]) => row && !fallbackEvents.some((event) => event.slug === slug))
      .map(([, row]) => row as SiteEvent)
    return [...merged, ...added].sort(byStart)
  } catch {
    return [...fallbackEvents].sort(byStart)
  }
}

const DAY = 24 * 60 * 60 * 1000

/** Upcoming until the day after it ends, so an event still shows as upcoming on its own day. */
export const isUpcoming = (event: SiteEvent, now = Date.now()) =>
  Date.parse(event.endsAt ?? event.startsAt) + DAY > now

const TIME_ZONE = 'Europe/Berlin'
// en-GB writes September as "Sept"; the site uses "Sep" everywhere else.
const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, ...options }).format(new Date(iso)).replace(/^Sept$/, 'Sep')

/** "11 Dec 2026 · 12:00", "2–6 Jun 2027", "30 Nov – 2 Dec 2026", or the date note while the date is open. */
export function formatEventDate(event: SiteEvent) {
  if (event.dateNote) return event.dateNote
  const start = { day: part(event.startsAt, { day: 'numeric' }), month: part(event.startsAt, { month: 'short' }), year: part(event.startsAt, { year: 'numeric' }) }
  let label = `${start.day} ${start.month} ${start.year}`
  if (event.endsAt) {
    const end = { day: part(event.endsAt, { day: 'numeric' }), month: part(event.endsAt, { month: 'short' }), year: part(event.endsAt, { year: 'numeric' }) }
    if (end.year !== start.year) label = `${start.day} ${start.month} ${start.year} – ${end.day} ${end.month} ${end.year}`
    else if (end.month !== start.month) label = `${start.day} ${start.month} – ${end.day} ${end.month} ${end.year}`
    else if (end.day !== start.day) label = `${start.day}–${end.day} ${end.month} ${end.year}`
  }
  if (event.showTime) label += ` · ${part(event.startsAt, { hour: '2-digit', hour12: false, minute: '2-digit' })}`
  return label
}

/** Where an open event's visitors sign up: its own link, else an email to the team contact. */
export const registrationHref = (event: SiteEvent) =>
  event.registrationUrl ?? `mailto:${TEAM_CONTACT.email}?subject=${encodeURIComponent(`Registration: ${event.title}`)}`

/** schema.org Event for events with a fixed date; events whose date is still open are left out. */
export function eventJsonLd(event: SiteEvent) {
  if (event.dateNote) return null
  return {
    '@type': 'Event',
    description: event.summary,
    endDate: event.endsAt ? (event.showTime ? event.endsAt : event.endsAt.slice(0, 10)) : undefined,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: event.location ? { '@type': 'Place', address: event.location, name: event.location } : undefined,
    name: event.title,
    organizer: event.kind === 'competition' ? undefined : { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    startDate: event.showTime ? event.startsAt : event.startsAt.slice(0, 10),
    url: event.link ? (event.link.startsWith('/') ? absoluteUrl(event.link) : event.link) : absoluteUrl('/events'),
  }
}
