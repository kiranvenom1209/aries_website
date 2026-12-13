/**
 * Who serves where, per rover. Profiles (name, portrait, bio) come from the CMS via `getTeam()`; this file only
 * says which profile appears in which crew, department and role.
 *
 * Roster order, leads and ranks are facts owned by the team — do not reorder or re-rank here.
 * Role strings are the engineer's actual title (fallbackTeam.position, shortened), never the department name.
 */

/**
 * primary: rank insignia is shown at this listing. lead: leads this department (the role string carries it on the page).
 * name: for someone with no profile yet. They are shown as a name-only tile (initials, no link). Use the slug their
 * CMS profile will get (the name in lowercase, words joined by hyphens): once that profile exists, the tile becomes a
 * full portrait card linking to /team/<slug> with no code change.
 * image: portrait for a name-only entry (a published profile's own portrait always wins).
 */
export type CrewEntry = {
  image?: string
  lead?: boolean
  name?: string
  primary?: boolean
  /** Crews with their own insignia (Leap-2): the rank shown at this listing. Set by the team, never inferred. */
  rank?: CrewRank
  role: string
  slug: string
}

/** Ranks with Leap-2 insignia. LEAP-One ranks still come from each profile (`TeamMember.rank`). */
export type CrewRank = 'Advisor' | 'Captain' | 'Chief of Mission Control' | 'Commander' | 'Mentor'

/** A subsystem inside a department, e.g. Drill under Mechanical. Shown as its own block within the department. */
export type CrewSubsystem = {
  code: string
  label: string
  members: CrewEntry[]
  /** Shown under the subsystem, e.g. while crew assignments are still open. */
  note?: string
}

export type CrewDepartment = {
  badge: string
  badgeAlt: string
  code: string
  label: string
  members: CrewEntry[]
  /** ERC result line for the department; LEAP-One only. */
  record?: string
  subsystems?: CrewSubsystem[]
}

export type Crew = {
  /** ranks: insignia shown with the project commander, in order (crews with `insignia` only). */
  commander: { label: string; ranks?: CrewRank[]; role: string; slug: string }
  departments: CrewDepartment[]
  /**
   * The crew's own rank insignia. When set, a badge is shown only where an entry carries `rank` (and is `primary`);
   * profile ranks are ignored on this crew's page. Without it, the profile's rank insignia is shown at primary posts.
   */
  insignia?: Record<CrewRank, string>
  /** Page path, e.g. /team/leap-one. */
  path: string
  /** Rover name exactly as written in prose: `LEAP-One`, `Leap-2`. */
  rover: string
}

/** Programme-wide guidance, shown on the /team hub — they advise both rovers. */
export const PRINCIPAL_ADVISOR_SLUGS = ['prof-dr-ing-frank-schrodel', 'alexander-kolbai']
export const MENTOR_SLUGS = [
  'swaraj-tendulkar',
  'kk-achari',
  'venkata-prashanth-uppalapati',
  'niranjan-ramesha',
  'nikhil-meduri',
]

const COMMANDER_SLUG = 'harsha-vardhan-raju-gottimukkala'

