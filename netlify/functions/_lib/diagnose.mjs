/**
 * AI 추천 점검서 — 진단 로직 (순수 함수, 네트워크·환경변수 없음)
 *
 * GenRank.com API v2 응답을 화면·공유 카드가 바로 쓸 수 있는 하나의 "점검서" 객체로 만든다.
 * 화면에 보이는 모든 숫자·순위는 API 응답 값에서만 파생하며, 이 파일이 새 숫자를 지어내지 않는다.
 */

/** 주 시작일(일요일, YYYY-MM-DD) → GenRank 에디션 표기 (예: 2026-52) — 그 주 토요일의 ISO 주차 */
export function isoWeekLabel(weekStart) {
  if (!weekStart || !/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) return '';
  const [y, m, d] = weekStart.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + 6)); // 일요일 시작 주 → 토요일
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-${String(weekNo).padStart(2, '0')}`;
}

export function editionInfo(weekStart, methodologyVersion, measuredAt) {
  const label = isoWeekLabel(weekStart);
  let nextRefresh = null;
  let nextRefreshAt = null;
  if (weekStart && /^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    const [y, m, d] = weekStart.split('-').map(Number);
    const nd = new Date(Date.UTC(y, m - 1, d + 7)); // 다음 주간 측정일 (일요일 00:00 KST)
    nextRefresh = nd.toISOString().slice(0, 10);
    // KST 자정 = UTC 전날 15:00
    const kstMidnight = new Date(Date.UTC(y, m - 1, d + 7, 0, 0, 0) - 9 * 3600 * 1000);
    nextRefreshAt = kstMidnight.toISOString();
  }
  return {
    week_start: weekStart || null,
    label,
    methodology_version: methodologyVersion || null,
    measured_at: measuredAt || null,
    next_refresh: nextRefresh,
    next_refresh_at: nextRefreshAt
  };
}

/** 이 브랜드가 가장 잘 나오는 카테고리 — 순위 백분위(rank ÷ total)가 낮을수록 우선, 동률이면 질문 수 많은 쪽 (하위 분류 우선) */
export function pickPrimaryCategory(categories) {
  const list = (categories || []).filter((c) => c && c.key);
  const ranked = list.filter((c) => typeof c.rank === 'number' && typeof c.total === 'number' && c.total > 0);
  if (!ranked.length) return list[0] || null;
  const deep = ranked.filter((c) => (c.level || 0) >= 2);
  const pool = deep.length ? deep : ranked;
  return pool
    .slice()
    .sort((a, b) => {
      const pa = a.rank / a.total;
      const pb = b.rank / b.total;
      if (pa !== pb) return pa - pb;
      return (b.questions || 0) - (a.questions || 0) || (a.level || 9) - (b.level || 9);
    })[0];
}

/** 최근 4주 언급률이 가장 높은(0보다 큰) 질문 — 대표 질문 1개 */
export function pickTopQuestion(questions) {
  const qs = (questions || []).filter((q) => q && q.slug);
  const positive = qs.filter((q) => (q.inclusion_rate_4w || 0) > 0);
  const pool = positive.length ? positive : qs;
  return pool.slice().sort((a, b) => (b.inclusion_rate_4w || 0) - (a.inclusion_rate_4w || 0))[0] || null;
}

/** 최근 4주 언급률이 가장 낮은 질문 — 이번 주 숙제용 */
export function pickWeakestQuestion(questions) {
  const qs = (questions || []).filter((q) => q && q.slug && typeof q.inclusion_rate_4w === 'number');
  if (!qs.length) return null;
  return qs.slice().sort((a, b) => a.inclusion_rate_4w - b.inclusion_rate_4w)[0];
}

/** AI 추천 점검 점수(자체 산식): 6곳 중 추천한 비율 60점 + 최근 4주 언급률(상한 50%) 40점 */
export function computePickScore(matched, total, inclusionRate) {
  if (!total) return { score: 0, grade: 'D' };
  const consensus = Math.max(0, Math.min(1, matched / total)) * 60;
  const inclusion = Math.max(0, Math.min(1, (inclusionRate || 0) / 0.5)) * 40;
  const score = Math.round(consensus + inclusion);
  const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : score >= 35 ? 'C' : 'D';
  return { score, grade };
}

export function verdictOf(matched, total) {
  if (!total) return 'none';
  if (matched >= total) return 'unanimous';
  if (matched / total >= 2 / 3) return 'most';
  if (matched >= 1) return 'some';
  return 'none';
}

/** /questions/{slug}/results 응답에서 이 브랜드를 언급한 문장을 발췌한다. */
export function extractQuotes(questionResults, entityId, entityName, max = 2) {
  const out = [];
  const responses = (questionResults && questionResults.responses) || [];
  const name = String(entityName || '').trim();
  for (const r of responses) {
    if (!r || !r.response_text) continue;
    const mentioned = (r.entities || []).some((e) => e && (e.id === entityId || e.name === name));
    if (!mentioned) continue;
    const text = String(r.response_text)
      .replace(/\*\*|__|`|#+\s*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const idx = name ? text.indexOf(name) : -1;
    let snippet;
    if (idx >= 0) {
      const isDelim = (ch) => '.!?。！？\n'.includes(ch);
      let start = idx;
      while (start > 0 && !isDelim(text[start - 1]) && idx - start < 90) start--;
      let end = idx + name.length;
      while (end < text.length && !isDelim(text[end]) && end - idx < 190) end++;
      snippet = text.slice(start, end + (end < text.length && isDelim(text[end]) ? 1 : 0)).trim();
    } else {
      snippet = text.slice(0, 150);
    }
    snippet = snippet.replace(/^[-•*\s:]+/, '').trim();
    if (snippet.length > 150) snippet = snippet.slice(0, 149).replace(/\s+\S*$/, '') + '…';
    if (snippet.length < 6) continue;
    if (out.some((o) => o.text === snippet || o.model_id === r.model_id)) continue;
    out.push({ model_id: r.model_id, text: snippet });
    if (out.length >= max) break;
  }
  return out;
}

