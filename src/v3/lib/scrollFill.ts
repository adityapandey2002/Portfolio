/**
 * Pure scroll-linked progress math for V3 scroll-reveal visual elements
 * (such as the Verified Capability Profile ruler-tick bars and radar).
 */

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Computes normalized 0..1 reveal progress for a section given its bounding
 * rect relative to the viewport.
 *
 * - `0` when the section top is at or below `startFraction * viewportHeight`
 * - `1` once the section top has scrolled up to or past `endFraction * viewportHeight`
 */
export function computeScrollFillProgress(
  rectTop: number,
  viewportHeight: number,
  startFraction = 0.9,
  endFraction = 0.28,
): number {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return 1;
  const startY = viewportHeight * startFraction;
  const endY = viewportHeight * endFraction;
  const span = startY - endY;
  if (span <= 0) return rectTop <= startY ? 1 : 0;
  return clamp01((startY - rectTop) / span);
}

/**
 * Maps an overall 0..1 section progress to a staggered eased 0..1 progress
 * for an individual bar/row index so rows cascade smoothly down the list.
 */
export function computeStaggeredRowProgress(
  sectionProgress: number,
  rowIndex: number,
  totalRows: number,
  staggerShare = 0.36,
): number {
  const p = clamp01(sectionProgress);
  if (totalRows <= 1) return easeOutCubic(p);

  const clampedShare = Math.min(Math.max(staggerShare, 0), 0.7);
  const windowSize = 1 - clampedShare;
  const step = clampedShare / (totalRows - 1);
  const start = rowIndex * step;
  const local = (p - start) / Math.max(windowSize, 0.001);
  return easeOutCubic(local);
}
