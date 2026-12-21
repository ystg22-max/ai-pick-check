import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isoWeekLabel,
  editionInfo,
  pickPrimaryCategory,
  pickTopQuestion,
  pickWeakestQuestion,
  computePickScore,
  verdictOf,
  extractQuotes,
  citationTypeTotals,
  buildReport,
  buildHomework
} from '../netlify/functions/_lib/diagnose.mjs';

const ENTITY = {
  id: 'e1',
  slug: 'brand-one',
  name: '브랜드원',
  type: 'restaurant',
  description: '테스트 브랜드',
  website: null,
  score_summary: { inclusion_rate_4w: 0.3, trials_4w: 100, mentions_4w: 30, questions: 3 }
};

const OVERVIEW = {
  meta: { methodology_version: '7.2', week_start: '2026-12-20' },
  entity: ENTITY,
  categories: [
    { key: 'cat-big', name_ko: '큰 분류', name_en: 'Big', level: 1, rank: 300, total: 28000, score: 50, questions: 4, mentions_4w: 99 },
    { key: 'cat-main', name_ko: '외식 프랜차이즈', name_en: 'Restaurant Chains', level: 2, rank: 3, total: 236, score: 92.4, questions: 3, mentions_4w: 30 },
    { key: 'cat-sub', name_ko: '간편식', name_en: 'Ready Meals', level: 3, rank: 2, total: 441, score: 40, questions: 1, mentions_4w: 40 }
  ],
  questions: [
    { slug: 'q1', text: '질문 하나', inclusion_rate_4w: 0.9, mean_rank: 2.1 },
    { slug: 'q2', text: '질문 둘', inclusion_rate_4w: 0.1, mean_rank: 5 },
    { slug: 'q3', text: '질문 셋', inclusion_rate_4w: 0.5, mean_rank: 3 }
  ],
  co_mentions: [{ name: '옆브랜드', slug: '옆브랜드', answers: 12 }],
  regions: [],
  trend: []
};

const MATRIX = {
  surfaces: [
    { model_id: 'm1', name: 'AI One', role: 'scored', weight: 25 },
    { model_id: 'm2', name: 'AI Two', role: 'scored', weight: 23 },
    { model_id: 'm3', name: 'AI Three', role: 'scored', weight: 19 },
    { model_id: 'm4', name: 'AI Four', role: 'scored', weight: 16 },
    { model_id: 'm5', name: 'AI Five', role: 'scored', weight: 9 },
    { model_id: 'm6', name: 'AI Six', role: 'scored', weight: 8 }
  ],
  rows: [
    { id: 'other1', slug: 'other1', name: '1위브랜드', rank: 1, pinned: false, cells: [] },
    { id: 'e1', slug: 'brand-one', name: '브랜드원', rank: 2, pinned: true, cells: [
      { model_id: 'm1', trials: 32, mentions: 6 },
      { model_id: 'm2', trials: 32, mentions: 0 },
      { model_id: 'm3', trials: 32, mentions: 4 },
      { model_id: 'm4', trials: 32, mentions: 4 },
      { model_id: 'm5', trials: 32, mentions: 3 },
      { model_id: 'm6', trials: 32, mentions: 1 }
    ] }
  ]
};

const HISTORY = {
  entities: [
    { id: 'other1', slug: 'other1', name: '1위브랜드', current_rank: 1 },
    { id: 'e1', slug: 'brand-one', name: '브랜드원', current_rank: 3 }
  ],
  points: [
    { week_start: '2026-12-06', entity_id: 'e1', rank: 5, score: 70 },
    { week_start: '2026-12-13', entity_id: 'e1', rank: 6, score: 72 },
    { week_start: '2026-12-20', entity_id: 'e1', rank: 3, score: 92.4 }
  ]
};

