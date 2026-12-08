import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

import { CustomSelect } from '@/components/CustomSelect'
import { MagneticLink } from '@/components/MagneticLink'
import { SiteForm } from '@/components/SiteForm'
import { JsonLd } from '@/components/JsonLd'
import { PageShell } from '@/components/PageShell'
import { TEAM_CONTACT } from '@/lib/contact'
import { crewSlugs, leapTwoCrew } from '@/lib/crews'
import { EVENT_STATUS_LABEL, formatEventDate, getEvents, isUpcoming } from '@/lib/events'
import { measuredReach } from '@/lib/reach'
import { ERC_FINALS_STAT, ERC_QUALIFICATION_STAT } from '@/lib/ercResult'
import { breadcrumbJsonLd, pageMetadata, webPageJsonLd } from '@/lib/seo'
import { getSponsors } from '@/lib/sponsors'

import '../styles/partner.css'

// Partner order and on/off come from the CMS; refreshed at most every five minutes, like the home page.
export const revalidate = 300

const DESCRIPTION =
  'Partner with HSM Aries on Leap-2: what partners get, what the build needs, partnership levels and one named contact who replies within 2 working days.'

export const metadata: Metadata = pageMetadata({
  description: DESCRIPTION,
  image: '/media/og/partner.jpg',
  imageAlt: 'LEAP-One with its sponsor panel and the German flag on the grass at the ERC 2026 finals',
  path: '/partner',
  title: 'Partnerships & sponsorship',
})

const benefits = [
  ['01', 'Visibility', 'Your logo on the rover, the website, team clothing and our posts.'],
  ['02', 'Recruiting', 'Access to student engineers for internships, working-student jobs and theses.'],
  ['03', 'Engineering', 'Your product tested in real field conditions, with a written feedback report.'],
  ['04', 'Events', 'A presence at Space Night, campus events and the competition.'],
]

/** What the Leap-2 build is looking for. Status: open = still looking for a partner; covered = a partner supplies it. */
const needs: Array<{ area: string; need: string; status: 'covered' | 'open' }> = [
  { area: 'Chassis', need: 'Sheet-metal chassis: laser cutting, folding, welding', status: 'open' },
  { area: 'Wheels', need: 'TPU filament and printing', status: 'open' },
  { area: 'Drivetrain', need: 'Drivetrain components', status: 'open' },
  { area: 'Perception', need: '360° cameras and LiDAR', status: 'open' },
  { area: 'Manipulator', need: 'Actuators for the robotic arm', status: 'open' },
  { area: 'Electrical', need: 'Connectors, cables, wiring harness, batteries', status: 'open' },
  { area: 'Compute', need: 'On-board compute', status: 'open' },
  { area: 'Competition', need: 'Travel and registration', status: 'open' },
]

const levels = [
  ['Supporter', 'Name on the website and in the partner dossier; a thank-you post.'],
  ['Bronze', 'Small logo on the rover and the website; one dedicated post.'],
  ['Silver', 'Medium logo on the rover’s side panel; two posts; invitations to our events.'],
  ['Gold', 'Large logo; four posts; a lab visit or a talk by your engineers; a case study.'],
  ['Title partner', 'Prime logo position and co-branding on the rover, recruiting events and a quarterly report.'],
]

/** One line per partner, only where the contribution is documented. Each line should be approved by the partner. */
const partnerContributions: Record<string, string> = {
  'Boehm Group GmbH': 'Sponsored materials and machining for LEAP-One.',
  'Hochschule Schmalkalden': 'Home of HSM Aries: the team works at the university’s Chair of Drive, Automation, and Robotics Technologies.',
}

const steps = [
  ['01', 'A 20-minute call', 'We listen to what you want to achieve and show where it fits on Leap-2.'],
  ['02', 'A one-page agreement', 'Your contribution and your benefits, in writing, on one page.'],
  ['03', 'A partner report', 'Photos and a short report after each milestone and after the competition.'],
]

const faqs = [
  [
    'Can we get a donation receipt or a sponsoring invoice?',
    'Tell us which one your company needs. We confirm the current process with Hochschule Schmalkalden before anything is signed.',
  ],
  [
    'Can we give equipment instead of money?',
    'Yes. Hardware, materials, manufacturing time and software all count; in-kind support counts at its market value.',
  ],
  [
    'How long does a partnership run?',
    'The one-page agreement sets the term: a single contribution, or the whole Leap-2 build and competition campaign.',
  ],
  [
    'Can our engineers visit the lab?',
    'Yes, by arrangement in Schmalkalden. At Gold level and above, a lab visit or a talk by your engineers is part of the package.',
  ],
]

