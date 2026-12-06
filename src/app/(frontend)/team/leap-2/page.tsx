import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { CommandProfile, DepartmentManifests } from '@/components/CrewRoster'
import { MagneticLink } from '@/components/MagneticLink'
import { PageShell } from '@/components/PageShell'
import { crewHeadcount, crewSlugs, leapTwoCrew, numberWord } from '@/lib/crews'
import { absoluteUrl, pageMetadata, serializeJsonLd } from '@/lib/seo'
import { getTeam } from '@/lib/team'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  description: 'The Leap-2 crew: LEAP-One veterans and new engineers, department by department, building the second HSM Aries LEAP rover.',
  image: '/media/leap-2-concept-v3.jpg',
  imageAlt: 'AI-generated design concept for the larger six-wheel Leap-2 rover',
  path: '/team/leap-2',
  title: 'Leap-2 crew',
})

export default async function LeapTwoCrewPage() {
  const members = (await getTeam()).filter((member) => !member.isAlumni)
  const bySlug = new Map(members.map((member) => [member.slug, member]))
  const crew = crewSlugs(leapTwoCrew).flatMap((slug) => bySlug.get(slug) ?? [])
  const commander = bySlug.get(leapTwoCrew.commander.slug)
  const headcount = crewHeadcount(leapTwoCrew, (slug) => bySlug.has(slug))
  const departmentCount = leapTwoCrew.departments.length
  const departmentWord = numberWord(departmentCount)

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        '@context': 'https://schema.org', '@type': 'CollectionPage',
        url: absoluteUrl(leapTwoCrew.path), name: 'Leap-2 crew',
        isPartOf: { '@type': 'CollectionPage', url: absoluteUrl('/team'), name: 'HSM Aries crew and alumni' },
        mainEntity: {
          '@type': 'ItemList', itemListOrder: 'https://schema.org/ItemListUnordered',
          numberOfItems: crew.length,
          itemListElement: crew.map((member) => ({ '@type': 'ListItem', url: absoluteUrl(`/team/${member.slug}`), name: member.name })),
        },
      }) }} />
      <section className="crew-hero crew-hero--leap-2">
        <Image alt="The HSM Aries team lines up outside the AGH building at the ERC 2026 finals with the German and Thuringian flags, LEAP-One and the quadcopter at the centre." fetchPriority="high" fill preload sizes="100vw" src="/media/erc-2026-finals-52-team-lineup-with-flags.jpg" />
        <div aria-hidden="true" className="crew-hero__shade" />
        <div className="crew-hero__copy">
          <span>PERSONNEL / Leap-2</span>
          <h1>The crew building <em>Leap-2.</em></h1>
          <p>Leap-2, the second LEAP rover, is in development. {headcount} people across {departmentWord} departments: LEAP-One veterans who took the first rover to the ERC 2026 finals, and the new engineers joining them.</p>
        </div>
        <div className="crew-hero__ticker" aria-label="Crew summary" role="group">
          <span>CREW MANIFEST</span>
          <strong>{String(headcount).padStart(2, '0')} ON THE MANIFEST</strong>
          <i /><strong>{String(departmentCount).padStart(2, '0')} DEPARTMENTS</strong><i /><strong>Leap-2 · IN DEVELOPMENT</strong>
        </div>
      </section>

      <nav aria-label="Leap-2 crew directory" className="crew-directory">
        <div className="crew-directory__intro">
          <span>Leap-2 / CREW DIRECTORY</span>
          <p>LEAP-One veterans and new engineers.<br />A new rover and a growing crew.</p>
        </div>
        <div className="crew-directory__links">
          {commander ? <a href="#project-command">Project command <span aria-hidden="true">↘</span></a> : null}
          <a href="#departments">Departments <span aria-hidden="true">↘</span></a>
          <Link href="/team">Advisors, mentors &amp; alumni <span aria-hidden="true">↗</span></Link>
          <Link href="/team/leap-one">LEAP-One crew <span aria-hidden="true">←</span></Link>
        </div>
      </nav>

      {commander ? <CommandProfile crew={leapTwoCrew} member={commander} number="01" /> : null}

      <DepartmentManifests
        bySlug={bySlug}
        crew={leapTwoCrew}
        heading={<>{departmentWord.charAt(0).toUpperCase() + departmentWord.slice(1)} departments.<br />The next rover.</>}
        intro="LEAP-One veterans and new members, department by department. Engineers who serve in more than one are listed in each; profiles for new members follow."
        number="02"
      />

      <section className="mission-cta">
        <span>OPEN CALL / Leap-2</span><h2>Your name belongs<br />on the Leap-2 manifest.</h2>
        <p>Code in ROS 2, machine aluminium, design high-current PCBs, run science experiments or build partner relationships—there is a mission role for you.</p>
        <div>
          <MagneticLink className="button button--solid" href="/join">Join the crew</MagneticLink>
          <MagneticLink className="button button--outline" href="/leap-2">About Leap-2</MagneticLink>
        </div>
      </section>
    </PageShell>
  )
}
