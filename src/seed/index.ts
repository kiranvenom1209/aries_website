import { access } from 'node:fs/promises'
import path from 'node:path'

import type { Payload } from 'payload'

import { fallbackEvents } from '../lib/events'
import { fallbackTeam } from '../lib/fallbackTeam'
import { sponsorNames } from '../lib/sponsorNames'
import { downloadSeed, gallerySeed, mediaSeed, newsSeed, sponsorSeed } from './news'

type SeedCollection = 'media' | 'news' | 'gallery' | 'downloads' | 'team' | 'sponsors' | 'events'
type SeedID = number | string

type SeedDocument = {
  filename?: string | null
  id: SeedID
  name?: string | null
  slug?: string | null
}

type SeedPayloadAPI = {
  create(args: {
    collection: SeedCollection
    data: Record<string, unknown>
    draft?: boolean
    filePath?: string
    overrideAccess: true
  }): Promise<SeedDocument>
  find(args: {
    collection: SeedCollection
    depth: 0
    limit: number
    overrideAccess: true
    where: Record<string, unknown>
  }): Promise<{ docs: SeedDocument[] }>
  logger: {
    info(message: string): void
  }
  update(args: {
    collection: SeedCollection
    data: Record<string, unknown>
    draft?: boolean
    id: SeedID
    overrideAccess: true
  }): Promise<SeedDocument>
}

export const plainTextRichText = (value: string) => ({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: value,
            type: 'text',
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        type: 'paragraph',
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
})

const findOne = async (
  payload: SeedPayloadAPI,
  collection: SeedCollection,
  field: 'filename' | 'slug',
  value: string,
) => {
  const result = await payload.find({
    collection,
    depth: 0,
    limit: 1,
    overrideAccess: true,
    where: {
      [field]: {
        equals: value,
      },
    },
  })

  return result.docs[0]
}

const upsertBySlug = async (
  payload: SeedPayloadAPI,
  collection: Exclude<SeedCollection, 'media'>,
  slug: string,
  data: Record<string, unknown>,
  draft?: boolean,
) => {
  const existing = await findOne(payload, collection, 'slug', slug)

  if (existing) {
    return payload.update({
      collection,
      data,
      draft,
      id: existing.id,
      overrideAccess: true,
    })
  }

  return payload.create({
    collection,
    data,
    draft,
    overrideAccess: true,
  })
}

const upsertSponsor = async (
  payload: SeedPayloadAPI,
  name: string,
  data: Record<string, unknown>,
) => {
  const result = await payload.find({
    collection: 'sponsors',
    depth: 0,
    limit: 100,
    overrideAccess: true,
    where: { name: { in: sponsorNames(name) } },
  })
  // Reuse the current record if both names exist; otherwise rename the legacy one.
  const existing = result.docs.find((doc) => doc.name === name) ?? result.docs[0]

  const record = existing
    ? payload.update({ collection: 'sponsors', data, id: existing.id, overrideAccess: true })
    : payload.create({ collection: 'sponsors', data, overrideAccess: true })
  const saved = await record

  // Retain old records for review, but remove them from public display.
  for (const duplicate of result.docs) {
    if (duplicate.id === saved.id) continue
    await payload.update({
      collection: 'sponsors',
      data: { isActive: false },
      id: duplicate.id,
      overrideAccess: true,
    })
  }
  return saved
}

const publicMediaPath = (filename: string) => {
  const mediaDirectory = path.resolve(process.cwd(), 'public', 'media')
  const filePath = path.resolve(mediaDirectory, filename)

  if (!filePath.startsWith(`${mediaDirectory}${path.sep}`)) {
    throw new Error(`Unsafe seed media path: ${filename}`)
  }

  return filePath
}

/**
 * Idempotently seeds only the curated public content in ./news.ts.
 * Existing records with the same filename or slug are updated in place.
 */
