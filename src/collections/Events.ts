import type { CollectionConfig } from 'payload'

import { editors, publicOrEditor } from '../access/roles'
import { slugField } from './fields/slug'

/**
 * Talks, demos, workshops and competitions shown on /events and, when partner logos travel with
 * the rover, on /partner. Rows here are overlaid on the code list in src/lib/events.ts by slug:
 * a row with the same slug replaces the code entry, and an unticked "Show on the website" hides it.
 */
export const Events: CollectionConfig = {
  slug: 'events',
  labels: {
    singular: 'Event',
    plural: 'Events',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'startsAt', 'kind', 'status', 'isPublic'],
    description:
      'Upcoming and past events. Past events stay on the page as a record; add the measured attendance once an event is over.',
    listSearchableFields: ['title', 'slug', 'location'],
  },
  access: {
    read: publicOrEditor(),
    create: editors,
    update: editors,
    delete: editors,
  },
  defaultSort: 'startsAt',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 160,
    },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'talk',
          options: [
            { label: 'Competition', value: 'competition' },
            { label: 'Live demo', value: 'demo' },
            { label: 'Talk or presentation', value: 'talk' },
            { label: 'Workshop', value: 'workshop' },
            { label: 'Exhibition', value: 'exhibition' },
            { label: 'Industry visit (trade fair, company)', value: 'visit' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'confirmed',
          options: [
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Registered (competition entry sent)', value: 'registered' },
            { label: 'Planned (not registered yet)', value: 'planned' },
          ],
          admin: {
            width: '50%',
            description: 'Shown on upcoming events. Use "Planned" until the entry is actually sent.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          required: true,
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd MMM yyyy, HH:mm' },
            description: 'Also the sort order. If the date is not fixed yet, pick a likely one and fill in "Date note".',
          },
        },
        {
          name: 'endsAt',
          type: 'date',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd MMM yyyy, HH:mm' },
            description: 'For events over several days.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'showTime',
          type: 'checkbox',
          defaultValue: false,
          label: 'Show the start time',
          admin: { width: '50%' },
        },
        {
          name: 'dateNote',
          type: 'text',
          maxLength: 80,
          admin: {
            width: '50%',
            description:
              'Shown instead of the date while it is not fixed, e.g. "December 2026 · dates to be announced". Leave empty once the date is fixed.',
          },
        },
      ],
    },
    {
      name: 'location',
      type: 'text',
      maxLength: 160,
    },
    {
      name: 'summary',
      type: 'textarea',
      maxLength: 600,
    },
    {
      name: 'attendance',
      type: 'text',
      maxLength: 40,
      admin: {
        description: 'Past events only, and only a counted number (e.g. "50+"), never an estimate.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'link',
          type: 'text',
          maxLength: 300,
          admin: { width: '50%', description: 'Event website or a news story path such as /news/…' },
        },
        {
          name: 'linkLabel',
          type: 'text',
          maxLength: 60,
          admin: { width: '50%', description: 'Defaults to "Event website" or "Read the story".' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'openToPublic',
          type: 'checkbox',
          defaultValue: false,
          label: 'Open to visitors outside the team',
          admin: { width: '50%' },
        },
        {
          name: 'registrationUrl',
          type: 'text',
          maxLength: 300,
          admin: {
            width: '50%',
            description: 'Sign-up link for open events. Empty: visitors register by email with the team contact.',
          },
        },
      ],
    },
    {
      name: 'partnerVisibility',
      type: 'checkbox',
      defaultValue: false,
      label: 'Partner logos are seen here (rover, stand or team clothing)',
      admin: {
        position: 'sidebar',
        description: 'Upcoming events with this ticked are listed on the partner page.',
      },
    },
    {
      name: 'isPublic',
      type: 'checkbox',
      defaultValue: true,
      label: 'Show on the website',
      admin: { position: 'sidebar' },
    },
  ],
}
