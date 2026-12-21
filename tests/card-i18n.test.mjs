import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCardSvg, estimateEm, fitSize, shorten } from '../netlify/functions/_lib/card.mjs';

globalThis.window = globalThis;
await import('../public/i18n.js');
const I18N = globalThis.window.I18N;

const REPORT = {
  edition: { week_start: '2026-12-20', label: '2026-52', methodology_version: '7.2', next_refresh: '2026-12-27' },
  entity: { id: 'e1', slug: 'brand', name: '아주아주아주긴이름의테스트브랜드이름입니다', type: 'restaurant' },
  consensus: { matched: 4, total: 6, verdict: 'most', pick_score: 70, grade: 'B' },
  primary: { key: 'c', name_ko: '외식 프랜차이즈', name_en: 'Restaurant Chains', rank: 12, total: 236, previous_rank: 14, delta: 2 },
  surfaces: [
    { model_id: 'openai/gpt-6-luna', weight: 25, trials: 32, mentions: 6, rate: 6 / 32, weakest: false },
    { model_id: 'serpapi/naver-ai-mode', weight: 8, trials: 32, mentions: 1, rate: 1 / 32, weakest: true }
  ],
  citations: { domains: [{ domain: 'blog.naver.com', type: 'portal', responses: 15 }], types: [] },
  homework: []
};

test('buildCardSvg: 4개 언어 모두 1080×1350 SVG 와 출처 표기를 포함', () => {
  for (const lang of ['kr', 'en', 'jp', 'es']) {
    const svg = buildCardSvg(REPORT, lang);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1080" height="1350"/);
    assert.match(svg, /출처: GenRank\.com/);
    assert.ok(svg.includes('4') && svg.includes('/ 6'));
    assert.ok(svg.length > 1500);
  }
});

test('buildCardSvg: XML 특수문자를 이스케이프한다', () => {
  const r = { ...REPORT, entity: { ...REPORT.entity, name: 'A&B <Test> "Q"' } };
  const svg = buildCardSvg(r, 'en');
  assert.ok(svg.includes('A&amp;B &lt;Test&gt; &quot;Q&quot;'));
  assert.ok(!svg.includes('<Test>'));
});

test('fitSize / shorten: 긴 글자는 줄어들고 잘린다', () => {
  assert.ok(fitSize('아주아주 긴 브랜드 이름', 200, 100) < 100);
  assert.equal(fitSize('짧음', 900, 100), 100);
  assert.ok(estimateEm('한글') > estimateEm('ab'));
  assert.ok(shorten('가나다라마바사아자차카타파하가나다라마바사', 8).endsWith('…'));
});

test('i18n: 4개 언어가 모두 있고 핵심 키가 빠짐없다', () => {
  const langs = Object.keys(I18N);
  assert.deepEqual(langs.sort(), ['en', 'es', 'jp', 'kr']);
  const baseKeys = Object.keys(I18N.kr.t).sort();
  const hwKeys = Object.keys(I18N.kr.hw).sort();
  for (const l of langs) {
    assert.deepEqual(Object.keys(I18N[l].t).sort(), baseKeys, `${l} t keys mismatch`);
    assert.deepEqual(Object.keys(I18N[l].hw).sort(), hwKeys, `${l} hw keys mismatch`);
    for (const k of baseKeys) assert.ok(typeof I18N[l].t[k] === 'string' && I18N[l].t[k].length > 0, `${l}.${k}`);
    assert.ok(I18N[l].htmlLang && I18N[l].short && I18N[l].ai);
    assert.equal(typeof I18N[l].hw.weak_ai.body, 'function');
  }
});

test('i18n: 숙제 템플릿이 변수로 문장을 완성한다', () => {
  for (const l of Object.keys(I18N)) {
    const hw = I18N[l].hw;
    const w = hw.weak_ai.body({ trials: 32, mentions: 1, pct: 3, weight: 8 }, 'AI X');
    assert.ok(w.includes('32') && w.includes('AI X') && w.includes('8'), `${l} weak_ai`);
    const s = hw.source_gap.body({ domains: [{ domain: 'a.com', responses: 3 }] });
    assert.ok(s.includes('a.com'), `${l} source_gap`);
    const q = hw.question_gap.body({ question: 'Q?', pct: 10, rank: 2 });
    assert.ok(q.includes('Q?') && q.includes('10'), `${l} question_gap`);
    const m = hw.momentum.title({ dir: 'up', delta: 2, prev: 4, rank: 2 });
    assert.ok(m.includes('2'), `${l} momentum`);
  }
});
