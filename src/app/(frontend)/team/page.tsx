import { teamPortrait } from '@/lib/teamPortrait'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { RosterPerson } from '@/components/CrewRoster'
import { MagneticLink } from '@/components/MagneticLink'
import { PageShell } from '@/components/PageShell'
import { PartnersBand } from '@/components/PartnersBand'
import { LEAP_2_INSIGNIA, MENTOR_SLUGS, PRINCIPAL_ADVISOR_SLUGS, crewHeadcount, leapOneCrew, leapTwoCrew } from '@/lib/crews'
import type { TeamMember } from '@/lib/team'
import { getTeam } from '@/lib/team'
import { absoluteUrl, metadataDescription, pageMetadata, serializeJsonLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  description: 'Meet the advisors, mentors and alumni of HSM Aries, and the crews of its two LEAP rovers: LEAP-One, ERC 2026 finalist, and Leap-2, now in development.',
  image: '/media/og/team.jpg',
  imageAlt: 'The HSM Aries crew with LEAP-One and the German and Thuringian flags on the Mars yard at the ERC 2026 finals',
  path: '/team',
  title: 'Engineering crew',
})

function PrincipalAdvisor({ member, index }: { index: number; member: TeamMember }) {
  return (
    <article className="principal-advisor profile-entry">
      <div className="principal-advisor__portrait" itemScope itemType="https://schema.org/ImageObject">
        <Image alt={member.imageAlt} fill sizes="(max-width: 760px) 100vw, 58vw" src={member.image} />
        <meta content={member.image} itemProp="contentUrl" />
        {member.imageCredit ? <meta content={member.imageCredit} itemProp="creditText" /> : null}
        {member.imageCreditUrl ? <link href={member.imageCreditUrl} itemProp="acquireLicensePage" /> : null}
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <Image alt="Leap-2 Advisor insignia" className="hub-insignia" height={93} src={LEAP_2_INSIGNIA.Advisor} width={58} />
      </div>
      <div className="principal-advisor__copy">
        <small>PRINCIPAL ADVISOR / {String(index + 1).padStart(2, '0')}</small>
        <h3><Link className="member-profile-link" href={`/team/${member.slug}`}>{member.name}</Link></h3>
        <strong>{member.position}</strong>
        <p>{metadataDescription(member.bio, 240)}</p>
        <span className="profile-entry__hint" aria-hidden="true">View profile ↗</span>
      </div>
    </article>
  )
}

