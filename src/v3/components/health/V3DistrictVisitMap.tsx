'use client';

import { useState } from 'react';

type DistrictKey = 'araria' | 'muzaffarpur';

type Block = {
  id: string;
  name?: string;
  points: string;
  label: [number, number];
  tone?: 'visited' | 'active' | 'muted';
  color?: string;
  note?: string;
  chc?: [number, number][];
  hwc?: [number, number][];
};

/* ============================================================================
 * ARARIA DISTRICT (CURRENT POSTING · 9 BLOCKS · SEEMANCHAL, BIHAR)
 * Stylised layout following official 9-block geography (not to scale).
 * ============================================================================ */
const ARARIA_HQ: [number, number] = [212, 186];

const ARARIA_OUTLINE =
  'M34,88 C44,64 68,54 108,52 C148,50 184,48 228,48 C272,48 314,54 344,72 C366,86 376,112 374,144 C372,174 366,204 354,234 C342,262 322,286 292,296 C262,304 226,300 192,296 C158,292 126,296 96,284 C68,272 48,250 38,220 C28,190 26,154 28,122 C29,108 30,96 34,88 Z';

const ARARIA_BLOCKS: Block[] = [
  {
    id: 'narpatganj',
    name: 'NARPATGANJ',
    points: '40,86 116,64 134,116 114,158 52,158 34,124',
    label: [82, 118],
    tone: 'active',
    color: 'var(--v3-cyan)',
    note: 'Western border block along NH-27 & Nepal corridor · CHC & VHSND outreach',
    chc: [[86, 100]],
    hwc: [[62, 134], [108, 136]],
  },
  {
    id: 'forbesganj',
    name: 'FORBESGANJ',
    points: '120,62 198,58 212,114 190,152 138,154 134,116',
    label: [168, 108],
    tone: 'active',
    color: 'var(--v3-primary)',
    note: 'Sub-divisional hub on Indo-Nepal Jogbani corridor · SDH & MCH referral link',
    chc: [[166, 92]],
    hwc: [[148, 132], [188, 128]],
  },
  {
    id: 'kursakanta',
    name: 'KURSAKANTA',
    points: '202,58 274,60 278,112 246,134 214,116',
    label: [242, 94],
    tone: 'active',
    color: 'var(--v3-indigo)',
    note: 'Northern border block · hard-to-reach flood-prone sub-centres & M-ASHA focus',
    chc: [[238, 78]],
    hwc: [[258, 112]],
  },
  {
    id: 'sikti',
    name: 'SIKTI',
    points: '278,62 344,76 358,128 318,144 280,114',
    label: [318, 104],
    tone: 'active',
    color: 'var(--v3-rose)',
    note: 'Northeast border block · Bakra/Nuna riverine pockets & antenatal tracking',
    chc: [[312, 88]],
    hwc: [[334, 122]],
  },
  {
    id: 'bhargama',
    name: 'BHARGAMA',
    points: '46,164 114,162 126,220 104,268 62,256 38,214',
    label: [82, 218],
    tone: 'active',
    color: 'var(--v3-accent)',
    note: 'Southwest block bordering Supaul/Madhepura · PHC & immunization validation',
    chc: [[80, 198]],
    hwc: [[62, 236], [102, 240]],
  },
  {
    id: 'raniganj',
    name: 'RANIGANJ',
    points: '118,160 186,156 196,216 174,274 114,268 128,220',
    label: [154, 224],
    tone: 'active',
    color: 'var(--v3-cyan)',
    note: 'Large southern block · high-volume PMSMA & High-Risk Pregnancy follow-up',
    chc: [[154, 194]],
    hwc: [[138, 246], [172, 248]],
  },
  {
    id: 'araria-sadar',
    name: 'ARARIA HQ',
    points: '190,154 248,138 268,186 254,236 198,236 190,192',
    label: [224, 212],
    tone: 'active',
    color: 'var(--v3-primary)',
    note: 'District HQ & Sadar Hospital Araria · DHSMRM reviews, HMIS & HRP pilot desk',
    chc: [[236, 166]],
    hwc: [[204, 222], [244, 220]],
  },
  {
    id: 'palasi',
    name: 'PALASI',
    points: '252,138 316,146 358,134 354,196 314,212 270,186',
    label: [312, 178],
    tone: 'active',
    color: 'var(--v3-accent)',
    note: 'Eastern block · community VHSND sessions & block MIS data quality support',
    chc: [[306, 160]],
    hwc: [[332, 188], [286, 174]],
  },
  {
    id: 'jokihat',
    name: 'JOKIHAT',
    points: '256,238 272,190 314,214 348,204 330,264 282,286 226,282 204,242',
    label: [282, 252],
    tone: 'active',
    color: 'var(--v3-rose)',
    note: 'Southeast block bordering Kishanganj & Purnia · high-priority MCH coverage',
    chc: [[284, 228]],
    hwc: [[254, 266], [312, 250]],
  },
];

