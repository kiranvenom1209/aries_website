/**
 * Reach figures for the partner page (and the partner dossier). Team rule 2026-12-08: publish only measured
 * numbers, never estimates. A figure appears on the site only once it has both a `value` and a `measuredOn`
 * date; until then it stays here as a checklist of what to collect.
 *
 * Fill in as e.g. `value: '1,240', measuredOn: 'Dec 2026'`. Re-measure before each partner round.
 */
export type ReachFigure = {
  label: string
  measuredOn: string | null
  /** Where the number comes from, shown under it so partners can see it is measured. */
  source: string
  value: string | null
}

export const REACH: ReachFigure[] = [
  { label: 'LinkedIn followers', measuredOn: null, source: 'LinkedIn page analytics', value: null },
  { label: 'Average LinkedIn post impressions', measuredOn: null, source: 'LinkedIn page analytics', value: null },
  { label: 'Instagram followers', measuredOn: null, source: 'Instagram insights', value: null },
  { label: 'Average Instagram views', measuredOn: null, source: 'Instagram insights', value: null },
  { label: 'Website visitors per month', measuredOn: null, source: 'Website analytics', value: null },
  { label: 'Space Night visitors', measuredOn: null, source: 'Event count', value: null },
  // Only a figure the ERC organisers publish themselves; never our own estimate of the crowd or the stream.
  { label: 'ERC on-site or livestream audience', measuredOn: null, source: 'Published by the ERC organisers', value: null },
]

// Events where partner logos are seen come from src/lib/events.ts (`partnerVisibility`), not from here.

export const measuredReach = REACH.filter((figure) => figure.value && figure.measuredOn)
