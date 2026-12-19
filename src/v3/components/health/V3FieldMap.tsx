'use client';

import { motion } from 'framer-motion';

const DISTRICTS: { id: string; name: string; points: string }[] = [
  { id: 'west-champaran', name: 'W. Champaran', points: '12,24 58,28 62,74 34,90 14,70' },
  { id: 'east-champaran', name: 'E. Champaran', points: '62,28 124,34 124,88 66,82' },
  { id: 'sitamarhi', name: 'Sitamarhi', points: '128,36 182,42 178,96 128,90' },
  { id: 'madhubani', name: 'Madhubani', points: '186,44 238,50 236,104 182,98' },
  { id: 'supaul', name: 'Supaul', points: '242,50 288,54 286,110 240,104' },
  { id: 'araria', name: 'Araria', points: '292,52 350,58 348,118 290,112' },
  { id: 'kishanganj', name: 'Kishanganj', points: '354,60 398,66 394,118 352,118' },
  { id: 'vaishali', name: 'Vaishali', points: '88,96 126,96 130,152 92,150' },
  { id: 'muzaffarpur', name: 'Muzaffarpur', points: '132,100 188,102 184,152 134,150' },
  { id: 'darbhanga', name: 'Darbhanga', points: '192,104 242,106 240,158 188,156' },
  { id: 'samastipur', name: 'Samastipur', points: '136,155 190,156 188,210 138,208' },
  { id: 'begusarai', name: 'Begusarai', points: '194,160 248,166 244,218 190,212' },
  { id: 'purnea', name: 'Purnea', points: '290,118 354,124 350,180 286,174' },
  { id: 'patna', name: 'Patna', points: '84,152 126,154 124,210 80,204' },
  { id: 'bhojpur', name: 'Bhojpur', points: '100,210 138,212 132,268 96,264' },
  { id: 'gaya', name: 'Gaya', points: '54,206 98,212 94,270 48,262' },
  { id: 'rohtas', name: 'Rohtas', points: '26,252 54,260 50,294 20,284' },
  { id: 'bhagalpur', name: 'Bhagalpur', points: '252,172 304,178 298,230 248,222' },
];

const LABELS: [string, number, number][] = [
  ['Patna', 104, 182],
  ['Darbhanga', 216, 134],
  ['Purnea', 320, 154],
];