export default async function TeamPage() {
  const publicMembers = await getTeam()
  const members = publicMembers.filter((member) => !member.isAlumni)
  const alumni = publicMembers.filter((member) => member.isAlumni)
  const bySlug = new Map(members.map((member) => [member.slug, member]))
  const principalAdvisors = PRINCIPAL_ADVISOR_SLUGS.flatMap((slug) => bySlug.get(slug) ?? [])
  const mentors = MENTOR_SLUGS.flatMap((slug) => bySlug.get(slug) ?? [])
  // Each rover's crew counted from its own roster, so the hub always agrees with the crew pages.
  const leapOneCount = crewHeadcount(leapOneCrew, (slug) => bySlug.has(slug))
  const leapTwoCount = crewHeadcount(leapTwoCrew, (slug) => bySlug.has(slug))
  const crewCount = (crew: typeof leapOneCrew) => crewHeadcount(crew, (slug) => bySlug.has(slug))
  const crews = [
    {
      count: `${String(crewCount(leapOneCrew)).padStart(2, '0')} engineers · 8 departments · ERC 2026 finalist`,
      crew: leapOneCrew,
      eyebrow: 'PROJECT 01 / FLOWN',
      image: '/media/erc-2026-finals-33-team-with-leap-one-and-flags.jpg',
      imageAlt: 'The team gathers around LEAP-One on the Mars yard with the German and Thuringian flags.',
      summary: 'The crew that built LEAP-One and took it to the ERC 2026 finals in Kraków: project command and eight departments.',
    },
    {
      count: `${String(crewCount(leapTwoCrew)).padStart(2, '0')} on the manifest · in development`,
      crew: leapTwoCrew,
      eyebrow: 'Leap-2 / IN DEVELOPMENT',
      image: '/media/erc-2026-finals-hero-leap-2.jpg',
      imageAlt: 'Crew hands adjust the suspension linkage on LEAP-One’s aluminium chassis at the ERC 2026 finals.',
      summary: 'LEAP-One veterans and new engineers, department by department, building the second LEAP rover.',
    },
  ]

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
        '@context': 'https://schema.org', '@type': 'CollectionPage',
        url: absoluteUrl('/team'), name: 'HSM Aries crew and alumni',
        hasPart: crews.map(({ crew }) => ({ '@type': 'CollectionPage', url: absoluteUrl(crew.path), name: `${crew.rover} crew` })),
        mainEntity: {
          '@type': 'ItemList', itemListOrder: 'https://schema.org/ItemListUnordered',
          numberOfItems: publicMembers.length,
          itemListElement: publicMembers.map((member) => ({
            '@type': 'ListItem', url: absoluteUrl(`/team/${member.slug}`), name: member.name,
          })),
        },
      }) }} />
      <section className="crew-hero">
        <Image alt="HSM Aries mission crew at Space Night" fetchPriority="high" fill preload sizes="100vw" src="/media/space-night-team.jpg" />
        <div aria-hidden="true" className="crew-hero__shade" />
        <div className="crew-hero__copy">
          <span>PERSONNEL / HSM ARIES</span>
          <h1>HSM Aries has <em>no passengers.</em></h1>
          <p>The student engineers, 2 principal advisors and 5 mentors of Hochschule Schmalkalden’s rover team. A crew of {leapOneCount} took LEAP-One to the ERC 2026 finals in Kraków — 1st of 124 teams in qualification, 17th of 25 in the finals and 4th in documentation — and {leapTwoCount} are now on the Leap-2 manifest.</p>
        </div>
        <div className="crew-hero__ticker" aria-label="Crew summary" role="group">
          <span>CREW MANIFEST</span>
          <strong>{String(leapOneCount).padStart(2, '0')} LEAP-ONE CREW</strong>
          <i /><strong>{String(leapTwoCount).padStart(2, '0')} Leap-2 CREW</strong>
          <i /><strong>02 PRINCIPAL ADVISORS</strong><i /><strong>05 MENTORS</strong><i /><strong>08 DEPARTMENTS</strong><i /><strong>ERC 2026 FINALS · 17TH OF 25 · 1492.25 PTS</strong>
        </div>
      </section>

      <nav aria-label="Crew directory" className="crew-directory">
        <div className="crew-directory__intro">
          <span>01 / CREW DIRECTORY</span>
          <p>Student-led. Backed by experience.<br />Meet the people behind each rover.</p>
        </div>
        <div className="crew-directory__links">
          <a href="#principal-advisors">Principal advisors <span aria-hidden="true">↘</span></a>
          <a href="#mentor-council">Mentor council <span aria-hidden="true">↘</span></a>
          <Link href={leapOneCrew.path}>LEAP-One crew <span aria-hidden="true">→</span></Link>
          <Link href={leapTwoCrew.path}>Leap-2 crew <span aria-hidden="true">→</span></Link>
          {alumni.length ? <a href="#alumni">Alumni <span aria-hidden="true">↘</span></a> : null}
        </div>
      </nav>

      <section className="roster-guidance" id="principal-advisors">
        <header className="section-command">
          <div><span>02 / PRINCIPAL ADVISORS</span><i /></div>
          <h2>The two people<br />guiding the programme.</h2>
          <p>A faculty advisor at Hochschule Schmalkalden and an industry advisor from precision manufacturing anchor the programme.</p>
        </header>
        <div className="principal-advisors">
          {principalAdvisors.map((member, index) => <PrincipalAdvisor index={index} key={member.slug} member={member} />)}
        </div>
      </section>

      <section className="mentor-council" id="mentor-council">
        <header><span>03 / MENTOR COUNCIL</span><h2>Specialist guidance<br />across the programme.</h2></header>
        <div className="mentor-council__grid">
          {mentors.map((member, index) => (
            <article className={`mentor-profile profile-entry mentor-profile--${teamPortrait(member).key}`} key={member.slug}>
              <div>
                <Image alt={member.imageAlt} fill sizes="(max-width: 600px) 50vw, 44vw" src={member.image} />
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <Image alt="Leap-2 Mentor insignia" className="hub-insignia" height={70} src={LEAP_2_INSIGNIA.Mentor} width={44} />
              </div>
              <h3><Link className="member-profile-link" href={`/team/${member.slug}`}>{member.name}</Link></h3>
              <p>{member.position}</p>
              <span className="profile-entry__hint" aria-hidden="true">View profile ↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="rover-crews" id="rover-crews">
        <header className="section-command">
          <div><span>04 / ROVER CREWS</span><i /></div>
          <h2>One programme.<br />Two rovers.</h2>
          <p>Each LEAP rover has its own crew manifest. Much of the LEAP-One crew carries over to Leap-2, joined by new engineers.</p>
        </header>
        <div className="rover-crews__grid">
          {crews.map(({ count, crew, eyebrow, image, imageAlt, summary }) => (
            <Link className="rover-crew-card" href={crew.path} key={crew.path}>
              <div className="rover-crew-card__media">
                <Image alt={imageAlt} fill sizes="(max-width: 820px) 100vw, 50vw" src={image} />
              </div>
              <div className="rover-crew-card__copy">
                <span>{eyebrow}</span>
                <h3>{crew.rover} crew</h3>
                <p>{summary}</p>
                <small>{count}</small>
                <em>View crew <span aria-hidden="true">→</span></em>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {alumni.length > 0 ? <section className="additional-crew alumni-crew" id="alumni" aria-labelledby="alumni-heading">
        <header>
          <span>ARIES ALUMNI</span>
          <h2 id="alumni-heading">Part of every mission that follows.</h2>
          <p>The people who helped build Aries. Explore their contributions, research and the work they leave with the team.</p>
        </header>
        <div className="department-manifest__members">
          {alumni.map((member) => <RosterPerson key={member.slug} member={member} role={`Alumni · ${member.position}`} />)}
        </div>
      </section> : null}

      <PartnersBand />
      <section className="mission-cta">
        <span>OPEN CALL / ALL SEMESTERS + DISCIPLINES</span><h2>Your name belongs<br />on the next manifest.</h2>
        <p>Code in ROS 2, machine aluminium, design high-current PCBs, run science experiments or build partner relationships—there is a mission role for you.</p>
        <div>
          <MagneticLink className="button button--solid" href="/join">Join the crew</MagneticLink>
          <MagneticLink className="button button--outline" href="/partner">Partner with Aries</MagneticLink>
        </div>
      </section>
    </PageShell>
  )
}
