import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { type Crew, type CrewEntry, type CrewRank, departmentEntries } from '@/lib/crews'
import { metadataDescription } from '@/lib/seo'
import type { TeamMember } from '@/lib/team'
import { teamPortrait } from '@/lib/teamPortrait'

export type Insignia = { alt: string; src: string }

/** The crew's own insignia for a rank (Leap-2), or null when the crew has none or no rank is given. */
export const crewInsignia = (crew: Crew, rank: CrewRank | undefined): Insignia | null =>
  crew.insignia && rank ? { alt: `${crew.rover} ${rank} insignia`, src: crew.insignia[rank] } : null

// One tile per listing. Rank insignia at the primary post only; a repeat listing carries an
// "Also …" chip pointing back to the earlier department instead of a second full card.
// insignia: the crew's own badge for this listing; it replaces the profile's rank badge (null = none).
export function RosterPerson({
  also = [],
  insignia,
  member,
  role,
  showBadge = false,
}: {
  also?: string[]
  insignia?: Insignia | null
  member: TeamMember
  role: string
  showBadge?: boolean
}) {
  const { key: portraitKey, zoom } = teamPortrait(member)
  const badge = insignia !== undefined ? insignia : member.rankBadge ? { alt: `${member.rank ?? 'Leadership'} rank insignia`, src: member.rankBadge } : null
  return (
    <article className={`roster-person profile-entry roster-person--${portraitKey}`}>
      <div className="roster-person__portrait">
        <Image alt={`${member.name} — ${role}`} fill sizes={`(max-width: 820px) ${Math.ceil(50 * zoom)}vw, ${Math.ceil(200 * zoom)}px`} src={member.image} />
        {showBadge && badge ? <Image alt={badge.alt} className="roster-person__rank" height={97} src={badge.src} width={58} /> : null}
      </div>
      <div className="roster-person__copy">
        <h4><Link className="member-profile-link" href={`/team/${member.slug}`}>{member.name}</Link></h4>
        <p>{role}</p>
        <span className="profile-entry__hint" aria-hidden="true">View profile ↗</span>
        {also.length > 0 ? <span className="roster-person__also">Also {also.join(' · ')}</span> : null}
      </div>
    </article>
  )
}

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).map((part) => part[0]).filter((_, index, all) => index === 0 || index === all.length - 1).join('').toUpperCase()

// Someone on the manifest whose profile is not published yet: their photo (or initials) and no profile link.
export function PendingRosterPerson({ also = [], image, name, role }: { also?: string[]; image?: string; name: string; role: string }) {
  return (
    <article className={image ? 'roster-person roster-person--unlinked' : 'roster-person roster-person--pending'}>
      {image ? (
        <div className="roster-person__portrait">
          <Image alt={`${name} — ${role}`} fill sizes="(max-width: 820px) 50vw, 200px" src={image} />
        </div>
      ) : (
        <div aria-hidden="true" className="roster-person__portrait">
          <span className="roster-person__initials">{initials(name)}</span>
        </div>
      )}
      <div className="roster-person__copy">
        <h4>{name}</h4>
        <p>{role}</p>
        {also.length > 0 ? <span className="roster-person__also">Also {also.join(' · ')}</span> : null}
      </div>
    </article>
  )
}

export function CommandProfile({ crew, member, number }: { crew: Crew; member: TeamMember; number: string }) {
  const insignia = crew.insignia ? (crew.commander.ranks ?? []).flatMap((rank) => crewInsignia(crew, rank) ?? []) : null
  return (
    <section className="mission-command-profile profile-entry" id="project-command">
      <div className="mission-command-profile__portrait">
        <Image alt={member.imageAlt} fill sizes="(max-width: 760px) 100vw, 45vw" src={member.image} />
        {insignia ? (
          <div className="mission-command-profile__insignia">
            {insignia.map((badge) => <Image alt={badge.alt} height={135} key={badge.src} src={badge.src} width={86} />)}
          </div>
        ) : member.rankBadge ? (
          <Image alt="Commander rank insignia" className="mission-command-profile__rank" height={135} src={member.rankBadge} width={86} />
        ) : null}
      </div>
      <div className="mission-command-profile__copy">
        <span>{number} / PROJECT COMMAND</span><small>{crew.commander.label}</small>
        <h2><Link className="member-profile-link" href={`/team/${member.slug}`}>{member.name}</Link></h2><strong>{crew.commander.role}</strong><p>{metadataDescription(member.bio, 280)}</p>
        <span className="profile-entry__hint" aria-hidden="true">View profile ↗</span>
      </div>
    </section>
  )
}

