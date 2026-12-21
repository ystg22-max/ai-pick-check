/* AI 추천 점검서 — 프론트엔드 (외부 라이브러리 0 · 바닐라 JS)
 * 흐름: 검색 → (동명이인 선택) → 점검 로딩 → 1장 점검서 → 공유 카드
 * 라우팅: #/ (홈) · #/s/<검색어> (후보) · #/r/<엔티티 id> (점검서)
 */
(function () {
  'use strict';
  const DICTS = window.I18N || {};
  const LANGS = ['kr', 'en', 'jp', 'es'];
  const LS_LANG = 'grpick.lang';
  const LS_VISIT = 'grpick.visit.';

  const state = { lang: 'kr', home: null, homeError: false, report: null, reportId: null, loading: false, loadTimer: null, token: 0, cardSvg: null };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function L() { return DICTS[state.lang] || DICTS.kr; }
  function t(key) { return (L().t && L().t[key]) || (DICTS.kr.t[key]) || key; }
  function fill(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
  }
  function tf(key, vars) { return fill(t(key), vars || {}); }
  function nNum(n) { try { return Number(n).toLocaleString(L().locale); } catch (e) { return String(n); } }
  function pct(rate) { return rate == null ? null : Math.round(rate * 100); }
  function fmtDate(ws) { return ws ? String(ws).replace(/-/g, langDateSep()) : ''; }
  function langDateSep() { return state.lang === 'en' || state.lang === 'es' ? '-' : '.'; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\s\-_.·]/g, ''); }
  function aiName(modelId, fallback) { return (L().ai && L().ai[modelId]) || fallback || modelId; }
  function catName(c) { return c ? (L().catName ? L().catName(c) : c.name_ko || c.name_en) : ''; }
  function regionLabel(x) {
    if (!x) return '';
    if (state.lang === 'kr') return x.name_ko || x.region_slug;
    return x.name_en || x.name_ko || x.region_slug;
  }

  // ---------------------------------------------------------------- i18n apply
  function applyStaticI18n() {
    document.documentElement.lang = L().htmlLang || 'ko';
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    $('#cardClose').setAttribute('aria-label', t('cardClose'));
    $('#homeDisc') && ($('#homeDisc').textContent = t('homeDisc'));
    renderLangNav();
    renderChips();
    renderHomeDynamic();
  }

  function renderLangNav() {
    const nav = $('#langNav');
    nav.innerHTML = LANGS.map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === state.lang}" lang="${DICTS[l].htmlLang}">${esc(DICTS[l].short)}</button>`).join('');
  }

  function setLang(l) {
    if (!DICTS[l] || l === state.lang) return;
    state.lang = l;
    try { localStorage.setItem(LS_LANG, l); } catch (e) {}
    applyStaticI18n();
    if (state.loading) return; // 로딩 문구는 타이머가 새 언어로 계속 갱신
    const h = location.hash || '#/';
    if (h.startsWith('#/r/') && state.report) renderReport(state.report);
    else if (h.startsWith('#/r/')) route();
    else if (h.startsWith('#/s/')) route();
    else showHome(false);
  }

  // ---------------------------------------------------------------- data helpers
  function editionShort(ed) {
    if (!ed) return '';
    const wk = ed.label || '';
    if (state.lang === 'kr') return { week: `${wk}주차`, date: ed.week_start || '', text: `${wk}주차 · ${ed.week_start} 측정` };
    if (state.lang === 'jp') return { week: `${wk}週`, date: ed.week_start || '', text: `${wk}週 · ${ed.week_start} 測定` };
    if (state.lang === 'es') return { week: `Semana ${wk}`, date: ed.week_start || '', text: `Semana ${wk} · medido el ${ed.week_start}` };
    return { week: `Week ${wk}`, date: ed.week_start || '', text: `Week ${wk} · measured ${ed.week_start}` };
  }
  function editionLine(ed) {
    if (!ed) return '';
    const e = editionShort(ed);
    return tf('rEdition', { week: ed.label, date: fmtDate(ed.week_start), mv: ed.methodology_version || '' });
  }
  function nextUpdateLine(ed) {
    if (!ed || !ed.next_refresh) return '';
    return tf('rNextUpdate', { date: fmtDate(ed.next_refresh) });
  }

  async function api(path) {
    const res = await fetch(path, { headers: { Accept: 'application/json' } });
    let body = null;
    try { body = await res.json(); } catch (e) {}
    if (!res.ok || (body && body.ok === false)) {
      const err = (body && body.error) || {};
      const e = new Error(err.code || 'HTTP_' + res.status);
      e.status = res.status;
      e.code = err.code || 'HTTP_' + res.status;
      e.retry_after_seconds = err.retry_after_seconds;
      e.retry_at = err.retry_at;
      throw e;
    }
    return body;
  }

  // ---------------------------------------------------------------- home
  async function loadHome() {
    try {
      state.home = await api('/api/home');
      state.homeError = false;
    } catch (e) {
      state.homeError = true;
    }
    renderHomeDynamic();
  }

  function renderChips() {
    const box = $('#chips');
    if (!box) return;
    const items = chipItems();
    box.innerHTML = items.map((c) => `<button type="button" class="chip" data-id="${esc(c.id || '')}" data-q="${esc(c.name)}">${esc(c.name)}</button>`).join('');
  }
  function chipItems() {
    if (state.home && state.home.featured && state.home.featured.length) {
      return state.home.featured.slice(0, 5).map((f) => ({ id: f.leader.id, name: f.leader.name }));
    }
    return [{ id: '', name: '맘스터치' }, { id: '', name: '샐러디' }, { id: '', name: '크몽' }];
  }

  function renderHomeDynamic() {
    const home = state.home;
    const edEl = $('#homeEdition');
    if (home && home.edition) {
      edEl.textContent = `${editionShort(home.edition).text} · 출처: GenRank.com`;
    } else {
      edEl.textContent = '';
    }
    const featSec = $('#featuredSec');
    if (home && home.featured && home.featured.length) {
      featSec.hidden = false;
      $('#featuredNote').textContent = home.edition ? editionShort(home.edition).text + ' · 출처: GenRank.com' : '';
      $('#featuredList').innerHTML = home.featured.map((f) => `
        <button type="button" class="f-card" data-goto="${esc(f.leader.id)}">
          <span class="f-cat">${esc(catName(f))}</span>
          <span class="f-rank">TOP 1</span>
          <span class="f-name">${esc(f.leader.name)}</span>
          <span class="f-score">${esc(t('featuredTap'))} →</span>
        </button>`).join('');
    } else {
      featSec.hidden = true;
    }
    const trendSec = $('#trendSec');
    if (home && home.trending && home.trending.length) {
      trendSec.hidden = false;
      $('#trendList').innerHTML = home.trending.map((x, i) => `
        <button type="button" class="trend-item" data-goto="${esc(x.id)}">
          <span class="n">${i + 1}</span><span>${esc(x.name)}</span><small>${nNum(x.n)}</small>
        </button>`).join('');
    } else {
      trendSec.hidden = true;
    }
  }

  function showHome(scroll) {
    clearLoading();
    state.loading = false;
    state.report = null;
    $('#view-home').hidden = false;
    $('#view-status').hidden = true;
    $('#view-report').hidden = true;
    document.title = state.lang === 'kr'
      ? 'AI 추천 점검서 — 우리 브랜드, AI 6곳이 추천하나요? · 출처: GenRank.com'
      : t('brand') + ' — ' + t('homeH1').replace(/\n/g, ' ');
    if (scroll !== false) window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- status views
  function clearLoading() {
    if (state.loadTimer) { clearInterval(state.loadTimer); state.loadTimer = null; }
  }

  function showLoading() {
    state.loading = true;
    $('#view-home').hidden = true;
    $('#view-report').hidden = true;
    const v = $('#view-status');
    v.hidden = false;
    const msg = t('loading1');
    v.innerHTML = `<div class="state"><div class="spinner" aria-hidden="true"></div><p class="loading-msg">${esc(msg)}</p></div>`;
    window.scrollTo(0, 0);
    clearLoading();
    const keys = ['loading1', 'loading2', 'loading3'];
    let i = 0;
    state.loadTimer = setInterval(() => {
      if (!state.loading) return clearLoading();
      i = (i + 1) % keys.length;
      const el = $('#view-status .loading-msg');
      if (el) el.textContent = t(keys[i]);
    }, 1300);
  }

  function showStatusHtml(html) {
    clearLoading();
    state.loading = false;
    $('#view-home').hidden = true;
    $('#view-report').hidden = true;
    const v = $('#view-status');
    v.hidden = false;
    v.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function showEmpty(q) {
    const chips = chipItems().slice(0, 4).map((c) => `<button type="button" class="chip" data-id="${esc(c.id || '')}" data-q="${esc(c.name)}">${esc(c.name)}</button>`).join('');
    showStatusHtml(`<div class="state">
      <div class="chip-emoji" aria-hidden="true">🔎</div>
      <h2>${esc(t('emptyTitle'))}</h2>
      <p>${esc(t('emptyBody'))}</p>
      <div class="chips" style="justify-content:center">${chips}</div>
      <div class="actions" style="margin-top:16px"><button type="button" class="btn" data-home="1">${esc(t('backHome'))}</button></div>
    </div>`);
  }

  function showNotMeasured(retryFn) {
    const chips = chipItems().slice(0, 4).map((c) => `<button type="button" class="chip" data-id="${esc(c.id || '')}" data-q="${esc(c.name)}">${esc(c.name)}</button>`).join('');
    showStatusHtml(`<div class="state">
      <div class="chip-emoji" aria-hidden="true">🌱</div>
      <h2>${esc(t('nmTitle'))}</h2>
      <p>${esc(t('nmBody'))}</p>
      <div class="chips" style="justify-content:center">${chips}</div>
      <div class="actions" style="margin-top:16px"><button type="button" class="btn" data-home="1"${retryFn ? '' : ''}>${esc(t('backHome'))}</button></div>
    </div>`);
    state.retryFn = retryFn || null;
  }

  function showError(err, retryFn) {
    if (err && err.code === 'NOT_MEASURED') return showNotMeasured(retryFn);
    const status = err && err.status;
    let msg = t('errBody');
    if (status === 429) {
      let when = '';
      if (err.retry_at) {
        const d = new Date(err.retry_at);
        when = isNaN(d.getTime()) ? String(err.retry_at) : d.toLocaleTimeString(L().locale, { hour: '2-digit', minute: '2-digit' });
      } else if (err.retry_after_seconds != null) {
        when = String(err.retry_after_seconds) + 's';
      }
      msg = tf('errRate', { time: when || '1 min' });
    } else if (status === 0) {
      msg = t('errOffline');
    } else if (status === 404) {
      msg = t('errNotFound');
    }
    showStatusHtml(`<div class="state">
      <div class="chip-emoji" aria-hidden="true">⚠️</div>
      <h2>${esc(t('errTitle'))}</h2>
      <p>${esc(msg)}</p>
      <div class="actions">
        <button type="button" class="btn primary" data-retry="1">${esc(t('retry'))}</button>
        <button type="button" class="btn" data-home="1">${esc(t('backHome'))}</button>
      </div>
    </div>`);
    state.retryFn = retryFn;
  }

  function renderCandidates(q, candidates) {
    const cards = candidates.map((c) => {
      const cat = c.categories && c.categories.length ? catName(c.categories[0]) : (c.type || '');
      const incl = pct(c.inclusion_rate_4w);
      const hasData = (c) => (c.categories && c.categories.length > 0) || c.questions > 0;
      const meta = [
        cat,
        incl != null && c.trials_4w ? tf('candMentions', { m: nNum(c.mentions_4w), t: nNum(c.trials_4w) }) : '',
        c.questions ? tf('candQuestions', { n: nNum(c.questions) }) : '',
        hasData(c) ? '' : t('candNotMeasured')
      ].filter(Boolean).join(' · ');
      return `<button type="button" class="cand" data-goto="${esc(c.id)}">
        <span class="cand-main"><span class="cand-name">${esc(c.name)}</span><span class="cand-meta">${esc(meta)}</span></span>
        <span class="cand-go">→</span>
      </button>`;
    }).join('');
    showStatusHtml(`<div class="state" style="text-align:left">
      <h2 style="text-align:center">${esc(t('candTitle'))}</h2>
      <p style="text-align:center">${esc(t('candSub'))}</p>
      <div class="cand-list">${cards}</div>
      <div class="actions" style="margin-top:16px"><button type="button" class="btn" data-home="1">${esc(t('backHome'))}</button></div>
    </div>`);
  }

  // ---------------------------------------------------------------- search / report flow
  async function doSearchFlow(q) {
    const query = (q || '').trim();
    if (!query) return showHome();
    const token = ++state.token;
    showLoading();
    let res;
    try {
      res = await api('/api/search?q=' + encodeURIComponent(query));
    } catch (err) {
      if (token !== state.token) return;
      return showError(err, () => doSearchFlow(query));
    }
    if (token !== state.token) return;
    const cands = res.candidates || [];
    if (!cands.length) return showEmpty(query);
    const first = cands[0];
    const hasData = (c) => (c.categories && c.categories.length > 0) || c.questions > 0;
    const autoOpen = cands.length === 1
      ? hasData(first)
      : !!(first && ['exact', 'website', 'domain'].includes(first.match) && norm(first.name) === norm(query) && hasData(first));
    if (autoOpen) return goReport(first.id);
    renderCandidates(query, cands);
  }

  function goReport(id) {
    if (!id) return;
    const target = '#/r/' + encodeURIComponent(id);
    if (location.hash === target) openReport(id);
    else location.hash = target;
  }

  async function openReport(id) {
    state.reportId = id;
    const token = ++state.token;
    showLoading();
    let data;
    try {
      data = await api('/api/report?id=' + encodeURIComponent(id) + '&track=1');
    } catch (err) {
      if (token !== state.token) return;
      return showError(err, () => openReport(id));
    }
    if (token !== state.token) return;
    clearLoading();
    state.loading = false;
    state.report = data;
    renderReport(data);
  }

  // ---------------------------------------------------------------- report render
  function renderReport(r) {
    const cons = r.consensus || {};
    const p = r.primary || {};
    const ed = r.edition || {};
    const matched = cons.matched || 0;
    const total = cons.total || 6;
    const verdictKey = 'v_' + (cons.verdict || 'none');
    const inclPct = pct(cons.inclusion_rate_4w);
    const cat = catName(p);

    // last visit (localStorage)
    let lastVisitHtml = '';
    try {
      const prev = JSON.parse(localStorage.getItem(LS_VISIT + r.entity.id) || 'null');
      if (prev && typeof prev.rank === 'number' && typeof p.rank === 'number' && prev.rank !== p.rank) {
        lastVisitHtml = `<span class="last-visit">${esc(tf('rLastVisit', { rank: prev.rank, now: p.rank }))}</span>`;
      }
      localStorage.setItem(LS_VISIT + r.entity.id, JSON.stringify({ rank: p.rank, ts: Date.now() }));
    } catch (e) {}

    // verdict rank + delta
    let deltaHtml = '';
    if (p.previous_rank != null && p.rank != null) {
      const prevLine = tf('rPrevUp', { prev: p.previous_rank, rank: p.rank });
      let dTxt = t('rDeltaNone');
      let dCls = 'same';
      if (typeof p.delta === 'number' && p.delta > 0) { dTxt = '▲' + p.delta; dCls = 'up'; }
      else if (typeof p.delta === 'number' && p.delta < 0) { dTxt = '▼' + Math.abs(p.delta); dCls = 'down'; }
      deltaHtml = `<span class="dl ${dCls}">${esc(prevLine)} ${esc(dTxt)}</span>`;
    } else if (p.rank != null) {
      deltaHtml = `<span class="dl same">${esc(t('rPrevNew'))}</span>`;
    }

    // stat strip
    const deltaStat = p.previous_rank != null && typeof p.delta === 'number'
      ? (p.delta > 0 ? '▲' + p.delta : p.delta < 0 ? '▼' + Math.abs(p.delta) : '—')
      : '–';
    const rankTxt = p.rank != null ? tf('rRankUnit', { rank: p.rank }) : '–';
    const statsHtml = `
      <div class="stat-strip">
        <div class="stat"><span class="k">${esc(t('rPickScore'))}</span><span class="v">${esc(cons.pick_score ?? '–')}<small style="font-size:14px;font-weight:800;color:var(--accent)"> / 100 · ${esc(cons.grade || '')}</small></span><span class="n">${esc(t('rPickScoreNote'))}</span></div>
        <div class="stat"><span class="k">${esc(t('rStatIncl'))}</span><span class="v">${inclPct != null ? inclPct + '%' : '–'}</span><span class="n">${inclPct != null ? esc(tf('rInclusion', { trials: nNum(cons.trials_4w), mentions: nNum(cons.mentions_4w), pct: inclPct })) : esc(t('rInclusionNone'))}</span></div>
        <div class="stat"><span class="k">${esc(t('rStatRank'))}</span><span class="v">${esc(rankTxt)}</span><span class="n">${p.rank != null ? esc(cat) : ''}</span></div>
        <div class="stat"><span class="k">${esc(t('rStatDelta'))}</span><span class="v">${esc(deltaStat)}</span><span class="n">${p.previous_rank != null ? esc(tf('rPrevUp', { prev: p.previous_rank, rank: p.rank })) : esc(t('rPrevNew'))}</span></div>
      </div>`;

    // AI thermometer
    const surfaces = r.surfaces || [];
    const aiHtml = surfaces.map((s) => {
      const rate = Math.round((s.rate || 0) * 100);
      return `<div class="ai-row${s.weakest ? ' weak' : ''}">
        <div class="ai-name"><strong>${esc(aiName(s.model_id, s.name))}</strong>${s.weakest ? `<span class="weak-tag">${esc(t('rWeakest'))}</span>` : ''}<small>${s.weight != null ? esc(tf('rWeight', { w: s.weight })) : ''}</small></div>
        <div class="ai-bar"><span class="ai-fill" data-w="${Math.max(rate, s.mentions > 0 ? 3 : 0)}%"></span></div>
        <div class="ai-val">${esc(tf('rAnswersOf', { m: s.mentions, t: s.trials, pct: rate }))}</div>
      </div>`;
    }).join('');

    // quotes
    const quotes = (r.quotes && r.quotes.items) || [];
    let quotesHtml = '';
    if (quotes.length) {
      const brandName = r.entity.name;
      const items = quotes.map((qt) => {
        const escaped = esc(qt.text);
        const marked = brandName ? escaped.split(esc(brandName)).join(`<mark>${esc(brandName)}</mark>`) : escaped;
        return `<div class="quote"><blockquote>“${marked}”</blockquote><cite>— ${esc(aiName(qt.model_id))} · GenRank.com</cite></div>`;
      }).join('');
      quotesHtml = `<article class="card span2"><h3>${esc(t('rSecQuotes'))}</h3><p class="sub">${esc(tf('rSecQuotesSub', { q: (r.quotes.question && r.quotes.question.text) || '' }))}</p>${items}</article>`;
    }

    // questions
    const questionsHtml = (r.questions || []).map((q) => {
      const ip = pct(q.inclusion_rate_4w);
      const metaParts = [];
      metaParts.push(ip != null ? tf('rQIncl', { pct: ip }) : t('rQNoIncl'));
      if (q.mean_rank != null) metaParts.push(tf('rQMeanRank', { r: q.mean_rank }));
      return `<div class="q-item"><p class="q-text">“${esc(q.text)}”</p><div class="q-meta">${metaParts.map(esc).join(' · ')}</div><div class="q-bar"><span class="q-fill" data-w="${Math.max(0, ip || 0)}%"></span></div></div>`;
    }).join('');

    // chart
    const chartHtml = buildChart(r);

    // co mentions
    const coHtml = (r.co_mentions || []).length
      ? `<div class="pill-list">${r.co_mentions.map((c) => `<span class="pill"><span>${esc(c.name)}</span><small>${esc(tf('rCoAnswers', { n: c.answers }))}</small></span>`).join('')}</div>`
      : `<p class="empty-mini">—</p>`;

    // leaders
    const leadersHtml = (r.leaders || []).length
      ? `<div class="leader-list">${r.leaders.map((l) => `<div class="leader"><span class="r">${l.rank}</span><span class="n">${esc(l.name)}</span><button type="button" data-goto="${esc(l.id)}">${esc(t('featuredTap'))}</button></div>`).join('')}</div>`
      : `<p class="empty-mini">—</p>`;

    // regions
    const regions = r.regions || [];
    const regionsHtml = regions.length
      ? `<p class="sub">${esc(tf('rRegionsHave', { n: regions.length }))}</p><div class="pill-list">${regions.map((x) => `<span class="pill">${esc(regionLabel(x))}${x.rank != null ? ' · ' + esc(tf('rRankUnit', { rank: x.rank })) : ''}</span>`).join('')}</div>`
      : `<p class="empty-mini">${esc(t('rRegionsNone'))}</p>`;

    // sources
    const doms = (r.citations && r.citations.domains) || [];
    const types = (r.citations && r.citations.types) || [];
    const maxResp = doms.length ? Math.max(...doms.map((d) => d.responses || 0), 1) : 1;
    const domRows = doms.slice(0, 5).map((d) => `<div class="src-row"><span class="src-dom" title="${esc(d.domain)}">${esc(d.domain)}</span><span class="src-bar"><span class="src-fill" data-w="${Math.round((d.responses / maxResp) * 100)}%"></span></span><span class="src-n">${esc(tf('rSrcAnswers', { n: d.responses }))} · ${esc((L().types && L().types[d.type]) || d.type)}</span></div>`).join('');
    const typeChips = types.map((x) => `<span class="type-chip">${esc((L().types && L().types[x.type]) || x.type)} ${x.responses}</span>`).join('');
    const sourcesHtml = doms.length
      ? `${domRows}<div class="type-row">${typeChips}</div>`
      : `<p class="empty-mini">—</p>`;

    // other categories
    const otherCats = (r.other_categories || []).length
      ? `<div class="other-cats">${esc(t('rOtherCats'))}: ${r.other_categories.map((c) => `<b>${esc(catName(c))}</b> ${esc(tf('rRankUnit', { rank: c.rank }))} / ${esc(nNum(c.total))}`).join(' · ')}</div>`
      : '';

    // homework
    const hwHtml = (r.homework || []).map((hw, i) => {
      const T = (L().hw && L().hw[hw.key]) || DICTS.kr.hw[hw.key];
      if (!T) return '';
      const vars = hw.vars || {};
      const ai = vars.model_id ? aiName(vars.model_id) : '';
      const title = typeof T.title === 'function' ? T.title(vars, ai) : T.title;
      const body = typeof T.body === 'function' ? T.body(vars, ai) : T.body;
      const why = typeof T.why === 'function' ? T.why(vars, ai) : T.why;
      return `<div class="hw-card"><div class="hw-num">${i + 1}</div><div><h3>${esc(title)}</h3><p class="hw-body">${esc(body)}</p><details class="hw-why"><summary>${esc(t('rHwWhy'))}</summary><p>${esc(why)}</p></details></div></div>`;
    }).join('');

    const dots = Array.from({ length: total }, (_, i) => `<i class="${i < matched ? 'on' : ''}"></i>`).join('');
    const shareUrl = location.origin + location.pathname + '#/r/' + encodeURIComponent(r.entity.id);
    const xText = tf('cardXText', { name: r.entity.name, n: matched });

    const html = `<div class="report">
      <div class="rep-top">
        <button type="button" class="back" data-home="1">← ${esc(t('rAgain'))}</button>
        <span class="source-badge">${esc(t('sourceBadge'))}</span>
      </div>
      <div class="rep-head">
        <div>
          <h1>${esc(r.entity.name)}</h1>
          <p class="rep-cat">${esc(cat)}${r.entity.type ? ' · ' + esc(r.entity.type) : ''}</p>
          <p class="rep-ed">${esc(editionLine(ed))} · ${esc(t('sourceBadge'))}</p>
          <p class="rep-ed">${esc(nextUpdateLine(ed))}</p>
          ${lastVisitHtml}
        </div>
        <div class="grade" title="${esc(t('rPickScore'))}"><strong>${esc(cons.grade || '')}</strong><span>${esc(cons.pick_score ?? '')}/100</span></div>
      </div>

      <div class="card verdict">
        <div class="big"><b id="verdictNum">${matched}</b><span>/ ${total}</span></div>
        <div class="verdict-side">
          <p class="v-lead">${esc(t('rVerdictLead').replace('{total}', total))} <b>${matched}</b>${esc(state.lang === 'en' || state.lang === 'es' ? ' ' : '')}${esc(t('rVerdictTail'))}</p>
          <p class="v-sub">${esc(t(verdictKey))}</p>
        </div>
        <div class="dots" aria-hidden="true">${dots}</div>
        <div class="verdict-rank">
          <span class="rk">${p.rank != null ? esc(tf('rRankOf', { cat, total: nNum(p.total), rank: p.rank })) : esc(cat)}</span>
          ${deltaHtml}
        </div>
      </div>

      ${statsHtml}

      ${state.lang === 'kr' && r.entity.description ? `<p class="rep-desc micro">${esc(r.entity.description)}</p>` : ''}

      <div class="grid">
        <article class="card span2">
          <h3>${esc(t('rSecAi'))}</h3><p class="sub">${esc(t('rSecAiSub'))}</p>
          ${aiHtml}
        </article>
        ${quotesHtml}
        <article class="card">
          <h3>${esc(t('rSecQuestions'))}</h3><p class="sub">${esc(t('rSecQuestionsSub'))}</p>
          ${questionsHtml || '<p class="empty-mini">—</p>'}
        </article>
        <article class="card">
          <h3>${esc(t('rSecHistory'))}</h3><p class="sub">${esc(tf('rSecHistorySub', { n: (r.primary && r.primary.points ? r.primary.points.length : 0) }))}</p>
          ${chartHtml}
        </article>
        <article class="card">
          <h3>${esc(t('rSecCo'))}</h3><p class="sub">${esc(t('rSecCoSub'))}</p>
          ${coHtml}
          <h3 style="margin-top:16px">${esc(t('rSecLeaders'))}</h3>
          ${leadersHtml}
        </article>
        <article class="card">
          <h3>${esc(t('rSecRegions'))}</h3>
          ${regionsHtml}
          ${otherCats}
        </article>
        <article class="card span2">
          <h3>${esc(t('rSecSources'))}</h3><p class="sub">${esc(tf('rSecSourcesSub', { cat }))}</p>
          ${sourcesHtml}
        </article>
      </div>

      <section class="hw-sec">
        <div class="hw-head"><h2>${esc(t('rSecHw'))}</h2><p>${esc(t('rSecHwSub'))}</p></div>
        <div class="hw-list">${hwHtml}</div>
      </section>

      <div class="actions">
        <button type="button" class="btn primary" id="shareCardBtn">${esc(t('rShareCard'))}</button>
        <button type="button" class="btn" id="copyLinkBtn">${esc(t('rCopyLink'))}</button>
        <a class="btn" id="shareXBtn" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener">${esc(t('rShareX'))}</a>
        <button type="button" class="btn" data-home="1">← ${esc(t('rAgain'))}</button>
      </div>
      <p class="disclaimer">${esc(t('rDisclaimer'))}</p>
    </div>`;

    const view = $('#view-report');
    view.innerHTML = html;
    $('#view-home').hidden = true;
    $('#view-status').hidden = true;
    view.hidden = false;
    document.title = `${r.entity.name} — ${t('brand')} · ${t('sourceBadge')}`;
    window.scrollTo(0, 0);

    // animate bars + count-up
    requestAnimationFrame(() => {
      $$('#view-report [data-w]').forEach((el) => { el.style.width = el.getAttribute('data-w'); });
    });

    $('#shareCardBtn').addEventListener('click', openCardModal);
    $('#copyLinkBtn').addEventListener('click', () => copyText(shareUrl));
  }

  // ---------------------------------------------------------------- history chart
  function buildChart(r) {
    const series = (r.series || []).filter((s) => s.points && s.points.length);
    const weeks = Array.from(new Set(series.flatMap((s) => s.points.map((p) => p.week_start)))).sort();
    if (weeks.length < 2) return `<p class="empty-mini">—</p>`;
    const W = 680, H = 236, padL = 34, padR = 18, padT = 14, padB = 26;
    const allRanks = series.flatMap((s) => s.points.map((p) => p.rank)).filter((n) => typeof n === 'number');
    if (!allRanks.length) return `<p class="empty-mini">—</p>`;
    const yMax = Math.min(10, Math.max(3, ...allRanks));
    const n = weeks.length;
    const x = (i) => padL + (W - padL - padR) * (n === 1 ? 0.5 : i / (n - 1));
    const y = (rank) => padT + ((Math.min(rank, yMax) - 1) / (yMax - 1)) * (H - padT - padB);
    const wIndex = new Map(weeks.map((w, i) => [w, i]));

    function pathFor(s) {
      const by = new Map();
      for (const p of s.points) if (typeof p.rank === 'number' && p.rank <= yMax && wIndex.has(p.week_start)) by.set(wIndex.get(p.week_start), p.rank);
      let d = '';
      let pen = false;
      for (let i = 0; i < n; i++) {
        if (by.has(i)) { d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(by.get(i)).toFixed(1) + ' '; pen = true; }
        else pen = false;
      }
      return d;
    }

    const grid = [];
    const tickSet = Array.from(new Set([1, Math.round((1 + yMax) / 2), yMax])).filter((v) => v >= 1 && v <= yMax);
    for (const tv of tickSet) {
      grid.push(`<line x1="${padL}" y1="${y(tv).toFixed(1)}" x2="${W - padR}" y2="${y(tv).toFixed(1)}" stroke="#e4decf" stroke-width="1"/>`);
      grid.push(`<text x="${padL - 8}" y="${(y(tv) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#8a8578">${tv}</text>`);
    }
    const labelEvery = Math.max(1, Math.ceil(n / 5));
    const xl = weeks.map((wk, i) => (i % labelEvery === 0 || i === n - 1) ? `<text x="${x(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="11.5" fill="#8a8578">${esc(wk.slice(5).replace('-', '/'))}</text>` : '').join('');

    const others = series.filter((s) => !s.current)
      .slice()
      .sort((a, b) => (a.current_rank || 99) - (b.current_rank || 99))
      .slice(0, 4)
      .map((s) => `<path d="${pathFor(s)}" fill="none" stroke="#cfc8b6" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
    const me = series.find((s) => s.current);
    let mePath = '';
    let meEnd = '';
    if (me) {
      mePath = `<path d="${pathFor(me)}" fill="none" stroke="#2b4bff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`;
      const pts = me.points.filter((p) => typeof p.rank === 'number' && p.rank <= yMax && wIndex.has(p.week_start)).map((p) => ({ i: wIndex.get(p.week_start), rank: p.rank }));
      if (pts.length) {
        const last = pts[pts.length - 1];
        meEnd = `<circle cx="${x(last.i).toFixed(1)}" cy="${y(last.rank).toFixed(1)}" r="5.5" fill="#2b4bff" stroke="#fffdf8" stroke-width="2"/><text x="${Math.min(x(last.i), W - padR - 46).toFixed(1)}" y="${Math.max(y(last.rank) - 10, 12).toFixed(1)}" text-anchor="${last.i >= n - 1 ? 'end' : 'start'}" font-size="14" font-weight="800" fill="#2b4bff">${last.rank}</text>`;
      }
    }
    const legend = `<div class="legend"><span class="me"><i></i>${esc((r.entity && r.entity.name) || '')}</span><span><i></i>TOP ${yMax}</span></div>`;
    return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="rank history chart">${grid.join('')}${others}${mePath}${meEnd}${xl}</svg></div>${legend}`;
  }

  // ---------------------------------------------------------------- share card modal
  async function openCardModal() {
    const r = state.report;
    if (!r) return;
    const modal = $('#cardModal');
    modal.hidden = false;
    const preview = $('#cardPreview');
    preview.innerHTML = '<div class="spinner" style="margin:24px auto"></div>';
    state.cardSvg = null;
    try {
      const res = await fetch('/api/card?id=' + encodeURIComponent(r.entity.id) + '&lang=' + encodeURIComponent(state.lang));
      const svg = await res.text();
      if (!res.ok) throw new Error('card');
      state.cardSvg = svg;
      preview.innerHTML = svg;
    } catch (e) {
      preview.innerHTML = `<p class="empty-mini" style="padding:20px">⚠️</p>`;
    }
    document.body.style.overflow = 'hidden';
  }
  function closeCardModal() {
    $('#cardModal').hidden = true;
    document.body.style.overflow = '';
  }

  function svgToPngBlob(svgText, w, h) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          c.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png');
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('svg load')); };
      img.src = url;
    });
  }

  async function downloadCardPng() {
    if (!state.cardSvg || !state.report) return;
    try {
      const blob = await svgToPngBlob(state.cardSvg, 1080, 1350);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ai-pick-check-${state.report.entity.slug || 'card'}.png`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      showToast(t('toastSaved'));
    } catch (e) { showToast('⚠️'); }
  }

  async function shareCard() {
    const r = state.report;
    if (!r) return;
    const text = tf('cardText', { name: r.entity.name, n: (r.consensus || {}).matched || 0 });
    const url = location.origin + location.pathname + '#/r/' + encodeURIComponent(r.entity.id);
    try {
      if (state.cardSvg && navigator.canShare) {
        const blob = await svgToPngBlob(state.cardSvg, 1080, 1350);
        const file = new File([blob], `ai-pick-check-${r.entity.slug || 'card'}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: r.entity.name + ' — ' + t('brand'), text });
          return;
        }
      }
      if (navigator.share) { await navigator.share({ title: r.entity.name + ' — ' + t('brand'), text, url }); return; }
    } catch (e) { /* 사용자가 취소했거나 미지원 → 링크 복사로 폴백 */ }
    copyText(text + ' ' + url);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); showToast(t('rCopied')); return; }
    } catch (e) {}
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(t('rCopied')); } catch (e) {}
    ta.remove();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  // ---------------------------------------------------------------- routing / events
  function route() {
    const h = location.hash || '#/';
    if (h.startsWith('#/r/')) {
      const id = decodeURIComponent(h.slice(4));
      if (state.report && state.report.entity && state.report.entity.id === id) renderReport(state.report);
      else openReport(id);
    } else if (h.startsWith('#/s/')) {
      const q = decodeURIComponent(h.slice(4));
      const inp = $('#q'); if (inp) inp.value = q;
      doSearchFlow(q);
    } else {
      showHome();
    }
  }

  function bindEvents() {
    $('#searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = ($('#q').value || '').trim();
      if (!q) { $('#q').focus(); return; }
      const target = '#/s/' + encodeURIComponent(q);
      if (location.hash === target) doSearchFlow(q);
      else location.hash = target;
    });

    $('#langNav').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-lang]');
      if (b) setLang(b.getAttribute('data-lang'));
    });

    $('#logoLink').addEventListener('click', (e) => {
      if (location.hash === '#/' || location.hash === '') { e.preventDefault(); showHome(); }
    });

    document.body.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip) {
        const id = chip.getAttribute('data-id');
        const q = chip.getAttribute('data-q');
        if (id) goReport(id);
        else if (q) { $('#q').value = q; location.hash = '#/s/' + encodeURIComponent(q); }
        return;
      }
      const goto = e.target.closest('[data-goto]');
      if (goto) { goReport(goto.getAttribute('data-goto')); return; }
      const retry = e.target.closest('[data-retry]');
      if (retry) { if (state.retryFn) state.retryFn(); return; }
      const homeBtn = e.target.closest('[data-home]');
      if (homeBtn) { if (location.hash === '#/' || location.hash === '') showHome(); else location.hash = '#/'; return; }
    });

    $('#cardClose').addEventListener('click', closeCardModal);
    $('#cardBack').addEventListener('click', closeCardModal);
    $('#cardDownload').addEventListener('click', downloadCardPng);
    $('#cardShare').addEventListener('click', shareCard);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#cardModal').hidden) closeCardModal(); });

    window.addEventListener('hashchange', route);
  }

  function init() {
    let saved = null;
    try { saved = localStorage.getItem(LS_LANG); } catch (e) {}
    const nav = (navigator.language || 'ko').toLowerCase();
    const auto = nav.startsWith('ko') ? 'kr' : nav.startsWith('ja') ? 'jp' : nav.startsWith('es') ? 'es' : 'en';
    state.lang = LANGS.includes(saved) ? saved : auto;
    applyStaticI18n();
    bindEvents();
    loadHome();
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