const CITATIONS = {
  types: [
    { type: 'portal', by_model: [{ responses: 7 }, { responses: 5 }] },
    { type: 'community', by_model: [{ responses: 3 }, { responses: 2 }] },
    { type: 'shopping', by_model: [{ responses: 0 }] }
  ],
  domains: [
    { domain: 'blog.naver.com', type: 'portal', responses: 15, models: 3, questions: 8 },
    { domain: 'a-ha.io', type: 'community', responses: 6, models: 4, questions: 4 }
  ]
};

const QUOTES = { question: { slug: 'q1', text: '질문 하나' }, items: [{ model_id: 'm3', text: '브랜드원이 추천되었습니다.' }] };
const MODELS = MATRIX.surfaces.map((s) => ({ model_id: s.model_id, name: s.name, provider: 'test', weight: s.weight }));

test('isoWeekLabel: 일요일 시작 주 → 그 주 토요일의 ISO 주차', () => {
  assert.equal(isoWeekLabel('2026-12-20'), '2026-52');
  assert.equal(isoWeekLabel(''), '');
  assert.equal(isoWeekLabel('bad'), '');
});

test('editionInfo: 다음 갱신은 다음 일요일 00:00 KST', () => {
  const ed = editionInfo('2026-12-20', '7.2', null);
  assert.equal(ed.label, '2026-52');
  assert.equal(ed.next_refresh, '2026-12-27');
  assert.equal(ed.next_refresh_at, '2026-12-26T15:00:00.000Z');
});

test('pickPrimaryCategory: 최근 4주 언급이 가장 많은 하위 카테고리 (동률이면 질문 수 → 백분위)', () => {
  const c = pickPrimaryCategory(OVERVIEW.categories);
  assert.equal(c.key, 'cat-sub'); // mentions_4w 40 > 30 (레벨 1 제외)
  const c2 = pickPrimaryCategory([
    { key: 'a', level: 2, rank: 1, total: 236, questions: 3, mentions_4w: 42 },
    { key: 'b', level: 2, rank: 36, total: 2195, questions: 9, mentions_4w: 20 }
  ]);
  assert.equal(c2.key, 'a');
  const c3 = pickPrimaryCategory([
    { key: 'x', level: 2, rank: 1, total: 236, questions: 5, mentions_4w: 10 },
    { key: 'y', level: 2, rank: 6, total: 145, questions: 2, mentions_4w: 10 }
  ]);
  assert.equal(c3.key, 'x');
  assert.equal(pickPrimaryCategory([]), null);
});

test('질문 선택: 대표 질문은 언급률 최고, 약한 질문은 언급률 최저', () => {
  assert.equal(pickTopQuestion(OVERVIEW.questions).slug, 'q1');
  assert.equal(pickWeakestQuestion(OVERVIEW.questions).slug, 'q2');
});

test('computePickScore / verdictOf', () => {
  assert.deepEqual(computePickScore(6, 6, 0.3141), { score: 85, grade: 'A' });
  assert.equal(computePickScore(4, 6, 0.1731).score, 54);
  assert.equal(computePickScore(0, 6, 0).grade, 'D');
  assert.equal(computePickScore(0, 0, 0).grade, 'D');
  assert.equal(verdictOf(6, 6), 'unanimous');
  assert.equal(verdictOf(4, 6), 'most');
  assert.equal(verdictOf(1, 6), 'some');
  assert.equal(verdictOf(0, 6), 'none');
});

test('extractQuotes: 브랜드를 언급한 응답에서 문장을 발췌하고 중복 모델을 건너뛴다', () => {
  const results = {
    responses: [
      { model_id: 'm1', response_text: '첫 문장입니다. 브랜드원은 가성비가 좋습니다. 다음 문장.', entities: [{ id: 'e1', name: '브랜드원' }] },
      { model_id: 'm1', response_text: '브랜드원 또 나옴.', entities: [{ id: 'e1', name: '브랜드원' }] },
      { model_id: 'm2', response_text: '브랜드원 언급 없음.', entities: [{ id: 'x', name: '다른것' }] },
      { model_id: 'm3', response_text: '**브랜드원**을 추천합니다!', entities: [{ id: 'e1', name: '브랜드원' }] }
    ]
  };
  const q = extractQuotes(results, 'e1', '브랜드원', 2);
  assert.equal(q.length, 2);
  assert.equal(q[0].model_id, 'm1');
  assert.match(q[0].text, /브랜드원은 가성비가 좋습니다/);
  assert.equal(q[1].model_id, 'm3');
  assert.ok(!q[1].text.includes('**'));
});