export const leapOneCrew: Crew = {
  commander: { label: 'LEAP-ONE PROJECT COMMANDER', role: 'Team Lead LEAP-One', slug: COMMANDER_SLUG },
  path: '/team/leap-one',
  rover: 'LEAP-One',
  departments: [
    {
      badge: '/media/l1-mech-crop.png',
      badgeAlt: 'Mechanical & Drivetrain badge',
      code: 'MECH',
      label: 'Mechanical & Drivetrain',
      members: [
        { primary: true, role: 'Mechanical Lead', slug: 'brahama-teja-naroju' },
        { role: 'Mechanical Engineer', slug: 'shreyas-patel' },
        { role: 'Mechanical & Drill Specialist', slug: 'naveen-kumar-shivakumar' },
        { role: 'Mechanical & Manipulator Specialist', slug: 'rahul-kamatagi' },
      ],
      record: 'ERC 2026 · mass −22 / 200, the only negative score in the field',
    },
    {
      badge: '/media/l1-electric-crop.png',
      badgeAlt: 'Electrical & Power Systems badge',
      code: 'ELEC',
      label: 'Electrical & Power Systems',
      members: [
        { primary: true, role: 'Electrical Lead', slug: 'ayan-akbar-ali' },
        { role: 'Electrical & Teleoperation Engineer', slug: 'mohammad-abdulaziz' },
        { role: 'Electrical & Power Systems Engineer', slug: 'yash-lohar' },
        { role: 'Electrical Hardware Specialist', slug: 'md-bashar' },
        { role: 'Electrical Engineer', slug: 'tony-mathew' },
        { role: 'Embedded Software Engineer', slug: 'shivansh-mehta' },
      ],
    },
    {
      badge: '/media/l1-software-crop.png',
      badgeAlt: 'Software & Autonomy badge',
      code: 'SOFT',
      label: 'Software & Autonomy',
      members: [
        { primary: true, role: 'Software Lead', slug: 'omar-abdelrady' },
        { role: 'Software Engineer', slug: 'vighnesh-madhav-deshmukh' },
        { role: 'Team Lead LEAP-One', slug: COMMANDER_SLUG },
        { role: 'Software Engineer', slug: 'rahul-khandait' },
        { role: 'Software & Perception Engineer', slug: 'mukul-bimbra' },
        { role: 'Software & Navigation Engineer', slug: 'priyam-bhatnagar' },
      ],
      record: 'ERC 2026 · traverse 43 / 340 · exploration 123 / 340',
    },
    {
      badge: '/media/l1-comm-crop.png',
      badgeAlt: 'Communications & RF badge',
      code: 'COMM',
      label: 'Communications & RF',
      members: [{ primary: true, role: 'Communication Lead', slug: 'vighnesh-madhav-deshmukh' }],
    },
    {
      badge: '/media/l1-drill-arm-crop.png',
      badgeAlt: 'Drill & Manipulator badge',
      code: 'DRILL',
      label: 'Drill & Manipulator',
      members: [
        { primary: true, role: 'Manipulator Lead', slug: 'brahama-teja-naroju' },
        { role: 'Mechanical & Manipulator Specialist', slug: 'rahul-kamatagi' },
        { lead: true, role: 'Drill Lead', slug: 'danny-sneham' },
        { role: 'Mechanical & Drill Specialist', slug: 'naveen-kumar-shivakumar' },
      ],
      record: 'ERC 2026 · maintenance 66 / 340 · probing 12 / 240',
    },
    {
      badge: '/media/aquila-leapone.png',
      badgeAlt: 'Astroflight (AQUILA UAV) badge',
      code: 'ASTRO',
      label: 'Astroflight (AQUILA UAV)',
      members: [
        { primary: true, role: 'Drone Lead', slug: 'rahul-khandait' },
        { role: 'Software Lead', slug: 'omar-abdelrady' },
        { role: 'Drone Software Engineer', slug: 'anish-paul' },
        { role: 'UAV Systems Engineer', slug: 'harsh-mistry' },
      ],
      record: 'Developed with HSM Zenith, HSM’s aeronautical division · ERC 2026 navigation droning 265 / 300, 6th of 25',
    },
    {
      badge: '/media/l1-science-crop.png',
      badgeAlt: 'Scientific Payload badge',
      code: 'SCI',
      label: 'Scientific Payload',
      members: [
        { lead: true, primary: true, role: 'Scientific Payload Lead', slug: 'anantha-pathmanabhan' },
        { role: 'Team Lead LEAP-One', slug: COMMANDER_SLUG },
        { role: 'Scientific Payload Specialist', slug: 'ashwin-dinesh-ayinipully' },
      ],
      record: 'ERC 2026 · AstroBio 215 / 300 · surface & deep sampling 197 / 440',
    },
    {
      badge: '/media/l1_mro-1.png',
      badgeAlt: 'Mission Resources & Outreach badge',
      code: 'MRO',
      label: 'Mission Resources & Outreach',
      members: [
        { primary: true, role: 'MRO Lead', slug: 'reeba-biju' },
        { role: 'Team Lead LEAP-One', slug: COMMANDER_SLUG },
      ],
      record: 'ERC 2026 · documentation 364.25 / 400, 4th of 25 · presentation 229 / 300',
    },
  ],
}


/** Leap-2 rank insignia (team artwork, 2026-12-09). Advisor and Mentor are also shown on the /team hub. */
export const LEAP_2_INSIGNIA: Record<CrewRank, string> = {
  Advisor: '/media/leap-2-rank-advisor.png',
  Captain: '/media/leap-2-rank-captain.png',
  'Chief of Mission Control': '/media/leap-2-rank-chief-of-mission-control.png',
  Commander: '/media/leap-2-rank-commander.png',
  Mentor: '/media/leap-2-rank-mentor.png',
}

/**
 * Leap-2 department patch (team artwork, 2026-12-09). The path is written out in full: the responsive-image script
 * only finds literal /media/ paths.
 */
