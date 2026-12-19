import test from 'node:test';
import assert from 'node:assert/strict';
import { isV3Path, toV3CitationHref, v3Href } from './routes';
import { getV3RouteDefaultTheme, resolveV3Theme, toggleV3Theme } from './theme';
import { evaluateTerminalCommand } from './terminalEngine';

test('v3 route helpers scope internal routes cleanly and preserve external URLs', () => {
  assert.equal(isV3Path('/v3'), true);
  assert.equal(isV3Path('/v3/work/biharkaswaad'), true);
  assert.equal(isV3Path('/v3/health'), true);
  assert.equal(isV3Path('/'), false);
  assert.equal(isV3Path('/work'), false);
  assert.equal(isV3Path('/v30'), false);

  assert.equal(v3Href('/'), '/v3');
  assert.equal(v3Href('/work'), '/v3/work');
  assert.equal(v3Href('/work/biharkaswaad'), '/v3/work/biharkaswaad');
  assert.equal(v3Href('/#dispatch'), '/v3#dispatch');
  assert.equal(v3Href('#experience'), '/v3#experience');
  assert.equal(v3Href('/v3/health'), '/v3/health');
  assert.equal(v3Href('https://biharkaswaad.in'), 'https://biharkaswaad.in');
  assert.equal(v3Href('mailto:adityapandey.adu@gmail.com'), 'mailto:adityapandey.adu@gmail.com');
  assert.equal(toV3CitationHref('/work/vhsnd-pipeline'), '/v3/work/vhsnd-pipeline');
});

test('v3 theme resolver applies V1 route defaults and supports explicit toggle overrides', () => {
  assert.equal(getV3RouteDefaultTheme('/v3'), 'cyberpunk');
  assert.equal(getV3RouteDefaultTheme('/v3/work'), 'cyberpunk');
  assert.equal(getV3RouteDefaultTheme('/v3/ask'), 'cyberpunk');
  assert.equal(getV3RouteDefaultTheme('/v3/contact'), 'cyberpunk');
  assert.equal(getV3RouteDefaultTheme('/v3/health'), 'light');
  assert.equal(getV3RouteDefaultTheme('/health'), 'light');

  assert.equal(resolveV3Theme('/v3', null), 'cyberpunk');
  assert.equal(resolveV3Theme('/v3/health', null), 'light');
  assert.equal(resolveV3Theme('/v3', 'light'), 'light');
  assert.equal(resolveV3Theme('/v3/health', 'cyberpunk'), 'cyberpunk');

  assert.equal(toggleV3Theme('cyberpunk'), 'light');
  assert.equal(toggleV3Theme('light'), 'cyberpunk');
});

test('v3 terminal engine lists BiharKaSwaad Jan 2025 – Jul 2025 Full-Time Internship and handles effects', () => {
  const exp = evaluateTerminalCommand('experience');
  assert.equal(exp.lines.length, 4);
  const fullText = exp.lines.map((l) => l.segments.map((s) => s.text).join('')).join('\n');
  assert.match(fullText, /BiharKaSwaad.*Full-Time Internship.*Jan 2025 – Jul 2025/);
  assert.match(fullText, /Piramal Foundation.*Jul 2025 – Present/);

  assert.deepEqual(evaluateTerminalCommand('projects').effect, {
    type: 'navigate',
    href: '/v3/work',
  });
  assert.deepEqual(evaluateTerminalCommand('health').effect, {
    type: 'navigate',
    href: '/v3/health',
  });
  assert.deepEqual(evaluateTerminalCommand('theme').effect, { type: 'toggle-theme' });
  assert.deepEqual(evaluateTerminalCommand('replay').effect, { type: 'replay-preloader' });
  assert.deepEqual(evaluateTerminalCommand('clear').effect, { type: 'clear' });
});

test('v3 terminal engine preserves untrusted input strictly as plain text segments', () => {
  const res = evaluateTerminalCommand('echo <img src=x onerror=alert(1)>');
  assert.equal(res.lines.length, 1);
  assert.equal(res.lines[0].segments[0].text, '<img src=x onerror=alert(1)>');

  const unknown = evaluateTerminalCommand('<script>alert(1)</script>');
  assert.equal(unknown.lines[0].segments[0].tone, 'error');
  assert.match(unknown.lines[0].segments[0].text, /command not found/);
});