export async function seedPublicContent(payloadInstance: Payload) {
  const payload = payloadInstance as unknown as SeedPayloadAPI
  const mediaIDs = new Map<string, SeedID>()

  payload.logger.info('Seeding curated HSM Aries public media…')

  for (const media of mediaSeed) {
    const filePath = publicMediaPath(media.filename)
    await access(filePath)

    const existing = await findOne(payload, 'media', 'filename', media.filename)
    const record = existing
      ? await payload.update({
          collection: 'media',
          data: { alt: media.alt, isPublic: true },
          id: existing.id,
          overrideAccess: true,
        })
      : await payload.create({
          collection: 'media',
          data: { alt: media.alt, isPublic: true },
          filePath,
          overrideAccess: true,
        })

    mediaIDs.set(media.filename, record.id)
  }

  const mediaID = (filename: string) => {
    const id = mediaIDs.get(filename)
    if (id === undefined) throw new Error(`Missing seeded media: ${filename}`)
    return id
  }

  payload.logger.info('Seeding curated public news stories…')

  for (const article of newsSeed) {
    await upsertBySlug(
      payload,
      'news',
      article.slug,
      {
        _status: 'published',
        author: article.author,
        body: article.body,
        category: article.category,
        excerpt: article.excerpt.length > 360 ? `${article.excerpt.slice(0, 357).trimEnd()}…` : article.excerpt,
        externalVideoUrl: article.externalVideoUrl,
        featured: article.featured,
        featuredImage: mediaID(article.featuredImage),
        ...(article.featuredVideo ? { featuredVideo: mediaID(article.featuredVideo) } : {}),
        ...(article.mediaDeck
          ? {
              mediaDeck: article.mediaDeck.map((item) => ({
                asset: mediaID(item.filename),
                ...(item.caption ? { caption: item.caption } : {}),
              })),
            }
          : {}),
        publishedAt: article.publishedAt,
        slug: article.slug,
        tags: article.tags.map((tag) => ({ tag })),
        title: article.title,
      },
      false,
    )
  }

  payload.logger.info('Seeding public galleries…')

  for (const gallery of gallerySeed) {
    await upsertBySlug(payload, 'gallery', gallery.slug, {
      coverImage: mediaID(gallery.coverImage),
      description: gallery.description,
      eventDate: gallery.eventDate,
      isPublic: gallery.isPublic,
      items: gallery.items.filter((filename) => mediaIDs.has(filename)).map(mediaID),
      location: gallery.location,
      slug: gallery.slug,
      sortOrder: gallery.sortOrder,
      tags: gallery.tags.map((tag) => ({ tag })),
      title: gallery.title,
    })
  }

  payload.logger.info('Seeding approved public brand downloads…')

  for (const download of downloadSeed) {
    await upsertBySlug(payload, 'downloads', download.slug, {
      category: download.category,
      description: download.description,
      file: mediaID(download.file),
      isPublic: download.isPublic,
      publishedAt: download.publishedAt,
      slug: download.slug,
      sortOrder: download.sortOrder,
      title: download.title,
      version: download.version,
    })
  }

  payload.logger.info('Seeding HSM Aries team members and mentors…')

  for (const member of fallbackTeam) {
    // Admin edits and publication state survive repeated bootstraps.
    if (await findOne(payload, 'team', 'slug', member.slug)) continue
    await upsertBySlug(payload, 'team', member.slug, {
      bio: member.bioRichText ?? plainTextRichText(member.bio),
      departments: member.departments ?? [member.discipline],
      discipline: member.discipline,
      isActive: true,
      links: member.links ?? {},
      name: member.name,
      portrait: null,
      portraitPath: member.image,
      portraitCredit: member.imageCredit,
      portraitCreditUrl: member.imageCreditUrl,
      position: member.position,
      rank: member.rank ?? (member.discipline === 'mentors' ? 'Advisor' : 'Crew'),
      slug: member.slug,
      sortOrder: member.sortOrder,
    })
  }

  payload.logger.info('Seeding HSM Aries partners…')

  for (const sponsor of sponsorSeed) {
    await upsertSponsor(payload, sponsor.name, {
      description: `${sponsor.name} supports the HSM Aries engineering programme.`,
      isActive: true,
      logo: mediaID(sponsor.logo),
      name: sponsor.name,
      sortOrder: sponsor.sortOrder,
      tier: sponsor.tier,
      ...('website' in sponsor ? { website: sponsor.website } : {}),
    })
  }

  payload.logger.info('Seeding events…')

  for (const event of fallbackEvents) {
    // Created once; dates, attendance and visibility edited in Mission Control survive repeated bootstraps.
    if (await findOne(payload, 'events', 'slug', event.slug)) continue
    await upsertBySlug(payload, 'events', event.slug, {
      ...event,
      isPublic: true,
      openToPublic: event.openToPublic ?? false,
      partnerVisibility: event.partnerVisibility ?? false,
      showTime: event.showTime ?? false,
    })
  }

  payload.logger.info(
    `Seed complete: ${mediaSeed.length} media, ${newsSeed.length} news, ${gallerySeed.length} galleries, ${downloadSeed.length} downloads, ${fallbackTeam.length} active team members, ${sponsorSeed.length} partners and ${fallbackEvents.length} events.`,
  )
}

export { downloadSeed, gallerySeed, mediaSeed, newsSeed, sponsorSeed } from './news'