const leapTwoBadge = (badge: string, label: string) => ({ badge, badgeAlt: `Leap-2 ${label} badge` })

/**
 * Leap-2 roster as given by the team. Members without a profile yet carry `name` (see CrewEntry). Their role is
 * "Crew member" until the team gives each a title. Add members to each department's `members` list as they join.
 */
// image: a portrait prepared from the team's photo (cropped 4:5, metadata stripped), e.g. /media/leap2-crew-<slug>.jpg.
const crewMember = (name: string, slug: string, image?: string): CrewEntry => ({ image, name, role: 'Crew member', slug })
const VISHNU = crewMember('Vishnu Vardhan Muniganti', 'vishnu-vardhan-muniganti', '/media/leap2-crew-vishnu-vardhan-muniganti.jpg')
const ANUSHKA = crewMember('Anushka Rajoria', 'anushka-rajoria', '/media/leap2-crew-anushka-rajoria.jpg')

export const leapTwoCrew: Crew = {
  // Ranks as set by the team on 2026-12-13: Harsha Commander and, for now, Chief of Mission Control; Brahama Teja
  // Mentor; Ayan, Priyam, Vighnesh and Rahul Captain.
  commander: { label: 'Leap-2 PROJECT COMMANDER', ranks: ['Commander', 'Chief of Mission Control'], role: 'Team Lead Leap-2', slug: COMMANDER_SLUG },
  insignia: LEAP_2_INSIGNIA,
  path: '/team/leap-2',
  rover: 'Leap-2',
  departments: [
    {
      ...leapTwoBadge('/media/leap-2-mechanical-drivetrain.png', 'Mechanical & Drivetrain'),
      code: 'MECH',
      label: 'Mechanical & Drivetrain',
      members: [
        { primary: true, rank: 'Mentor', role: 'Mechanical Lead (Mentor)', slug: 'brahama-teja-naroju' },
        crewMember('Ujjawal Agarwal', 'ujjawal-agarwal', '/media/leap2-crew-ujjawal-agarwal.jpg'),
        crewMember('Abhishek Gandhe', 'abhishek-gandhe', '/media/leap2-crew-abhishek-gandhe.jpg'),
        crewMember('Ana Clara Maia Felippe', 'ana-clara-maia-felippe', '/media/leap2-crew-ana-clara-maia-felippe.jpg'),
        crewMember('Yashraj Vijay Sharma', 'yashraj-vijay-sharma', '/media/leap2-crew-yashraj-vijay-sharma.jpg'),
        crewMember('Nirmit Amit Jasani', 'nirmit-amit-jasani', '/media/leap2-crew-nirmit-amit-jasani.jpg'),
        crewMember('Sarveshwar Thirukkattupalli Mageshkumar', 'sarveshwar-thirukkattupalli-mageshkumar', '/media/leap2-crew-sarveshwar-thirukkattupalli-mageshkumar.jpg'),
        ANUSHKA,
      ],
      // Drill and Manipulator will become subsystems of Mechanical once the team assigns members to them. To show
      // them, add here:
      //   subsystems: [
      //     { code: 'MANIP', label: 'Manipulator', members: [{ role: 'Manipulator Lead', slug: 'brahama-teja-naroju' }] },
      //     { code: 'DRILL', label: 'Drill', members: [{ lead: true, role: 'Drill Lead', slug: 'danny-sneham' }] },
      //   ],
    },
    {
      ...leapTwoBadge('/media/leap-2-electrical-power-systems.png', 'Electrical & Power Systems'),
      code: 'ELEC',
      label: 'Electrical & Power Systems',
      members: [
        { primary: true, rank: 'Captain', role: 'Electrical Lead', slug: 'ayan-akbar-ali' },
        crewMember('Mikhail Kuznetsov', 'mikhail-kuznetsov', '/media/leap2-crew-mikhail-kuznetsov.jpg'),
        crewMember('Kingshuk Maji', 'kingshuk-maji', '/media/leap2-crew-kingshuk-maji.jpg'),
        crewMember('Vedant Vinayak Sapre', 'vedant-vinayak-sapre', '/media/leap2-crew-vedant-vinayak-sapre.jpg'),
        crewMember('Nimish Naik', 'nimish-naik', '/media/leap2-crew-nimish-naik.jpg'),
        crewMember('Ajay Thapaliya', 'ajay-thapaliya', '/media/leap2-crew-ajay-thapaliya.jpg'),
        VISHNU,
        { role: 'Electrical & Power Systems Engineer', slug: 'yash-lohar' },
        { role: 'Electrical & Teleoperation Engineer', slug: 'mohammad-abdulaziz' },
        { role: 'Electrical Engineer', slug: 'tony-mathew' },
      ],
    },
    {
      ...leapTwoBadge('/media/leap-2-software-autonomy.png', 'Software & Autonomy'),
      code: 'SOFT',
      label: 'Software & Autonomy',
      members: [
        { lead: true, primary: true, rank: 'Captain', role: 'Software Lead', slug: 'priyam-bhatnagar' },
        { role: 'Software & Perception Engineer', slug: 'mukul-bimbra' },
        { role: 'Software Engineer', slug: 'vighnesh-madhav-deshmukh' },
        { role: 'Drone Software Engineer', slug: 'anish-paul' },
        crewMember('Preksha Dankhara', 'preksha-dankhara', '/media/leap2-crew-preksha-dankhara.jpg'),
        crewMember('Aayush Desai', 'aayush-desai', '/media/leap2-crew-aayush-desai.jpg'),
        crewMember('Hamid Azim Shah', 'hamid-azim-shah', '/media/leap2-crew-hamid-azim-shah.jpg'),
        crewMember('Ayaan Afridi', 'ayaan-afridi', '/media/leap2-crew-ayaan-afridi.jpg'),
        crewMember('Aditya Shrivastava', 'aditya-shrivastava', '/media/leap2-crew-aditya-shrivastava.jpg'),
        crewMember('Md Bashar', 'md-bashar'),
      ],
    },
    {
      ...leapTwoBadge('/media/leap-2-communications-rf.png', 'Communications & RF'),
      code: 'COMM',
      label: 'Communications & RF',
      members: [
        { primary: true, rank: 'Captain', role: 'Communication Lead', slug: 'vighnesh-madhav-deshmukh' },
        VISHNU,
      ],
    },
    {
      ...leapTwoBadge('/media/leap-2-astroflight-uav.png', 'Astroflight (UAV)'),
      code: 'ASTRO',
      label: 'Astroflight (UAV)',
      members: [
        { primary: true, rank: 'Captain', role: 'Drone Lead', slug: 'rahul-khandait' },
        { role: 'UAV Systems Engineer', slug: 'harsh-mistry' },
        { role: 'Drone Software Engineer', slug: 'anish-paul' },
      ],
    },
    {
      ...leapTwoBadge('/media/leap-2-scientific-payload.png', 'Scientific Payload'),
      code: 'SCI',
      label: 'Scientific Payload',
      // No lead named yet for Leap-2.
      members: [
        { role: 'Scientific Payload Specialist', slug: 'ashwin-dinesh-ayinipully' },
        crewMember('Anurag', 'anurag', '/media/leap2-crew-anurag.jpg'),
        ANUSHKA,
        VISHNU,
      ],
    },
    {
      ...leapTwoBadge('/media/leap-2-mission-resources-outreach.png', 'Mission Resources & Outreach'),
      code: 'MRO',
      label: 'Mission Resources & Outreach',
      members: [{ primary: true, rank: 'Commander', role: 'MRO Lead', slug: COMMANDER_SLUG }],
    },
  ],
}

