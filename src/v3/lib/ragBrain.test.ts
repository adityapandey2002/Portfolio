import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAG_BRAIN_DOMAINS,
  RAG_SCOPE_OPTIONS,
  RAG_TOPIC_GROUPS,
  RAG_TOTAL_DOCS,
  detectProjectSlugFromPath,
  formatRagGatewayLabel,
  parseAskSseFrame,
  resolveRagCitation,
} from './ragBrain';
import { PORTFOLIO_SYSTEMS } from '@/lib/data/systems';

test('RAG brain metadata covers every portfolio system plus core profile records', () => {
  assert.equal(RAG_SCOPE_OPTIONS.length, PORTFOLIO_SYSTEMS.length);
  const domainSum = RAG_BRAIN_DOMAINS.reduce((sum, d) => sum + d.count, 0);
  assert.equal(domainSum, PORTFOLIO_SYSTEMS.length);
  assert.equal(RAG_TOTAL_DOCS, PORTFOLIO_SYSTEMS.length + 5);
  assert.ok(RAG_TOPIC_GROUPS.length >= 4);
});

test('resolveRagCitation preserves external GitHub links and scopes internal links to /v3', () => {
  const internal = resolveRagCitation({
    title: 'BiharKaSwaad',
    href: '/work/biharkaswaad',
    tag: 'Commerce',
  });
  assert.equal(internal.isExternal, false);
  assert.equal(internal.href, '/v3/work/biharkaswaad');

  const external = resolveRagCitation({
    title: 'GitHub: biharkaswaad',
    href: 'https://github.com/adityapandey2002/biharkaswaad',
    tag: 'Source Repo',
    external: true,
  });
  assert.equal(external.isExternal, true);
  assert.equal(external.href, 'https://github.com/adityapandey2002/biharkaswaad');
});

test('parseAskSseFrame parses text, meta, [DONE], and ignores malformed frames', () => {
  assert.deepEqual(parseAskSseFrame('data: {"text":"Hello "}'), { text: 'Hello ' });
  assert.deepEqual(parseAskSseFrame('data: [DONE]'), { done: true });
  assert.equal(parseAskSseFrame('data: {bad json'), null);
  assert.equal(parseAskSseFrame(': heartbeat'), null);

  const meta = parseAskSseFrame(
    'data: {"meta":{"gateway":"local-rag","sources":[{"title":"Health","href":"/health","tag":"Field"}],"followUps":["Next?"]}}',
  );
  assert.equal(meta?.meta?.gateway, 'local-rag');
  assert.equal(meta?.meta?.sources?.[0]?.tag, 'Field');
  assert.equal(meta?.meta?.followUps?.[0], 'Next?');
});

test('detectProjectSlugFromPath identifies project detail pages accurately', () => {
  assert.equal(detectProjectSlugFromPath('/v3/work/biharkaswaad'), 'biharkaswaad');
  assert.equal(detectProjectSlugFromPath('/work/matru-suraksha'), 'matru-suraksha');
  assert.equal(detectProjectSlugFromPath('/v3/work/does-not-exist'), '');
  assert.equal(detectProjectSlugFromPath('/v3/health'), '');
  assert.equal(formatRagGatewayLabel('groq'), 'LLM + Verified Knowledge');
  assert.equal(formatRagGatewayLabel('local-rag'), 'Verified Knowledge Base');
});