/** 인용 유형별 합계: types[].by_model[].responses 합 */
export function citationTypeTotals(citations) {
  const types = (citations && citations.types) || [];
  return types
    .map((t) => ({
      type: t.type,
      responses: (t.by_model || []).reduce((s, m) => s + (Number(m.responses) || 0), 0)
    }))
    .filter((t) => t.responses > 0)
    .sort((a, b) => b.responses - a.responses);
}

/**
 * @param {object} input
 * @param {object} input.entity   overview.entity
 * @param {object} input.overview /entities/{id}/overview 응답
 * @param {object} input.matrix   /categories/{key}/matrix?pin= 응답
 * @param {object} input.history  /categories/{key}/history?entity= 응답
 * @param {object|null} input.citations /categories/{key}/citations 응답
 * @param {object|null} input.quotes { question: {slug,text}, items: [{model_id,text}] }
 * @param {Array|null} input.models /models 응답의 models
 * @param {object} input.edition  { week_start, methodology_version }
 */
export function buildReport({ entity, overview, matrix, history, citations, quotes, models, edition }) {
  const ent = overview?.entity || entity || {};
  const cats = overview?.categories || [];
  const primary = pickPrimaryCategory(cats) || { key: null, name_ko: '기타', name_en: 'Other', rank: null, total: null, score: null };

  const rows = matrix?.rows || [];
  const pinned = rows.find((r) => r.id === ent.id) || rows.find((r) => r.pinned) || null;
  const surfacesRaw = (matrix?.surfaces || []).filter((s) => s.role !== 'observed');
  const cells = pinned?.cells || [];
  const surfaces = surfacesRaw.map((s) => {
    const c = cells.find((x) => x.model_id === s.model_id) || {};
    const trials = Number(c.trials || 0);
    const mentions = Number(c.mentions || 0);
    return {
      model_id: s.model_id,
      name: s.name,
      role: s.role,
      weight: s.weight ?? null,
      trials,
      mentions,
      rate: trials ? mentions / trials : 0
    };
  });
  let weakest = null;
  for (const s of surfaces) {
    if (!weakest || s.rate < weakest.rate || (s.rate === weakest.rate && s.mentions < weakest.mentions)) weakest = s;
  }
  for (const s of surfaces) s.weakest = !!weakest && s.model_id === weakest.model_id;

  const total = surfaces.length;
  const matched = surfaces.filter((s) => s.mentions > 0).length;

  const ss = ent.score_summary || {};
  const inclusion = {
    rate: typeof ss.inclusion_rate_4w === 'number' ? ss.inclusion_rate_4w : null,
    trials: ss.trials_4w ?? null,
    mentions: ss.mentions_4w ?? null,
    questions: ss.questions ?? null
  };

  // 주간 순위 추이 — history(핀 고정 엔티티 포함) 우선, 없으면 overview.trend
  let points = ((history && history.points) || [])
    .filter((p) => p.entity_id === ent.id)
    .map((p) => ({ week_start: p.week_start, rank: p.rank, score: p.score }))
    .sort((a, b) => (a.week_start < b.week_start ? -1 : a.week_start > b.week_start ? 1 : 0));
  if (!points.length) {
    const tr = (overview?.trend || []).find((t) => t.category && t.category.key === primary.key);
    points = ((tr && tr.points) || []).map((p) => ({ week_start: p.week_start, rank: p.rank, score: p.score }));
  }
  const series = ((history && history.entities) || []).map((e) => ({
    id: e.id,
    name: e.name,
    current_rank: e.current_rank ?? null,
    current: e.id === ent.id,
    points: ((history.points || [])
      .filter((p) => p.entity_id === e.id)
      .map((p) => ({ week_start: p.week_start, rank: p.rank })))
  }));
  if (!series.some((s) => s.current) && points.length) {
    series.push({ id: ent.id, name: ent.name, current_rank: points[points.length - 1].rank, current: true, points: points.map((p) => ({ week_start: p.week_start, rank: p.rank })) });
  }

  const rank = typeof pinned?.rank === 'number' ? pinned.rank : typeof primary.rank === 'number' ? primary.rank : null;
  const lastPt = points.length ? points[points.length - 1] : null;
  const prevPt = points.length > 1 ? points[points.length - 2] : null;
  const prevRank = prevPt ? prevPt.rank : null;
  const delta = prevRank != null && rank != null ? prevRank - rank : null;

  const questions = (overview?.questions || [])
    .filter((q) => q && q.slug)
    .slice()
    .sort((a, b) => (b.inclusion_rate_4w || 0) - (a.inclusion_rate_4w || 0));
  const topQuestions = questions.slice(0, 3).map((q) => ({
    slug: q.slug,
    text: q.text,
    inclusion_rate_4w: q.inclusion_rate_4w ?? null,
    mean_rank: q.mean_rank ?? null,
    from_week: q.from_week || null,
    to_week: q.to_week || null
  }));
  const wq = pickWeakestQuestion(questions);

  const citationDomains = ((citations && citations.domains) || []).slice(0, 6).map((d) => ({
    domain: d.domain,
    type: d.type,
    responses: d.responses,
    models: d.models ?? null,
    questions: d.questions ?? null
  }));

  const leaders = rows
    .filter((r) => r.id !== ent.id && typeof r.rank === 'number')
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map((r) => ({ id: r.id, slug: r.slug, name: r.name, rank: r.rank, score: r.score ?? null }));

  const otherCategories = cats
    .filter((c) => c.key !== primary.key && typeof c.rank === 'number')
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map((c) => ({ key: c.key, name_ko: c.name_ko, name_en: c.name_en, rank: c.rank, total: c.total, score: c.score ?? null }));

  const pick = computePickScore(matched, total, inclusion.rate || 0);

  return {
    edition: editionInfo(edition?.week_start, edition?.methodology_version, overview?.meta?.measured_at),
    entity: {
      id: ent.id,
      slug: ent.slug,
      name: ent.name,
      type: ent.type || null,
      description: ent.description || null,
      website: ent.website || null
    },
    primary: {
      key: primary.key,
      name_ko: primary.name_ko,
      name_en: primary.name_en,
      rank,
      total: primary.total ?? null,
      score: primary.score ?? null,
      previous_rank: prevRank,
      delta,
      points
    },
    consensus: {
      matched,
      total,
      verdict: verdictOf(matched, total),
      inclusion_rate_4w: inclusion.rate,
      trials_4w: inclusion.trials,
      mentions_4w: inclusion.mentions,
      questions_4w: inclusion.questions,
      pick_score: pick.score,
      grade: pick.grade
    },
    surfaces,
    series,
    quotes: {
      question: quotes?.question || null,
      items: (quotes && quotes.items) || []
    },
    questions: topQuestions,
    weakest_question: wq
      ? { slug: wq.slug, text: wq.text, inclusion_rate_4w: wq.inclusion_rate_4w ?? null, mean_rank: wq.mean_rank ?? null }
      : null,
    co_mentions: (overview?.co_mentions || []).slice(0, 5).map((c) => ({ name: c.name, slug: c.slug, answers: c.answers })),
    leaders,
    regions: (overview?.regions || []).slice(0, 5).map((r) => ({ region_slug: r.region_slug, rank: r.rank, score: r.score ?? null, week_start: r.week_start || null, category_key: r.category_key || null })),
    citations: {
      domains: citationDomains,
      types: citationTypeTotals(citations)
    },
    other_categories: otherCategories,
    models: (models || []).map((m) => ({ model_id: m.model_id, name: m.name, provider: m.provider || null, weight: m.weight ?? null }))
  };
}