export const CREWS = [leapOneCrew, leapTwoCrew]

/** A department's entries including those of its subsystems. */
export const departmentEntries = (department: CrewDepartment) => [
  ...department.members,
  ...(department.subsystems ?? []).flatMap((subsystem) => subsystem.members),
]

/** Every slug a crew page lists: commander plus department and subsystem members, once each, in page order. */
export const crewSlugs = (crew: Crew) => [
  ...new Set([crew.commander.slug, ...crew.departments.flatMap((department) => departmentEntries(department).map((entry) => entry.slug))]),
]

/** Headcount as the page shows it: people with a public profile plus name-only entries, each once. */
export const crewHeadcount = (crew: Crew, hasProfile: (slug: string) => boolean) => {
  const named = new Set(crew.departments.flatMap((department) => departmentEntries(department).filter((entry) => entry.name).map((entry) => entry.slug)))
  return crewSlugs(crew).filter((slug) => hasProfile(slug) || named.has(slug)).length
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
/** "seven" for 7, for copy that names the department count. */
export const numberWord = (value: number) => NUMBER_WORDS[value] ?? String(value)

/** URL segments under /team that belong to crew pages and therefore can never be a profile slug. */
export const RESERVED_TEAM_SLUGS = CREWS.map((crew) => crew.path.split('/').pop() as string)
