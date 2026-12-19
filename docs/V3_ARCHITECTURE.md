# Portfolio V3 — Architecture & Lineage Reference

## 1. Permanent Lineage & Reference Site

- **Original V1 Reference URL**: `https://aditya-pandey-git-vercel-install-vercel-web-51516a-aditya-a8f0.vercel.app/`
- **GitHub V1 Baseline Commit**: `f8cbb1d` (`github.com/adityapandey2002/Portfolio`)
- **Design Objective**: Build a clean-slate **V3** codebase from scratch that unites the **V1 visual identity & signature interactive touches** with the **V2 redesign's continuous page flow, 10-project engineering showcase, and mobile/desktop ergonomics**, while keeping all existing V2 paths (`/`, `/work`, `/work/[slug]`, `/health`, `/ask`, `/contact`) 100% untouched.

## 2. Isolated `/v3` Route Architecture

All V3 code lives under `src/v3/` and mounts under `src/app/v3/`:

- `/v3` — Continuous home flow (Hero with Recruiter Snapshot on desktop, no 3D sphere → Interactive Reading Lens About → Sticky Jump Nav → Filterable Experience → Selected Production Systems → Education → 4-Stage VHSND Pipeline & Competency Radar → Interactive Shell + Quick AI Console → Contact Dispatch → Footer)
- `/v3/work` — Full 10-system showcase, category filters, search, preview lightbox, balanced multi-column repository docs grids, and desktop comparison matrix
- `/v3/work/[slug]` — Static-generated 4-tab case studies for all 10 projects (`Overview & Impact`, `Architecture Flow`, `Security & QA`, `Stack & Repo Docs`)
- `/v3/health` — Public Health Field Ledger defaulting to **Warm Archival Field Paper** (`#f2ecd9`) with interactive `13,627 KM` Field Odometer, 5 verified KPIs, 154 NQAS audits, WHO 6 Building Blocks, and Field Mind
- `/v3/ask` — Dedicated grounded RAG chat streaming from `/api/ask` with clickable `/v3/*` citations
- `/v3/contact` — Dedicated contact dispatch route using browser-direct Web3Forms (`WEB3FORMS_ACCESS_KEY`) + `/api/contact` backup + pre-filled Gmail/WhatsApp/Email/Copy fallbacks

### Root Isolation Guarantee
- `src/components/providers/RootShellGate.tsx` checks `isV3Path(pathname)`. Non-`/v3` routes render the original V2 chrome verbatim; `/v3/*` routes render directly into `src/app/v3/layout.tsx` with zero V2 header, padding, Three.js canvas, or theme bleed.
- All V3 styles are strictly scoped under `.v3-root` in `src/v3/styles/v3.css`.

## 3. Signature V1 Visual & Interactive Features Preserved

1. **Route-Aware Dual Themes + Optional Toggle** (`src/v3/lib/theme.ts`, `V3ThemeProvider.tsx`):
   - **Deep Dev Terminal (`cyberpunk`)**: `#0a0e17` canvas, `#0f1421`/`#161c2c` surfaces, `#10b981` emerald primary, `#f59e0b` amber accent (default on `/v3`, `/v3/work`, `/v3/ask`, `/v3/contact`).
   - **Warm Archival Field Paper (`light`)**: `#f2ecd9` aged paper canvas, `#faf6ea`/`#e9e1ca` surfaces, `#b3202c` official red primary, `#1e40af` stamp blue (default on `/v3/health`).
   - Optional Light/Dark toggle in the desktop nav, mobile top bar, `⌘K` palette, and terminal `theme` command.
2. **V1 SVG Data-Pipeline Preloader (`V3Preloader.tsx`)**: Raw field dots → bezier paths → `AP` core → rising decision bars → 3-line blur-to-sharp headline + progress bar + `SKIP →` / `ESC` / `prefers-reduced-motion` / `?replay=1` + terminal `replay`.
3. **Hero Without 3D Sphere**: Desktop left features V1 `SplitWord` entrance + cycling 5-stage `FIELD → COLLECT → CLEAN → INSIGHT → DECISION` ribbon + magnetic CTAs; desktop right anchors with the **Recruiter Snapshot** card (hidden on mobile phones alongside the 4-card KPI strip).
4. **Command Palette (`Cmd/Ctrl + K`)**: Scoped to `/v3/*` routes, top systems, theme toggle, and opening-sequence replay.
5. **Custom Trailing Desktop Cursor & Magnetic CTAs**: Fine-pointer desktop only; automatically disabled on touch devices and reduced motion.
6. **Interactive Portfolio Shell (`aditya@portfolio:~$`)**: Powered by pure, XSS-safe `evaluateTerminalCommand` (`src/v3/lib/terminalEngine.ts`) rendered strictly via React text nodes (zero `dangerouslySetInnerHTML`).
7. **Floating AI Assistant Drawer**: Available on all non-`/v3/ask` V3 routes, streaming live SSE from `/api/ask`.
8. **Experience Accuracy**: BiharKaSwaad is consistently recorded across UI, terminal, and knowledge base as **Full-Time Internship · Jan 2025 – Jul 2025** (`current: false`).

## 4. Promoting V3 to Root on a Dedicated `v3` Branch

When ready to publish V3 as the primary site on a `v3` git branch:
1. Create and switch to `git checkout -b v3`.
2. Change `V3_BASE = ''` in `src/v3/lib/routes.ts`.
3. Move `src/app/v3/*` routes to `src/app/*` (retaining `src/app/api/*`) and remove `RootShellGate` if V2 is retired.
4. Re-run `npx tsx --test src/v3/lib/v3Core.test.ts` and `npm run build`.
