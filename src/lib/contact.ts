import { SITE_EMAIL } from './seo'

/**
 * The one named person who owns the team inbox and answers partners, press and general enquiries
 * (team decision 2026-12-08). Change the person, phone or mailbox here; every page reads it from this object.
 * The mailbox stays the team Gmail until partner@hsmaries.space exists on the domain's mail host.
 */
export const TEAM_CONTACT = {
  email: SITE_EMAIL,
  image: '/media/2-e1776807359413.jpg',
  name: 'Harsha Gottimukkala',
  phone: '+49 15510 640352',
  phoneHref: 'tel:+4915510640352',
  replyPromise: 'Replies within 2 working days',
  role: 'Team Lead, Leap-2',
} as const