export function V3FieldMap() {
  return (
    <div className="relative w-full" data-testid="v3-bihar-field-map">
      <motion.div
        className="relative overflow-hidden rounded-2xl p-3"
        style={{
          backgroundColor: 'var(--v3-bg-2)',
          border: '1px solid var(--v3-line-strong)',
          boxShadow: 'var(--v3-shadow-sm)',
        }}
        initial={{ opacity: 0.85, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <svg
          viewBox="0 0 420 300"
          className="w-full h-auto"
          role="img"
          aria-label="Stylised district map of Bihar showing transfer from Muzaffarpur prior base to Araria current base"
        >
          {/* Northern border cue */}
          <text
            x={210}
            y={18}
            textAnchor="middle"
            fontSize="7"
            letterSpacing="2"
            className="v3-mono"
            fill="var(--v3-ink-4)"
          >
            INDO &ndash; NEPAL BORDER CORRIDOR
          </text>

          {DISTRICTS.map((d) => {
            const isAraria = d.id === 'araria';
            const isMuzaffarpur = d.id === 'muzaffarpur';
            return (
              <polygon
                key={d.id}
                points={d.points}
                fill={
                  isAraria
                    ? 'var(--v3-primary-soft)'
                    : isMuzaffarpur
                      ? 'var(--v3-accent-soft)'
                      : 'var(--v3-bg-3)'
                }
                fillOpacity={isAraria ? 0.95 : isMuzaffarpur ? 0.85 : 0.48}
                stroke={
                  isAraria
                    ? 'var(--v3-primary)'
                    : isMuzaffarpur
                      ? 'var(--v3-accent)'
                      : 'var(--v3-line-strong)'
                }
                strokeWidth={isAraria ? 1.8 : isMuzaffarpur ? 1.5 : 1}
              />
            );
          })}

          {/* Ganga corridor curve */}
          <path
            d="M56 172 C 122 152, 224 176, 306 164"
            stroke="var(--v3-cyan)"
            strokeWidth="1.4"
            fill="none"
            opacity="0.55"
            strokeDasharray="4 3"
          />

          {/* Transfer Corridor Arc: Muzaffarpur (160,126) -> Araria (320,85) */}
          <path
            d="M 160 126 Q 238 72, 320 85"
            fill="none"
            stroke="var(--v3-primary)"
            strokeWidth="1.8"
            strokeDasharray="4 3"
            opacity="0.85"
          />

          {LABELS.map(([name, x, y]) => (
            <text
              key={name}
              x={x}
              y={y}
              textAnchor="middle"
              fontSize="8"
              className="v3-mono"
              fill="var(--v3-ink-3)"
            >
              {name}
            </text>
          ))}

          {/* Prior Base: Muzaffarpur beacon */}
          <g>
            <circle cx={160} cy={126} r="4" fill="var(--v3-accent)" />
            <circle
              cx={160}
              cy={126}
              r="8.5"
              fill="none"
              stroke="var(--v3-accent)"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              opacity="0.8"
            />
            <text
              x={160}
              y={144}
              textAnchor="middle"
              fontSize="7.2"
              className="v3-mono"
              fill="var(--v3-accent)"
              fontWeight="700"
            >
              MUZAFFARPUR
            </text>
            <text
              x={160}
              y={114}
              textAnchor="middle"
              fontSize="6.4"
              className="v3-mono"
              fill="var(--v3-ink-3)"
            >
              PRIOR BASE
            </text>
          </g>

          {/* Current Base: Araria HQ pulsing beacon */}
          <g>
            <circle cx={320} cy={85} r="5" fill="var(--v3-primary)" opacity="0.9">
              <animate attributeName="r" values="5;17" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx={320} cy={85} r="4" fill="var(--v3-primary)" />
            <text
              x={320}
              y={71}
              textAnchor="middle"
              fontSize="7.5"
              className="v3-mono"
              fill="var(--v3-primary)"
              fontWeight="700"
            >
              ARARIA &middot; CURRENT HQ
            </text>
            <text
              x={320}
              y={104}
              textAnchor="middle"
              fontSize="6.5"
              className="v3-mono"
              fill="var(--v3-ink-2)"
            >
              9 BLOCKS &middot; SEEMANCHAL
            </text>
          </g>

          {/* Animated transfer & data pulse moving Muzaffarpur -> Araria */}
          <g>
            <circle r="3.2" fill="var(--v3-primary)">
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                path="M 160 126 Q 238 72, 320 85"
              />
            </circle>
            <circle r="1.8" fill="var(--v3-accent)">
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                begin="1.3s"
                path="M 160 126 Q 238 72, 320 85"
              />
            </circle>
          </g>

          <text
            x={412}
            y={290}
            textAnchor="end"
            fontSize="7"
            className="v3-mono"
            fill="var(--v3-ink-4)"
          >
            STYLISED &middot; NOT TO SCALE
          </text>
        </svg>

        <div
          className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-3 px-2"
          style={{ borderTop: '1px solid var(--v3-line)' }}
        >
          <span
            className="v3-mono text-[10px] uppercase tracking-[0.2em]"
            style={{ color: 'var(--v3-ink-3)' }}
          >
            Field footprint &middot; Bihar
          </span>
          <div className="flex flex-wrap gap-1.5">
            <span
              className="v3-mono rounded-full px-2.5 py-1 text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--v3-primary-soft)',
                border: '1px solid var(--v3-primary)',
                color: 'var(--v3-primary)',
              }}
            >
              Muzaffarpur &rarr; Araria (Active)
            </span>
            <span
              className="v3-mono rounded-full px-2.5 py-1 text-[10px]"
              style={{
                backgroundColor: 'var(--v3-bg-3)',
                border: '1px solid var(--v3-line)',
                color: 'var(--v3-ink-2)',
              }}
            >
              ODK &rarr; Central &rarr; Python &rarr; Report
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
