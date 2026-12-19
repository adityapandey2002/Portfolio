export interface FieldDayChapter {
  id: string;
  stepNum: string;
  time: string;
  shortLabel: string;
  location: string;
  title: string;
  summary: string;
  onGround: readonly string[];
  dailyTool: string;
  image: string;
  imageAlt: string;
  accent: string;
}

export interface CadenceRhythm {
  id: string;
  cadence: 'WEEKLY' | 'MONTHLY';
  title: string;
  detail: string;
  outputs: readonly string[];
  accent: string;
}

export const FIELD_DAY_CHAPTERS: readonly FieldDayChapter[] = [
  {
    id: 'morning-transit',
    stepNum: '01',
    time: '07:00 AM',
    shortLabel: 'Block Transit',
    location: 'Araria HQ → Assigned Block',
    title: 'Early departure along rural link roads',
    summary:
      'Heading out from Araria HQ toward assigned blocks such as Forbesganj, Raniganj, Jokihat, or Palasi — carrying the day’s VHSND roster, facility checklists, and offline ODK forms before mobile connectivity drops.',
    onGround: [
      'Confirm session sites with Block Community Mobilizer (BCM)',
      'Verify offline ODK Collect & M-ASHA forms are cached',
      'Review prior visit pending action items for the target cluster',
    ],
    dailyTool: 'Offline Visit Plan & ODK Checklist',
    image: '/images/field-day/01-morning-transit.jpg',
    imageAlt: 'Early morning rural road through green paddy fields in North Bihar heading to a village health centre',
    accent: 'var(--v3-accent)',
  },
  {
    id: 'vhsnd-session',
    stepNum: '02',
    time: '09:30 AM',
    shortLabel: 'VHSND Outreach',
    location: 'Anganwadi / Village Level',
    title: 'Standing beside ASHAs & ANMs at VHSND',
    summary:
      'Supporting frontline health workers during Village Health, Sanitation & Nutrition Day — observing antenatal screening, High-Risk Pregnancy (HRP) line-listing, immunization tracking, and solving M-ASHA app friction on the spot.',
    onGround: [
      'Spot-check BP, haemoglobin, weight & ANC entries alongside ANM',
      'Mentor ASHA workers hands-on with M-ASHA offline mobile entry',
      'Capture structured quality observations directly in ODK Collect',
    ],
    dailyTool: 'M-ASHA App & ODK Collect (Offline)',
    image: '/images/field-day/02-vhsnd-session.jpg',
    imageAlt: 'Village health outreach table with immunization register, BP monitor, and digital tablet under shade trees',
    accent: 'var(--v3-primary)',
  },
  {
    id: 'phc-audit',
    stepNum: '03',
    time: '12:00 PM',
    shortLabel: 'Facility Audit',
    location: 'Sub-Centre / HWC & PHC',
    title: 'Register reconciliation & facility readiness',
    summary:
      'Walking the labour room, OPD desk, and pharmacy shelves with CHO and nursing staff — cross-checking physical registers against digital portals, checking essential drug availability, and noting NQAS / LaQshya gaps.',
    onGround: [
      'Reconcile physical ANC & delivery registers against portal counts',
      'Audit essential medicine & maternal kit stock-outs with pharmacist',
      'Document NQAS / LaQshya readiness items with facility in-charge',
    ],
    dailyTool: 'Register Reconciliation & NQAS Audit Sheet',
    image: '/images/field-day/03-phc-audit.jpg',
    imageAlt: 'Primary Health Centre pharmacy shelf and wooden audit counter with medicine stock and checklist',
    accent: 'var(--v3-cyan)',
  },
  {
    id: 'block-debrief',
    stepNum: '04',
    time: '02:30 PM',
    shortLabel: 'Block Mentoring',
    location: 'Block CHC / Sadar Hospital Desk',
    title: 'Block debrief & High-Risk Pregnancy follow-up',
    summary:
      'Sitting down with the MOIC, BCM, Block Data Manager, or Sadar Hospital Araria team — escalating flagged High-Risk Pregnancy referrals, untangling portal reporting errors, and running targeted micro-refreshers.',
    onGround: [
      'Close the loop on flagged HRP cases requiring FRU / Sadar Hospital care',
      'Share immediate VHSND & Sub-Centre observations with block leads',
      'Coach data operators on common register-to-HMIS mismatches',
    ],
    dailyTool: 'HRP Referral Loop & Block Action Log',
    image: '/images/field-day/04-block-mentoring.jpg',
    imageAlt: 'Public health review table with district block map, handwritten field notebook, digital tablet, and chai',
    accent: 'var(--v3-indigo)',
  },
  {
    id: 'evening-sync',
    stepNum: '05',
    time: '05:30 PM',
    shortLabel: 'Evening Sync',
    location: 'Araria Base · Connectivity Restored',
    title: 'Uploading offline forms & logging field notes',
    summary:
      'Back on stable network — pushing queued ODK submissions to Central, recording block observations and follow-up owners in the daily tracker, and flagging urgent supply or referral gaps for the next morning.',
    onGround: [
      'Sync all queued offline ODK forms and verify submission integrity',
      'Update daily field log with block visits, kilometers, and blockers',
      'Prep tomorrow’s priority follow-up list before closing the day',
    ],
    dailyTool: 'ODK Central Sync & Daily Field Log',
    image: '/images/field-day/05-evening-sync.jpg',
    imageAlt: 'Evening field coordinator desk with laptop spreadsheet, syncing smartphone, field diary, and warm lamp',
    accent: 'var(--v3-rose)',
  },
] as const;

export const SYSTEM_CADENCE: readonly CadenceRhythm[] = [
  {
    id: 'weekly-python',
    cadence: 'WEEKLY',
    title: 'Python / Pandas Cleaning & Data Quality Checks',
    detail:
      'Rather than rushing raw daily forms straight to leadership, accumulated ODK and VHSND exports are cleaned weekly — running automated validation rules, resolving register contradictions, and sending block-wise feedback.',
    outputs: ['253-column schema validation', 'Contradiction & missing-field flags', 'Block QC feedback sheet'],
    accent: 'var(--v3-cyan)',
  },
  {
    id: 'monthly-dhsmrm',
    cadence: 'MONTHLY',
    title: 'DHSMRM Review Deck & District Briefing',
    detail:
      'Ahead of monthly District Health Society Monthly Review Meetings (DHSMRM), multi-block datasets are synthesized into clear trend charts, HRP closure scorecards, and facility readiness decks for district officials.',
    outputs: ['Multi-block trend visuals', 'HRP follow-up & NQAS scorecard', 'Officer-ready review deck'],
    accent: 'var(--v3-primary)',
  },
] as const;