/**
 * 이번 주 3가지 숙제 — 데이터에서 결정적으로 고른다 (LLM 생성 없음).
 * 우선순위: weak_ai → (순위 변동이 3계단 이상이면) momentum → source_gap → question_gap → momentum → region
 * 반환: [{ key, vars }] — 문구는 클라이언트 i18n 템플릿이 4개 언어로 만든다.
 */
export function buildHomework(report) {
  const weakItem = (() => {
    const surfaces = (report.surfaces || []).slice().sort((a, b) => a.rate - b.rate || a.mentions - b.mentions || (a.weight ?? 0) - (b.weight ?? 0));
    const weak = surfaces[0];
    if (!weak) return null;
    return {
      key: 'weak_ai',
      vars: { model_id: weak.model_id, trials: weak.trials, mentions: weak.mentions, pct: Math.round(weak.rate * 100), weight: weak.weight }
    };
  })();
  const doms = report.citations?.domains || [];
  const sourceItem = doms.length
    ? { key: 'source_gap', vars: { domains: doms.slice(0, 3).map((d) => ({ domain: d.domain, responses: d.responses, type: d.type })) } }
    : null;
  const wq = report.weakest_question;
  const questionItem = wq && typeof wq.inclusion_rate_4w === 'number'
    ? { key: 'question_gap', vars: { question: wq.text, pct: Math.round(wq.inclusion_rate_4w * 100), rank: wq.mean_rank } }
    : null;
  const p = report.primary || {};
  let momentumItem = null;
  if (typeof p.delta === 'number' && p.previous_rank != null && p.rank != null) {
    momentumItem = {
      key: 'momentum',
      vars: { dir: p.delta > 0 ? 'up' : p.delta < 0 ? 'down' : 'same', prev: p.previous_rank, rank: p.rank, delta: Math.abs(p.delta) }
    };
  } else if (p.rank != null && p.previous_rank == null) {
    momentumItem = { key: 'momentum', vars: { dir: 'new', prev: null, rank: p.rank, delta: null } };
  }
  const regionItem = (report.regions || []).length === 0 && p.key ? { key: 'region', vars: { category_key: p.key } } : null;

  const bigMove = momentumItem && momentumItem.vars.delta != null && momentumItem.vars.delta >= 3;
  const order = [weakItem, bigMove ? momentumItem : null, sourceItem, questionItem, bigMove ? null : momentumItem, regionItem];
  return order.filter(Boolean).slice(0, 3);
}