export default async function PartnerPage() {
  const [sponsors, events] = await Promise.all([getSponsors(), getEvents()])
  const now = Date.now()
  const partnerEvents = events.filter((event) => event.partnerVisibility && isUpcoming(event, now))
  const crewCount = crewSlugs(leapTwoCrew).length
  const departmentCount = String(leapTwoCrew.departments.length).padStart(2, '0')
  // The reach section appears only once a measured figure or a confirmed event exists, so section numbers count up as rendered.
  const showReach = measuredReach.length > 0 || partnerEvents.length > 0
  let section = 0
  const sectionNo = () => String(++section).padStart(2, '0')

  return (
    <PageShell>
      <JsonLd data={webPageJsonLd({ description: DESCRIPTION, name: 'Partnerships & sponsorship', path: '/partner', type: 'WebPage' })} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Partnerships & sponsorship' }])} />
      <section className="conversion-hero conversion-hero--partner">
        <Image alt="LEAP-One on the grass at ERC 2026 in Kraków, sponsor decals on the chassis side panel" fill priority sizes="100vw" src="/media/erc-2026-finals-24-sponsor-panel-low-angle.jpg" />
        <div className="conversion-hero__veil" />
        <div className="conversion-hero__scan" />
        <div className="conversion-hero__content">
          <span className="hero__eyebrow">Industry partnership // HSM Aries</span>
          <h1>Put your engineering on the next <em>Mars rover.</em></h1>
          <p className="conversion-hero__summary">
            HSM Aries qualified 1st of 124 teams for the European Rover Challenge 2026. We are now building <span className="conversion-hero__nobreak">Leap-2</span> and are looking for partners for the build.
          </p>
          <div className="partner-hero__actions">
            <MagneticLink className="button button--solid" href="#partner-contact">Book a 20-minute call</MagneticLink>
            <MagneticLink className="button button--outline" href="#partner-needs">See what Leap-2 needs</MagneticLink>
          </div>
          <div className="conversion-hero__metrics" aria-label="Partnership facts">
            <span><strong>{ERC_QUALIFICATION_STAT.value}</strong>{ERC_QUALIFICATION_STAT.label} · ERC 2026</span>
            <span><strong>{ERC_FINALS_STAT.value}</strong>{ERC_FINALS_STAT.label} · ERC 2026</span>
            <span><strong>4th</strong>Documentation · ERC 2026</span>
            <span><strong>{crewCount}</strong>Leap-2 crew · {departmentCount} departments</span>
          </div>
        </div>
      </section>

      <section className="partner-section partner-benefits" aria-labelledby="partner-benefits-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // What partners get</span>
          <h2 id="partner-benefits-title">What your support <em>buys you.</em></h2>
        </header>
        <div className="partner-benefits__grid">
          {benefits.map(([code, title, copy]) => (
            <article key={code}>
              <span>{code}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {showReach ? (
        <section className="partner-section partner-reach" aria-labelledby="partner-reach-title">
          <header className="partner-section__header">
            <span className="hero__eyebrow">{sectionNo()} // Reach</span>
            <h2 id="partner-reach-title">Where your logo <em>is seen.</em></h2>
            <p>{measuredReach.length > 0 ? 'Measured figures only, each with its date and source. ' : ''}Where the rover and your logo go next.</p>
          </header>
          <div>
            {measuredReach.length > 0 ? (
              <dl className="partner-reach__figures">
                {measuredReach.map((figure) => (
                  <div key={figure.label}>
                    <dt>{figure.label}</dt>
                    <dd>
                      <strong>{figure.value}</strong>
                      <small>{figure.source} · {figure.measuredOn}</small>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {partnerEvents.length > 0 ? (
              <>
                <h3 className="partner-reach__events-title">Upcoming events</h3>
                <ul className="partner-reach__events">
                  {partnerEvents.map((event) => (
                    <li key={event.slug}>
                      <span>{formatEventDate(event)}</span>
                      <strong>{event.title}</strong>
                      <small>{[event.location, event.status === 'confirmed' ? null : EVENT_STATUS_LABEL[event.status]].filter(Boolean).join(' · ')}</small>
                    </li>
                  ))}
                </ul>
                <p className="partner-reach__more">
                  <Link className="text-link" href="/events">All events →</Link>
                </p>
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="partner-section partner-needs" id="partner-needs" aria-labelledby="partner-needs-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // The Leap-2 build</span>
          <h2 id="partner-needs-title">What <span className="conversion-hero__nobreak">Leap-2</span> <em>needs.</em></h2>
          <p>In-kind support counts at its market value: a part, a material or machine time is as welcome as funding.</p>
        </header>
        <div className="partner-table-wrap">
          <table className="partner-table">
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">What we need</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {needs.map((row) => (
                <tr key={row.area}>
                  <th scope="row">{row.area}</th>
                  <td>{row.need}</td>
                  <td>
                    <span className={`partner-status partner-status--${row.status}`}>{row.status === 'open' ? 'Open' : 'Covered'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="partner-section partner-levels" aria-labelledby="partner-levels-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // Partnership levels</span>
          <h2 id="partner-levels-title">Choose how <em>visible.</em></h2>
          <p>Contributions are agreed individually, in cash or in kind.</p>
        </header>
        <div className="partner-table-wrap">
          <table className="partner-table partner-table--levels">
            <thead>
              <tr>
                <th scope="col">Level</th>
                <th scope="col">Benefits</th>
              </tr>
            </thead>
            <tbody>
              {levels.map(([level, benefit]) => (
                <tr key={level}>
                  <th scope="row">{level}</th>
                  <td>{benefit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="partner-section partner-record" aria-labelledby="partner-record-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // Our partners</span>
          <h2 id="partner-record-title">Who backed <em>LEAP-One.</em></h2>
        </header>
        <ul className="partner-record__list">
          {sponsors.map((sponsor) => (
            <li key={sponsor.name}>
              <div className="partner-record__logo">
                <Image alt={`${sponsor.name} logo`} height={56} src={sponsor.logo} style={{ height: 'auto', maxHeight: 56, maxWidth: '100%', objectFit: 'contain', width: 'auto' }} width={160} />
              </div>
              <div>
                <h3>
                  {sponsor.website ? (
                    <a href={sponsor.website} rel="noopener noreferrer" target="_blank">{sponsor.name} <span aria-hidden="true">↗</span></a>
                  ) : (
                    sponsor.name
                  )}
                </h3>
                {partnerContributions[sponsor.name] ? <p>{partnerContributions[sponsor.name]}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="partner-section partner-steps" aria-labelledby="partner-steps-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // How it works</span>
          <h2 id="partner-steps-title">Three steps, <em>no surprises.</em></h2>
        </header>
        <ol className="partner-steps__list">
          {steps.map(([code, title, copy]) => (
            <li key={code}>
              <span>{code}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="conversion-form-section conversion-form-section--partner" id="partner-contact" aria-labelledby="partner-form-title">
        <header className="conversion-form-section__header">
          <span className="hero__eyebrow">{sectionNo()} // Talk to us</span>
          <h2 id="partner-form-title">One person,<br /><em>one inbox.</em></h2>
          <div className="partner-contact">
            <Image alt={`${TEAM_CONTACT.name}, ${TEAM_CONTACT.role}`} className="partner-contact__photo" height={120} sizes="96px" src={TEAM_CONTACT.image} width={96} />
            <div>
              <p className="partner-contact__name">{TEAM_CONTACT.name}</p>
              <p className="partner-contact__role">{TEAM_CONTACT.role}</p>
              <p><a href={`mailto:${TEAM_CONTACT.email}`}>{TEAM_CONTACT.email}</a></p>
              <p><a href={TEAM_CONTACT.phoneHref}>{TEAM_CONTACT.phone}</a></p>
              <p className="partner-contact__promise">{TEAM_CONTACT.replyPromise}</p>
            </div>
          </div>
        </header>

        <SiteForm className="contact-form conversion-form" name="partnership-enquiry" note={null} submitLabel="Send enquiry" successContext="partner">
          <div>
            <label htmlFor="partner-name">Name</label>
            <input autoComplete="name" id="partner-name" name="name" required />
          </div>
          <div>
            <label htmlFor="partner-company">Company</label>
            <input autoComplete="organization" id="partner-company" name="company" required />
          </div>
          <div>
            <label htmlFor="partner-email">Email</label>
            <input autoComplete="email" id="partner-email" name="email" required type="email" />
          </div>
          <div>
            <label htmlFor="partner-phone">Phone <span className="partner-optional">(optional)</span></label>
            <input autoComplete="tel" id="partner-phone" name="phone" type="tel" />
          </div>
          <div className="contact-form__wide">
            <label htmlFor="partner-level" id="partner-level-label">Partnership level <span className="partner-optional">(optional)</span></label>
            <CustomSelect
              id="partner-level"
              name="partnership-level"
              options={[...levels.map(([level]) => ({ label: level, value: level })), { label: 'Not sure yet', value: 'Not sure yet' }]}
              placeholder="Select a level"
            />
          </div>
          <div className="contact-form__wide">
            <label htmlFor="partner-message">Message</label>
            <textarea id="partner-message" name="message" placeholder="What would you like to contribute to Leap-2?" required rows={5} />
          </div>
        </SiteForm>
      </section>

      <section className="partner-section partner-faq" aria-labelledby="partner-faq-title">
        <header className="partner-section__header">
          <span className="hero__eyebrow">{sectionNo()} // Questions</span>
          <h2 id="partner-faq-title">Before you <em>ask.</em></h2>
        </header>
        <div className="partner-faq__list">
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </PageShell>
  )
}
