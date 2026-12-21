/**
 * AI 추천 점검서 (AI Pick Check) — Netlify Function v2 API 라우터
 *
 *   GET /api/health                 상태 확인
 *   GET /api/meta                   이번 주 에디션·패널·방법론
 *   GET /api/home                   홈: 에디션, 카테고리별 1위, 많이 점검한 브랜드
 *   GET /api/search?q=              브랜드 후보 검색 (/entities/search)
 *   GET /api/report?id=&track=1     점검서 (overview + matrix + history + citations + 질문 발췌)
 *   GET /api/card?id=&lang=         공유 카드 SVG (1080×1350)
 *
 * API 키는 이 함수(서버)의 환경변수에서만 읽는다. 브라우저에는 키가 전달되지 않는다.
 */
import { GenRankError } from './_lib/genrank.mjs';
import { getEdition, getModels, getHome, searchEntities, getReport, bumpTrending } from './_lib/service.mjs';
import { buildCardSvg } from './_lib/card.mjs';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store'
};

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function routeOf(req) {
  const url = new URL(req.url);
  let path = url.pathname;
  const marker = '/api';
  const at = path.indexOf(marker);
  if (at >= 0) path = path.slice(at + marker.length);
  path = path.replace(/^\/+/, '').replace(/\/+$/, '');
  return { url, path };
}

function errorResponse(err) {
  // 측정 전 브랜드: 오류가 아니라 정상적인 "아직 순위 없음" 상태 (브라우저 콘솔 오류 없이 안내 화면으로)
  if (err && err.code === 'NOT_MEASURED') {
    return json(200, { ok: false, error: { code: 'NOT_MEASURED' } });
  }
  if (err instanceof GenRankError) {
    const status = err.status >= 400 && err.status < 600 ? err.status : 502;
    return json(status, {
      ok: false,
      error: {
        code: err.code || 'GENRANK_ERROR',
        source: 'genrank',
        retry_after_seconds: err.retry_after_seconds,
        retry_at: err.retry_at
      }
    });
  }
  const status = Number(err && err.status) || 500;
  return json(status, {
    ok: false,
    error: { code: (err && err.code) || 'INTERNAL_ERROR' }
  });
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return json(405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED' } });
  }
  const { url, path } = routeOf(req);

  try {
    if (path === 'health' || path === '') {
      return json(200, { ok: true, service: 'ai-pick-check', time: new Date().toISOString() });
    }

    if (path === 'meta') {
      const [ed, models] = await Promise.all([getEdition(), getModels()]);
      return json(200, { ok: true, edition: ed, models });
    }

    if (path === 'home') {
      const home = await getHome();
      return json(200, { ok: true, ...home });
    }

    if (path === 'search') {
      const q = url.searchParams.get('q') || '';
      const result = await searchEntities(q);
      return json(200, { ok: true, ...result });
    }

    if (path === 'report') {
      const id = url.searchParams.get('id') || '';
      const report = await getReport(id);
      if (!report) return json(400, { ok: false, error: { code: 'VALIDATION_ERROR', field: 'id' } });
      if (url.searchParams.get('track') === '1' && !report.cached) await bumpTrending(report);
      return json(200, { ok: true, ...report });
    }

    if (path === 'card') {
      const id = url.searchParams.get('id') || '';
      const lang = ['kr', 'en', 'jp', 'es'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'kr';
      const report = await getReport(id);
      if (!report) return json(400, { ok: false, error: { code: 'VALIDATION_ERROR', field: 'id' } });
      const svg = buildCardSvg(report, lang);
      return new Response(svg, {
        status: 200,
        headers: {
          'content-type': 'image/svg+xml; charset=utf-8',
          'cache-control': 'public, max-age=600',
          'x-content-type-options': 'nosniff'
        }
      });
    }

    return json(404, { ok: false, error: { code: 'NOT_FOUND' } });
  } catch (err) {
    return errorResponse(err);
  }
};
