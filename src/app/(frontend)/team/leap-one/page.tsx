import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { CommandProfile, DepartmentManifests, RosterPerson } from '@/components/CrewRoster'
import { MagneticLink } from '@/components/MagneticLink'
import { PageShell } from '@/components/PageShell'
import { PartnersBand } from '@/components/PartnersBand'
import { CREWS, MENTOR_SLUGS, PRINCIPAL_ADVISOR_SLUGS, crewSlugs, leapOneCrew } from '@/lib/crews'
import { absoluteUrl, pageMetadata, serializeJsonLd } from '@/lib/seo'
import { getTeam } from '@/lib/team'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  description: 'The LEAP-One crew: project command and the eight student departments that built LEAP-One and took it to the ERC 2026 finals in Kraków.',
  image: '/media/og/team.jpg',
  imageAlt: 'The HSM Aries crew with LEAP-One and the German and Thuringian flags on the Mars yard at the ERC 2026 finals',
  path: '/team/leap-one',
  title: 'LEAP-One crew',
})

export default async function LeapOneCrewPage() {
  const members = (await getTeam()).filter((member) => !member.isAlumni)
  const bySlug = new Map(members.map((member) => [member.slug, member]))
  const crew = crewSlugs(leapOneCrew).flatMap((slug) => bySlug.get(slug) ?? [])
  const commander = bySlug.get(leapOneCrew.commander.slug)
  // Active profiles no crew page or hub section lists yet, so a new CMS profile is never invisible.
  const listed = new Set([...PRINCIPAL_ADVISOR_SLUGS, ...MENTOR_SLUGS, ...CREWS.flatMap(crewSlugs)])
  const additionalMembers = members.filter((member) => !listed.has(member.slug))

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        '@context': 'https://schema.org', '@type': 'CollectionPage',
        url: absoluteUrl(leapOneCrew.path), name: 'LEAP-One crew',
        isPartOf: { '@type': 'CollectionPage', url: absoluteUrl('/team'), name: 'HSM Aries crew and alumni' },
        mainEntity: {
          '@type': 'ItemList', itemListOrder: 'https://schema.org/ItemListUnordered',
          numberOfItems: crew.length,
          itemListElement: crew.map((member) => ({ '@type': 'ListItem', url: absoluteUrl(`/team/${member.slug}`), name: member.name })),
        },
      }) }} />
      <section className="crew-hero">
        <Image alt="The team gathers around LEAP-One on the Mars yard with the German and Thuringian flags." fetchPriority="high" fill preload sizes="100vw" src="/media/erc-2026-finals-33-team-with-leap-one-and-flags.jpg" />
        <div aria-hidden="true" className="crew-hero__shade" />
        <div className="crew-hero__copy">
          <span>PERSONNEL / LEAP-ONE · PROJECT 01</span>
          <h1>The crew that took <em>LEAP-One to Kraków.</em></h1>
          <p>{crew.length} student engineers across eight departments built LEAP-One and took it to the ERC 2026 finals in Kraków — 1st of 124 teams in qualification, 17th of 25 in the finals and 4th in documentation.</p>
        </div>
        <div className="crew-hero__ticker" aria-label="Crew summary" role="group">
          <span>CREW MANIFEST</span>
          <strong>{String(crew.length).padStart(2, '0')} STUDENT ENGINEERS</strong>
          <i /><strong>08 DEPARTMENTS</strong><i /><strong>ERC 2026 FINALS · 17TH OF 25 · 1492.25 PTS</strong>
        </div>
      </section>

      <nav aria-label="LEAP-One crew directory" className="crew-directory">
        <div className="crew-directory__intro">
          <span>LEAP-ONE / CREW DIRECTORY</span>
          <p>Project 01. Every subsystem, and<br />the people who built it.</p>
        </div>
        <div className="crew-directory__links">
          {commander ? <a href="#project-command">Project command <span aria-hidden="true">↘</span></a> : null}
          <a href="#departments">Departments <span aria-hidden="true">↘</span></a>
          <Link href="/team">Advisors, mentors &amp; alumni <span aria-hidden="true">↗</span></Link>
          <Link href="/team/leap-2">Leap-2 crew <span aria-hidden="true">→</span></Link>
        </div>
      </nav>

      {commander ? <CommandProfile crew={leapOneCrew} member={commander} number="01" /> : null}

      <DepartmentManifests
        bySlug={bySlug}
        crew={leapOneCrew}
        heading={<>Eight teams.<br />One integrated rover.</>}
        intro="Eight departments built LEAP-One. Engineers who serve in more than one are listed in each; rank insignia are shown at primary posts only."
        number="02"
      />

      {additionalMembers.length > 0 ? <section className="additional-crew" aria-labelledby="additional-crew-heading">
        <h2 id="additional-crew-heading">More of the crew</h2>
        <div className="department-manifest__members">
          {additionalMembers.map((member) => <RosterPerson key={member.slug} member={member} role={member.position} showBadge />)}
        </div>
      </section> : null}

      <section className="collaboration-lab">
        <div className="collaboration-lab__media">
          <Image alt="The crew huddles around the control-station monitor in the pit tent, the table draped in the Thuringian and German flags." fill sizes="(max-width: 900px) 100vw, 58vw" src="/media/erc-2026-finals-10-control-station-pit-tent.jpg" />
          <div aria-hidden="true" /><span>ERC 2026 / CONTROL STATION</span>
        </div>
        <div className="collaboration-lab__copy">
          <span>03 / SYSTEMS INTEGRATION</span><h2>Integrated by design.</h2>
          <p>Weekly design reviews align mechanical interfaces, power distribution, communications, autonomous software, scientific payloads and mission operations. Each subsystem is verified against shared requirements before vehicle-level integration.</p>
          <div><span>CAD ↔ FABRICATION</span><span>POWER ↔ CONTROL</span><span>PERCEPTION ↔ MOTION</span><span>SCIENCE ↔ SAMPLING</span></div>
        </div>
      </section>

      <PartnersBand />
      <section className="mission-cta">
        <span>NEXT / Leap-2</span><h2>The next crew is<br />building Leap-2.</h2>
        <p>Much of the LEAP-One crew carries over to Leap-2, joined by new engineers. Meet the Leap-2 crew, or join it.</p>
        <div>
          <MagneticLink className="button button--solid" href="/team/leap-2">Meet the Leap-2 crew</MagneticLink>
          <MagneticLink className="button button--outline" href="/join">Join the crew</MagneticLink>
        </div>
      </section>
    </PageShell>
  )
}
