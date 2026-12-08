/**
 * The ERC 2026 result as the site states it. Team decision 2026-12-08: qualification and finals are two separate
 * rankings and are always named separately — never "17/124", which mixes the finals place with the registration field.
 * Facts and caveats: knowledge/site-content-rules.md and knowledge/erc-2026/hsm-aries-result.md.
 */
export const ERC_QUALIFICATION = { field: 124, max: '250', points: '239.75', rank: '1st' } as const
export const ERC_FINALS = { field: 25, max: '3000', points: '1492.25', rank: '17th' } as const

/** The one standard line, for prose and fact lists. */
export const ERC_RESULT_LINE = `${ERC_QUALIFICATION.rank} of ${ERC_QUALIFICATION.field} teams in ERC 2026 qualification (${ERC_QUALIFICATION.points}/${ERC_QUALIFICATION.max}) · ${ERC_FINALS.rank} of ${ERC_FINALS.field} in the finals (${ERC_FINALS.points}/${ERC_FINALS.max})`

/** Compact stats: value + label, for stat strips. */
export const ERC_QUALIFICATION_STAT = { label: 'Qualification', value: `${ERC_QUALIFICATION.rank}/${ERC_QUALIFICATION.field}` }
export const ERC_FINALS_STAT = { label: 'Finals', value: `${ERC_FINALS.rank}/${ERC_FINALS.field}` }