test('citationTypeTotals: 유형별 합계에서 0은 제외하고 내림차순', () => {
  assert.deepEqual(citationTypeTotals(CITATIONS), [
    { type: 'portal', responses: 12 },
    { type: 'community', responses: 5 }
  ]);
});

test('buildReport: 6곳 중 추천 수·최약 AI·순위 변화·차트 시리즈를 만든다', () => {
  const r = buildReport({
    entity: ENTITY, overview: OVERVIEW, matrix: MATRIX, history: HISTORY, citations: CITATIONS,
    quotes: QUOTES, models: MODELS, edition: { week_start: '2026-12-20', methodology_version: '7.2' }
  });
  assert.equal(r.consensus.matched, 5);
  assert.equal(r.consensus.total, 6);
  assert.equal(r.consensus.verdict, 'most');
  assert.equal(r.surfaces.find((s) => s.weakest).model_id, 'm2');
  assert.equal(r.primary.key, 'cat-sub');
  assert.equal(r.primary.rank, 2);
  assert.equal(r.primary.previous_rank, 6);
  assert.equal(r.primary.delta, 4);
  assert.equal(r.primary.points.length, 3);
  assert.equal(r.series.length, 2);
  assert.equal(r.questions.length, 3);
  assert.equal(r.weakest_question.slug, 'q2');
  assert.deepEqual(r.citations.types, [{ type: 'portal', responses: 12 }, { type: 'community', responses: 5 }]);
  assert.equal(r.leaders[0].name, '1위브랜드');
  assert.equal(r.quotes.items.length, 1);
});

test('buildHomework: 데이터에서 결정적으로 3개를 고른다', () => {
  const r = buildReport({
    entity: ENTITY, overview: OVERVIEW, matrix: MATRIX, history: HISTORY, citations: CITATIONS,
    quotes: QUOTES, models: MODELS, edition: { week_start: '2026-12-20', methodology_version: '7.2' }
  });
  const hw = buildHomework(r);
  assert.equal(hw.length, 3);
  // 상위 4계단 상승 → weak_ai, momentum, source_gap
  assert.deepEqual(hw.map((h) => h.key), ['weak_ai', 'momentum', 'source_gap']);
  assert.equal(hw[0].vars.model_id, 'm2');
  assert.equal(hw[0].vars.mentions, 0);
  assert.equal(hw[1].vars.dir, 'up');
  assert.equal(hw[1].vars.delta, 4);
  assert.equal(hw[2].vars.domains[0].domain, 'blog.naver.com');
});

test('buildHomework: 순위 변동이 작으면 기존 우선순위(weak_ai → source → question)', () => {
  const history = { ...HISTORY, points: [
    { week_start: '2026-12-13', entity_id: 'e1', rank: 3, score: 72 },
    { week_start: '2026-12-20', entity_id: 'e1', rank: 2, score: 92.4 }
  ] };
  const r = buildReport({
    entity: ENTITY, overview: OVERVIEW, matrix: MATRIX, history, citations: CITATIONS,
    quotes: QUOTES, models: MODELS, edition: { week_start: '2026-12-20', methodology_version: '7.2' }
  });
  const hw = buildHomework(r);
  assert.deepEqual(hw.map((h) => h.key), ['weak_ai', 'source_gap', 'question_gap']);
  assert.equal(hw[2].vars.question, '질문 둘');
  assert.equal(hw[2].vars.pct, 10);
});
