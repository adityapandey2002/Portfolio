import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScrollFillProgress, computeStaggeredRowProgress } from './scrollFill';

test('computeScrollFillProgress transitions smoothly from 0 to 1 as section scrolls up', () => {
  const vh = 900;
  // Below entry threshold (top = 900 > 0.9 * 900 = 810)
  assert.equal(computeScrollFillProgress(900, vh), 0);
  assert.equal(computeScrollFillProgress(810, vh), 0);

  // Midpoint between 810 and 252 is 531
  const mid = computeScrollFillProgress(531, vh);
  assert.ok(mid > 0.48 && mid < 0.52, `Expected ~0.5, got ${mid}`);

  // At or past end threshold (252)
  assert.equal(computeScrollFillProgress(252, vh), 1);
  assert.equal(computeScrollFillProgress(-120, vh), 1);
});

test('computeScrollFillProgress returns 1 for degenerate viewport heights', () => {
  assert.equal(computeScrollFillProgress(400, 0), 1);
  assert.equal(computeScrollFillProgress(400, -10), 1);
});

test('computeStaggeredRowProgress cascades monotonically across rows', () => {
  const r0 = computeStaggeredRowProgress(0.35, 0, 4);
  const r1 = computeStaggeredRowProgress(0.35, 1, 4);
  const r2 = computeStaggeredRowProgress(0.35, 2, 4);
  const r3 = computeStaggeredRowProgress(0.35, 3, 4);

  assert.ok(r0 > r1 && r1 > r2 && r2 >= r3);
  assert.equal(computeStaggeredRowProgress(0, 0, 4), 0);
  assert.equal(computeStaggeredRowProgress(1, 3, 4), 1);
});