/** Every listing block in page order: each department, then its subsystems. Drives the "Also …" chips. */
type Post = { code: string; members: CrewEntry[] }

export function DepartmentManifests({
  bySlug,
  crew,
  heading,
  intro,
  number,
}: {
  bySlug: Map<string, TeamMember>
  crew: Crew
  heading: ReactNode
  intro: string
  number: string
}) {
  const { departments } = crew
  const posts: Post[] = departments.flatMap((department) => [
    { code: department.code, members: department.members },
    ...(department.subsystems ?? []).map((subsystem) => ({ code: subsystem.code, members: subsystem.members })),
  ])
  // Posts an engineer was already listed under, shown as an "Also …" chip on repeat listings.
  const earlierPosts = (slug: string, post: Post) =>
    posts
      .slice(0, posts.indexOf(post))
      .filter((other) => other.members.some((entry) => entry.slug === slug))
      .map((other) => other.code)

  // A published profile wins; otherwise a name-only entry still appears; anything else is skipped.
  const visible = (entries: CrewEntry[]) => entries.filter((entry) => bySlug.has(entry.slug) || entry.name)

  const tiles = (post: Post) =>
    visible(post.members).map((entry) => {
      const member = bySlug.get(entry.slug)
      const also = earlierPosts(entry.slug, post)
      return member ? (
        <RosterPerson
          also={also}
          insignia={crew.insignia ? crewInsignia(crew, entry.rank) : undefined}
          key={`${post.code}-${entry.slug}`}
          member={member}
          role={entry.role}
          showBadge={entry.primary}
        />
      ) : (
        <PendingRosterPerson also={also} image={entry.image} key={`${post.code}-${entry.slug}`} name={entry.name!} role={entry.role} />
      )
    })

  return (
    <section className="department-manifests" id="departments">
      <header className="section-command">
        <div><span>{number} / DEPARTMENTS</span><i /></div>
        <h2>{heading}</h2>
        <p>{intro}</p>
      </header>

      {departments.map((department, departmentIndex) => {
        const departmentPost = posts.find((post) => post.members === department.members)!
        const crewCount = new Set(visible(departmentEntries(department)).map((entry) => entry.slug)).size

        return (
          <section className="department-manifest" id={`department-${department.code.toLowerCase()}`} key={department.code}>
            <header className="department-manifest__header">
              <span>{number}.{departmentIndex + 1} / {department.code}</span>
              <Image alt={department.badgeAlt} height={92} src={department.badge} width={92} />
              <h3>{department.label}</h3>
              <strong>{String(crewCount).padStart(2, '0')} CREW</strong>
              {department.subsystems?.length ? (
                <em className="department-manifest__record">Subsystems · {department.subsystems.map((subsystem) => subsystem.label).join(' · ')}</em>
              ) : null}
              {department.record ? <em className="department-manifest__record">{department.record}</em> : null}
            </header>
            <div className="department-manifest__body">
              <div className="department-manifest__members">{tiles(departmentPost)}</div>
              {(department.subsystems ?? []).map((subsystem, subsystemIndex) => {
                const post = posts.find((candidate) => candidate.members === subsystem.members)!
                return (
                  <section
                    aria-label={`${subsystem.label} subsystem`}
                    className="department-subsystem"
                    id={`department-${department.code.toLowerCase()}-${subsystem.code.toLowerCase()}`}
                    key={subsystem.code}
                  >
                    <header className="department-subsystem__header">
                      <span>{department.code} · SUBSYSTEM {String(subsystemIndex + 1).padStart(2, '0')} / {subsystem.code}</span>
                      <h4>{subsystem.label}</h4>
                    </header>
                    <div className="department-manifest__members">{tiles(post)}</div>
                    {subsystem.note ? <p className="department-subsystem__note">{subsystem.note}</p> : null}
                  </section>
                )
              })}
            </div>
          </section>
        )
      })}
    </section>
  )
}
