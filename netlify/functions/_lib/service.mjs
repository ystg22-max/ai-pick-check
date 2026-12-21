/**
 * 데이터 조합 계층 — GenRank.com API 호출 + 주간 스냅샷 캐시
 *
 * 호출 한도(분 30 · 일 1,000 · 월 10,000)를 지키기 위해
 *  - 에디션(측정 주)은 30분에 한 번만 /runs 로 확인
 *  - 같은 에디션·같은 브랜드의 점검서는 한 번 만들면 그 주 동안 캐시에서 반환 (추가 호출 0)
 *  - 카테고리 인용 출처는 카테고리·에디션 단위로 공유 캐시
 *  - AI 답변 발췌는 브랜드·에디션 단위로 캐시
 */
import { genrankGet } from './genrank.mjs';
import { cacheGet, cacheSet, cached } from './cache.mjs';
import {
  buildReport,
  buildHomework,
  editionInfo,
  pickPrimaryCategory,
  pickTopQuestion,
  extractQuotes
} from './diagnose.mjs';

export const DATA_LANGUAGE = 'ko'; // GenRank 한국 지수(주간, v7.2) — 월간 북미·일본 지수와 섞지 않는다
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const TTL = {
  edition: 30 * MIN,
  editionRunning: 5 * MIN,
  search: DAY,
  report: 8 * DAY,
  citations: 8 * DAY,
  quotes: 8 * DAY,
  models: 7 * DAY,
  categories: 7 * DAY,
  trend: 8 * DAY
};

/** 이번 주 홈에 보여 줄 카테고리 (GenRank 한국 지수 level-2, 2026-52주 기준) */
const FEATURED_KEYS = [
  'services-restaurant-brands',
  'services-home',
  'software-ai',
  'products-beauty',
  'content-tv',
  'services-education',
  'products-fashion',
  'services-fitness',
  'services-travel',
  'content-film'
];

export async function getEdition() {
  const hit = await cacheGet('edition:v1');
  if (hit) return hit;
  const { data } = await genrankGet('/runs', { language: DATA_LANGUAGE, scope: 'national', weeks: 4 });
  const runs = (data.runs || []).filter((r) => r && r.week_start);
  const done = runs.find((r) => r.status === 'completed');
  const cur = done || runs[0] || {};
  const ed = {
    week_start: cur.week_start || null,
    methodology_version: data.meta?.methodology_version || null,
    run_status: cur.status || null,
    completed_at: cur.completed_at || null,
    detected_at: new Date().toISOString()
  };
  await cacheSet('edition:v1', ed, ed.run_status === 'completed' ? TTL.edition : TTL.editionRunning);
  return ed;
}

export async function getModels() {
  const { value } = await cached('models:v1:ko:national', TTL.models, async () => {
    const { data } = await genrankGet('/models', { language: DATA_LANGUAGE, scope: 'national' });
    return (data.models || []).map((m) => ({ model_id: m.model_id, name: m.name, provider: m.provider || null, weight: m.weight ?? null }));
  });
  return value || [];
}

export async function getCategoriesKo() {
  const { value } = await cached('categories:v1:ko', TTL.categories, async () => {
    const { data } = await genrankGet('/categories', { language: DATA_LANGUAGE, limit: 1000 });
    return { total: data.total ?? null, categories: (data.categories || []).map((c) => ({
      key: c.key, name_ko: c.name_ko, name_en: c.name_en, level: c.level, parent_key: c.parent_key || null,
      questions: c.questions ?? null, brands: c.brands ?? null,
      leaders: (c.leaders || []).slice(0, 3).map((l) => ({ id: l.id, slug: l.slug, name: l.name, score: l.score ?? null }))
    })) };
  });
  return value || { total: null, categories: [] };
}

/** 지역 슬러그 → 표시 이름 (주 1회 캐시, 큰 응답에서 이름만 저장) */
export async function getRegionNames() {
  const { value } = await cached('regions:v1:ko', TTL.categories, async () => {
    const { data } = await genrankGet('/regions', { language: DATA_LANGUAGE });
    const map = {};
    for (const r of data.regions || []) {
      if (r && r.slug) map[r.slug] = { name_ko: r.name_ko || null, name_en: r.name_en || null, level: r.level || null };
    }
    return map;
  });
  return value || {};
}

async function getCitations(catKey, editionKey) {
  const { value } = await cached(`citations:v1:${editionKey}:${catKey}`, TTL.citations, async () => {
    const { data } = await genrankGet(`/categories/${encodeURIComponent(catKey)}/citations`, { language: DATA_LANGUAGE, limit: 10 });
    return data;
  });
  return value;
}

async function getQuotes(entityId, entityName, question, editionKey) {
  const { value } = await cached(`quotes:v1:${editionKey}:${entityId}`, TTL.quotes, async () => {
    const { data } = await genrankGet(`/questions/${encodeURIComponent(question.slug)}/results`, { language: DATA_LANGUAGE });
    const items = extractQuotes(data, entityId, entityName, 2);
    return { question: { slug: question.slug, text: question.text }, items };
  });
  return value;
}