const ARARIA_NEIGHBORS: [string, number, number][] = [
  ['NEPAL (INTERNATIONAL BORDER)', 196, 30],
  ['SUPAUL', 26, 268],
  ['PURNIA', 196, 314],
  ['KISHANGANJ', 364, 276],
];

const ARARIA_ROUTES: string[] = [
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 150,152 86,100`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 186,136 166,92`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 228,128 238,78`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 272,130 312,88`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 146,192 80,198`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 182,192 154,194`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 266,172 306,160`,
  `M${ARARIA_HQ[0]},${ARARIA_HQ[1]} Q 254,212 284,228`,
];

const ARARIA_RIVERS: string[] = [
  'M184,52 C194,104 202,148 214,194 C224,236 232,268 238,296',
  'M298,58 C306,110 302,162 296,214 C290,248 286,274 282,294',
];

const ARARIA_HIGHWAYS: string[] = [
  'M34,116 C92,110 144,106 196,112 C246,118 296,134 366,154',
  'M166,54 C178,104 196,146 212,186 C224,226 236,262 246,298',
];

/* ============================================================================
 * MUZAFFARPUR DISTRICT (PRIOR BASE · 16 BLOCKS · JUL 2025 FOUNDATION)
 * ============================================================================ */
const MZP_HQ: [number, number] = [214, 178];

const MZP_OUTLINE =
  'M18,78 C22,62 34,54 52,50 C78,44 104,48 130,44 C156,40 174,46 196,50 C214,42 236,38 264,40 C288,36 304,44 316,56 C334,52 356,58 372,74 C386,90 386,114 380,136 C374,156 378,176 382,194 C386,214 378,234 368,254 C360,270 356,284 340,296 C326,308 310,320 288,322 C266,324 248,316 230,306 C212,314 194,316 174,310 C154,304 138,312 118,306 C98,300 80,288 64,272 C48,256 34,240 24,220 C14,200 10,176 12,152 C14,128 14,104 18,78 Z';

const MZP_BLOCKS: Block[] = [
  { id: 'sahebganj', name: 'SAHEBGANJ', points: '24,72 66,66 72,102 60,120 28,114 18,92', tone: 'visited', color: 'var(--v3-primary)', label: [46, 97], chc: [[44, 84]] },
  { id: 'baruraji', name: 'BARURAJI', points: '68,66 122,60 130,86 126,112 74,118 70,98', tone: 'visited', color: 'var(--v3-cyan)', label: [98, 93], chc: [[100, 78]] },
  { id: 'minapur', name: 'MINAPUR', points: '134,58 188,54 214,66 216,96 206,118 168,124 138,112 130,84', tone: 'visited', color: 'var(--v3-indigo)', label: [172, 91], chc: [[168, 74]] },
  { id: 'aurai', name: 'AURAI', points: '230,48 272,44 296,56 296,82 284,100 254,106 236,94 226,70', tone: 'visited', color: 'var(--v3-cyan)', label: [261, 77], chc: [[256, 62]] },
  { id: 'katra', name: 'KATRA', points: '278,104 306,100 316,118 310,138 286,142 274,128', tone: 'visited', color: 'var(--v3-primary)', label: [295, 110], chc: [[286, 122]], hwc: [[300, 126], [292, 134], [304, 116]] },
  { id: 'ne-arm', points: '318,74 358,76 372,102 368,142 346,158 322,148 312,120 314,96', tone: 'visited', color: 'var(--v3-rose)', label: [342, 118], chc: [[340, 96]] },
  { id: 'bochaha', name: 'BOCHAHA', points: '252,114 282,112 306,132 310,160 298,188 270,194 254,178 246,150', tone: 'visited', color: 'var(--v3-accent)', label: [279, 144], chc: [[266, 158]], hwc: [[276, 178], [296, 150], [256, 168]] },
  { id: 'gaighat', name: 'GAIGHAT', points: '318,152 356,158 372,178 368,214 344,228 318,216 310,186', tone: 'visited', color: 'var(--v3-rose)', label: [342, 196], chc: [[338, 176]] },
  { id: 'bandra', name: 'BANDRA', points: '314,224 350,232 364,252 356,272 324,276 310,254', label: [338, 256] },
  { id: 'kanti', name: 'KANTI', points: '152,128 196,124 216,138 214,164 192,178 162,174 148,154', tone: 'visited', color: 'var(--v3-cyan)', label: [182, 156], chc: [[176, 140]] },
  { id: 'marwan', name: 'MARWAN', points: '142,174 184,178 198,196 192,222 168,232 146,220 138,196', tone: 'visited', color: 'var(--v3-accent)', label: [168, 208], chc: [[160, 188]] },
  { id: 'muzaffarpur', name: 'MUZAFFARPUR', points: '192,156 222,150 242,164 246,186 236,206 212,214 190,206 180,184 182,166', tone: 'visited', color: 'var(--v3-primary)', label: [214, 198], chc: [[198, 172]], hwc: [[206, 200], [236, 170], [222, 204]] },
  { id: 'paroo', name: 'PAROO', points: '26,132 72,128 98,144 100,178 90,208 60,216 32,202 20,170', tone: 'visited', color: 'var(--v3-primary)', label: [60, 178], chc: [[54, 150]] },
  { id: 'saraiya', name: 'SARAIYA', points: '104,206 150,202 176,216 178,244 156,266 122,272 102,252 98,226', tone: 'visited', color: 'var(--v3-accent)', label: [140, 242], chc: [[132, 220]] },
  { id: 'kurhani', name: 'KURHANI', points: '196,214 240,222 268,238 274,266 254,286 220,290 194,272 188,242', tone: 'visited', color: 'var(--v3-cyan)', label: [232, 278], chc: [[218, 242]], hwc: [[236, 268], [208, 260], [258, 246]] },
  { id: 'dholi', name: 'DHOLI', points: '278,214 302,220 312,242 306,264 288,270 276,252 274,232', tone: 'visited', color: 'var(--v3-rose)', label: [293, 262], chc: [[286, 234]], hwc: [[300, 252], [280, 256]] },
  { id: 'sakra', name: 'SAKRA', points: '248,268 288,274 310,286 304,304 272,308 248,296 240,280', tone: 'visited', color: 'var(--v3-rose)', label: [276, 303], chc: [[264, 284]], hwc: [[292, 292], [254, 296]] },
];

const MZP_NEIGHBORS: [string, number, number][] = [
  ['EAST CHAMPARAN', 62, 42],
  ['SHEOHAR', 172, 38],
  ['SITAMARHI', 276, 30],
  ['MADHUBANI', 350, 44],
  ['SAMASTIPUR', 356, 296],
  ['VAISHALI', 176, 314],
  ['SARAN', 44, 314],
];

const MZP_ROUTES: string[] = [
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 262,120 295,122`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 252,140 279,154`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 210,238 232,252`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 266,214 293,244`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 240,262 276,288`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 140,120 98,93`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 120,80 46,97`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 180,70 172,91`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 240,50 261,77`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 300,80 340,96`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 320,140 342,196`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 160,140 176,140`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 140,180 160,188`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 80,160 54,150`,
  `M${MZP_HQ[0]},${MZP_HQ[1]} Q 140,220 132,220`,
];

const MZP_RIVERS: string[] = [
  'M30,64 C24,104 34,146 44,186 C54,226 68,264 92,298',
  'M36,86 C86,66 138,58 192,54 C244,50 286,44 322,54 C344,60 360,74 372,92',
];

const MZP_HIGHWAYS: string[] = [
  'M214,178 C176,170 132,164 88,160 C60,157 36,156 14,158',
  'M214,178 C210,140 202,100 198,58',
  'M214,178 C224,214 240,252 262,286 C272,300 282,310 292,318',
];

const MZP_RAIL: string[] = [
  'M14,150 C64,148 112,152 156,160 C184,165 200,172 214,178',
  'M214,178 C252,164 288,146 324,130 C352,118 376,112 396,108',
];

export function V3DistrictVisitMap() {
  const [district, setDistrict] = useState<DistrictKey>('araria');
  const [selectedBlockId, setSelectedBlockId] = useState<string>('araria-sadar');

  const isAraria = district === 'araria';
  const blocks = isAraria ? ARARIA_BLOCKS : MZP_BLOCKS;
  const neighbors = isAraria ? ARARIA_NEIGHBORS : MZP_NEIGHBORS;
  const outline = isAraria ? ARARIA_OUTLINE : MZP_OUTLINE;
  const routes = isAraria ? ARARIA_ROUTES : MZP_ROUTES;
  const rivers = isAraria ? ARARIA_RIVERS : MZP_RIVERS;
  const highways = isAraria ? ARARIA_HIGHWAYS : MZP_HIGHWAYS;
  const rail = isAraria ? [] : MZP_RAIL;
  const hq = isAraria ? ARARIA_HQ : MZP_HQ;

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  const switchDistrict = (next: DistrictKey) => {
    setDistrict(next);
    setSelectedBlockId(next === 'araria' ? 'araria-sadar' : 'muzaffarpur');
  };

  return (
    <div
      data-testid="v3-district-visit-map"
      className="flex w-full flex-col items-stretch justify-between gap-3"
    >
      {/* Dual-District Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Select district map"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isAraria}
            data-active={isAraria ? 'true' : 'false'}
            data-testid="v3-map-tab-araria"
            onClick={() => switchDistrict('araria')}
            className="v3-filter-chip"
          >
            <span>Araria &middot; Current</span>
            <span className="opacity-75 tabular-nums">(9)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isAraria}
            data-active={!isAraria ? 'true' : 'false'}
            data-testid="v3-map-tab-muzaffarpur"
            onClick={() => switchDistrict('muzaffarpur')}
            className="v3-filter-chip"
          >
            <span>Muzaffarpur &middot; Prior</span>
            <span className="opacity-75 tabular-nums">(16)</span>
          </button>
        </div>

        <span
          className="v3-mono text-[10px] uppercase tracking-[0.14em]"
          style={{ color: 'var(--v3-ink-4)' }}
        >
          Click any block
        </span>
      </div>

      {/* SVG Map */}
      <div className="flex items-center justify-center">
        <svg
          key={district}
          viewBox="0 0 400 346"
          className="block h-auto w-full max-w-[460px]"
          role="img"
          aria-label={
            isAraria
              ? 'Araria district 9-block current posting field map'
              : 'Muzaffarpur district 16-block prior posting field visit map'
          }
        >
          <defs>
            <clipPath id={`v3DistrictClip-${district}`}>
              <path d={outline} />
            </clipPath>
          </defs>

          {/* Neighbouring district / border labels */}
          {neighbors.map(([name, x, y]) => (
            <text
              key={name}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize="6.8"
              className="v3-mono"
              letterSpacing="1"
              fill="var(--v3-ink-4)"
            >
              {name}
            </text>
          ))}

          {/* District organic outline */}
          <path
            d={outline}
            fill="var(--v3-bg-3)"
            fillOpacity="0.45"
            stroke="var(--v3-line-strong)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />

          {/* Rivers, highways, rail clipped to district */}
          <g clipPath={`url(#v3DistrictClip-${district})`}>
            {rivers.map((d, i) => (
              <path
                key={`rv-${i}`}
                d={d}
                fill="none"
                stroke="var(--v3-cyan)"
                strokeOpacity="0.32"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            ))}
            {highways.map((d, i) => (
              <path
                key={`hw-${i}`}
                d={d}
                fill="none"
                stroke="var(--v3-line-strong)"
                strokeOpacity="0.55"
                strokeWidth="1.1"
              />
            ))}
            {rail.map((d, i) => (
              <path
                key={`rl-${i}`}
                d={d}
                fill="none"
                stroke="var(--v3-ink-4)"
                strokeOpacity="0.4"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
            ))}
          </g>

          {/* Blocks */}
          {blocks.map((b) => {
            const highlighted = b.tone === 'visited' || b.tone === 'active';
            const isSelected = b.id === selectedBlock?.id;
            return (
              <g
                key={b.id}
                onClick={() => setSelectedBlockId(b.id)}
                className="cursor-pointer"
              >
                <polygon
                  points={b.points}
                  fill={highlighted ? (b.color ?? 'var(--v3-primary)') : 'var(--v3-bg-2)'}
                  fillOpacity={isSelected ? 0.34 : highlighted ? 0.16 : 0.45}
                  stroke={
                    isSelected
                      ? 'var(--v3-primary)'
                      : highlighted
                        ? (b.color ?? 'var(--v3-primary)')
                        : 'var(--v3-line-strong)'
                  }
                  strokeOpacity={isSelected ? 1 : highlighted ? 0.72 : 0.6}
                  strokeWidth={isSelected ? 2 : highlighted ? 1.2 : 0.9}
                />
                {b.name && (
                  <text
                    x={b.label[0]}
                    y={b.label[1]}
                    textAnchor="middle"
                    fontSize={isAraria ? '6.4' : '5.8'}
                    fontWeight={isSelected ? '700' : '600'}
                    className="v3-mono"
                    fill={isSelected ? 'var(--v3-ink)' : highlighted ? 'var(--v3-ink-2)' : 'var(--v3-ink-4)'}
                  >
                    {b.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* HQ -> Field Routes */}
          {routes.map((d, i) => (
            <path
              key={`rt-${i}`}
              d={d}
              fill="none"
              stroke="var(--v3-primary)"
              strokeOpacity="0.52"
              strokeWidth="1.1"
              strokeDasharray="2.5 2.5"
            />
          ))}

          {/* CHC Pins (squares) */}
          {blocks.flatMap((b) =>
            (b.chc || []).map(([x, y], j) => (
              <rect
                key={`${b.id}-chc-${j}`}
                x={x - 3.2}
                y={y - 3.2}
                width="6.4"
                height="6.4"
                rx="1.2"
                fill="var(--v3-bg-2)"
                stroke="var(--v3-accent)"
                strokeWidth="1.4"
              />
            )),
          )}

          {/* HWC Pins (dots) */}
          {blocks.flatMap((b) =>
            (b.hwc || []).map(([x, y], j) => (
              <circle
                key={`${b.id}-hwc-${j}`}
                cx={x}
                cy={y}
                r="2.4"
                fill="var(--v3-cyan)"
              />
            )),
          )}

          {/* District HQ Star */}
          <g aria-label={isAraria ? 'Araria District HQ' : 'Muzaffarpur District HQ'}>
            <circle
              cx={hq[0]}
              cy={hq[1]}
              r="13"
              fill="var(--v3-primary)"
              fillOpacity="0.14"
              stroke="var(--v3-primary)"
              strokeOpacity="0.55"
              strokeWidth="1.1"
              strokeDasharray="2.5 2.5"
            />
            <path
              d={`M${hq[0]},${hq[1] - 8} l2.4,5 5.6,.7 -4.1,3.8 1.1,5.5 -5,-2.7 -5,2.7 1.1,-5.5 -4.1,-3.8 5.6,-.7 Z`}
              fill="var(--v3-accent)"
              stroke="var(--v3-bg-2)"
              strokeWidth="1"
            />
          </g>

          {/* Legend */}
          <g className="v3-mono" fontSize="6.8" letterSpacing="0.7">
            <g transform="translate(14,336)">
              <path
                d="M0,-5 l1.6,3.3 3.6,.5 -2.7,2.5 .7,3.6 -3.2,-1.7 -3.2,1.7 .7,-3.6 -2.7,-2.5 3.6,-.5 Z"
                fill="var(--v3-accent)"
                transform="translate(4,1)"
              />
              <text x="14" y="4" fill="var(--v3-ink-3)">
                HQ
              </text>
            </g>
            <g transform="translate(48,336)">
              <rect
                x="0"
                y="-4"
                width="7"
                height="7"
                rx="1.2"
                fill="var(--v3-bg-2)"
                stroke="var(--v3-accent)"
                strokeWidth="1.3"
              />
              <text x="11" y="4" fill="var(--v3-ink-3)">
                CHC
              </text>
            </g>
            <g transform="translate(92,336)">
              <circle cx="3.5" cy="0" r="2.6" fill="var(--v3-cyan)" />
              <text x="11" y="4" fill="var(--v3-ink-3)">
                HWC
              </text>
            </g>
            <g transform="translate(142,336)">
              <rect
                x="0"
                y="-4"
                width="8"
                height="7"
                rx="1"
                fill="var(--v3-primary)"
                fillOpacity="0.22"
                stroke="var(--v3-primary)"
                strokeWidth="1.2"
              />
              <text x="12" y="4" fill="var(--v3-ink-3)">
                {isAraria ? 'ACTIVE BLOCK' : 'VISITED BLOCK'}
              </text>
            </g>
            <text x="388" y="336" textAnchor="end" fill="var(--v3-ink-4)">
              {isAraria ? '9 BLOCKS · ARARIA HQ' : '16 BLOCKS · MUZAFFARPUR'}
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Block Readout Bar */}
      <div
        className="rounded-xl px-3.5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
        style={{
          backgroundColor: 'var(--v3-bg-3)',
          border: '1px solid var(--v3-line)',
        }}
      >
        <span className="v3-mono font-bold uppercase tracking-wider" style={{ color: 'var(--v3-primary)' }}>
          {selectedBlock?.name ?? 'DISTRICT HQ'}
        </span>
        <span className="text-[11.5px]" style={{ color: 'var(--v3-ink-2)' }}>
          {selectedBlock?.note ??
            'Visited Muzaffarpur block · CHC/PHC register reconciliation, M-ASHA & VHSND field coverage.'}
        </span>
      </div>
    </div>
  );
}