export function cleanQuery(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001f\u007f<>`"'\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export function cleanEntityId(raw) {
  const s = String(raw || '').trim().slice(0, 80);
  if (!/^[0-9a-fA-F-]{36}$/.test(s) && !/^[0-9A-Za-z가-힣._~%-]{1,80}$/.test(s)) return null;
  return s;
}

export async function searchEntities(rawQuery) {
  const query = cleanQuery(rawQuery);
  if (!query) return { query: '', candidates: [] };
  const domainLike = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(query);
  const norm = domainLike ? query.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase() : query;

  const { value } = await cached(`search:v1:${domainLike ? 'domain' : 'q'}:${norm}`, TTL.search, async () => {
    const params = { language: DATA_LANGUAGE, limit: 12 };
    if (domainLike) params.domain = norm;
    else params.q = query;
    let { data } = await genrankGet('/entities/search', params);
    let list = data.entities || [];
    if (!list.length && domainLike) {
      ({ data } = await genrankGet('/entities/search', { language: DATA_LANGUAGE, q: norm, limit: 12 }));
      list = data.entities || [];
    }
    return list.slice(0, 8).map((e) => ({
      id: e.id,
      slug: e.slug,
      name: e.name,
      type: e.type || null,
      website: e.website || null,
      categories: (e.categories || []).slice(0, 2).map((c) => ({ key: c.key, name_ko: c.name_ko, name_en: c.name_en, level: c.level })),
      inclusion_rate_4w: e.score_summary?.inclusion_rate_4w ?? null,
      mentions_4w: e.score_summary?.mentions_4w ?? 0,
      trials_4w: e.score_summary?.trials_4w ?? 0,
      questions: e.score_summary?.questions ?? 0,
      match: e.match?.kind || null
    }));
  });
  return { query, domain: domainLike, candidates: value || [] };
}

async function buildFreshReport(id, ed) {
  const ov = await genrankGet(`/entities/${encodeURIComponent(id)}/overview`, { language: DATA_LANGUAGE });
  const overview = ov.data;
  const ent = overview.entity;
  if (!ent || !ent.id) {
    const err = new Error('entity not found');
    err.status = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }
  const primary = pickPrimaryCategory(overview.categories) || (overview.categories || [])[0];
  if (!primary || !primary.key) {
    const err = new Error('not measured in any category');
    err.status = 404;
    err.code = 'NOT_MEASURED';
    throw err;
  }
  const editionKey = ed.week_start || overview.meta?.week_start || 'unknown';

  const [matrixR, historyR, citations, models] = await Promise.all([
    genrankGet(`/categories/${encodeURIComponent(primary.key)}/matrix`, { language: DATA_LANGUAGE, pin: ent.id, limit: 15 }),
    genrankGet(`/categories/${encodeURIComponent(primary.key)}/history`, { language: DATA_LANGUAGE, weeks: 10, top: 10, entity: ent.id }),
    getCitations(primary.key, editionKey).catch(() => null),
    getModels().catch(() => [])
  ]);

  let quotes = null;
  const topQ = pickTopQuestion(overview.questions);
  if (topQ) {
    quotes = await getQuotes(ent.id, ent.name, topQ, editionKey).catch(() => null);
  }

  const report = buildReport({
    entity: ent,
    overview,
    matrix: matrixR.data,
    history: historyR.data,
    citations,
    quotes,
    models,
    edition: {
      week_start: editionKey,
      methodology_version: overview.meta?.methodology_version || ed.methodology_version
    }
  });
  report.homework = buildHomework(report);
  if (report.regions && report.regions.length) {
    const names = await getRegionNames().catch(() => ({}));
    for (const rg of report.regions) {
      const n = names[rg.region_slug];
      if (n) { rg.name_ko = n.name_ko; rg.name_en = n.name_en; }
    }
  }
  return report;
}

export async function getReport(rawId) {
  const id = cleanEntityId(rawId);
  if (!id) return null;
  const ed = await getEdition();
  const editionKey = ed.week_start || 'unknown';
  const key = `report:v4:${editionKey}:${id}`;
  const hit = await cacheGet(key);
  if (hit) return { ...hit, cached: true, stale: false };
  const report = await buildFreshReport(id, ed);
  await cacheSet(key, report, TTL.report);
  return { ...report, cached: false, stale: false };
}
export async function getHome() {
  const [ed, cats, models, trending] = await Promise.all([getEdition(), getCategoriesKo(), getModels(), getTrending()]);
  const list = cats.categories || [];
  const featured = FEATURED_KEYS.map((k) => list.find((c) => c.key === k))
    .filter(Boolean)
    .filter((c) => c.leaders && c.leaders.length)
    .map((c) => ({
      key: c.key,
      name_ko: c.name_ko,
      name_en: c.name_en,
      questions: c.questions,
      brands: c.brands,
      leader: c.leaders[0]
    }));
  return {
    edition: editionInfo(ed.week_start, ed.methodology_version),
    models,
    featured,
    trending
  };
}

export async function getTrending(ed) {
  const e = ed || (await getEdition());
  const key = `trend:v1:${e.week_start || 'unknown'}`;
  const map = (await cacheGet(key)) || {};
  return Object.values(map)
    .sort((a, b) => (b.n || 0) - (a.n || 0) || (a.first || 0) - (b.first || 0))
    .slice(0, 5)
    .map((x) => ({ id: x.id, name: x.name, slug: x.slug, n: x.n }));
}

export async function bumpTrending(report) {
  try {
    const ed = await getEdition();
    const key = `trend:v1:${ed.week_start || 'unknown'}`;
    const map = (await cacheGet(key)) || {};
    const id = report.entity.id;
    const cur = map[id] || { id, name: report.entity.name, slug: report.entity.slug, n: 0, first: Date.now() };
    cur.n = (cur.n || 0) + 1;
    cur.name = report.entity.name;
    cur.slug = report.entity.slug;
    map[id] = cur;
    // 상위 80개만 남긴다
    const kept = Object.values(map)
      .sort((a, b) => (b.n || 0) - (a.n || 0))
      .slice(0, 80);
    const next = {};
    for (const x of kept) next[x.id] = x;
    await cacheSet(key, next, TTL.trend);
  } catch (e) {
    /* 집계 실패는 점검서에 영향을 주지 않는다 */
  }
}
