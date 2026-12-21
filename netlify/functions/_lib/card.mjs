/**
 * 공유 카드 SVG (1080×1350) — 점검서 스냅샷 데이터만으로 만든다 (추가 API 호출 0)
 * 브라우저에서는 이 SVG 를 canvas 에 그려 PNG 로 저장한다.
 */
import { editionInfo } from './diagnose.mjs';

const AI_NAMES = {
  kr: {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': '네이버 AI 브리핑',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': '구글 AI 개요',
    'serpapi/naver-ai-mode': '네이버 AI탭'
  },
  en: {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': 'Naver AI Briefing',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': 'Google AI Overviews',
    'serpapi/naver-ai-mode': 'Naver AI Tab'
  }
};
AI_NAMES.jp = {
  'openai/gpt-6-luna': 'ChatGPT',
  'serpapi/naver-ai-overview': 'Naver AIブリーフィング',
  'anthropic/claude-haiku-5.5': 'Claude',
  'google/gemini-3.5-flash-lite': 'Gemini',
  'serpapi/google-ai-overview': 'Google AI概要',
  'serpapi/naver-ai-mode': 'Naver AIタブ'
};
AI_NAMES.es = {
  'openai/gpt-6-luna': 'ChatGPT',
  'serpapi/naver-ai-overview': 'Resumen IA de Naver',
  'anthropic/claude-haiku-5.5': 'Claude',
  'google/gemini-3.5-flash-lite': 'Gemini',
  'serpapi/google-ai-overview': 'Resúmenes IA de Google',
  'serpapi/naver-ai-mode': 'Pestaña IA de Naver'
};

const TXT = {
  kr: {
    kicker: 'AI 추천 점검서',
    sub: '우리 브랜드, AI 6곳이 추천하나요?',
    of: '곳이 추천',
    verdict: { unanimous: '6곳 모두 추천 · 만장일치', most: '대부분의 AI가 추천', some: '일부 AI만 추천', none: 'AI 6곳 모두 언급 없음' },
    weakest: '가장 약한 AI',
    source: 'AI가 가장 많이 인용한 곳',
    answers: '답변',
    week: '주',
    measured: '측정',
    method: '방법론',
    deltaUp: (d) => `▲${d}`,
    deltaDown: (d) => `▼${d}`,
    deltaSame: '변동 없음',
    deltaNew: '이번 주 첫 진입',
    rankLine: (cat, total, rank) => `${cat} ${total}개 중 ${rank}위`,
    prevLine: (prev, rank) => `지난주 ${prev}위 → 이번 주 ${rank}위`,
    disclaimer: 'AI가 추천한 순위이며 품질·판매 순위가 아닙니다. GenRank.com은 브랜드를 평가하지 않습니다.',
    studio: '스튜디오 림 제작'
  },
  en: {
    kicker: 'AI Pick Check',
    sub: 'Does AI recommend your brand?',
    of: 'of 6 AIs recommend',
    verdict: { unanimous: 'Unanimous — all 6 AIs', most: 'Most AIs recommend', some: 'Only some AIs recommend', none: 'No AI mentions this brand yet' },
    weakest: 'Weakest AI',
    source: 'Most-cited source by AI',
    answers: 'answers',
    week: 'Week',
    measured: 'measured',
    method: 'methodology',
    deltaUp: (d) => `▲${d}`,
    deltaDown: (d) => `▼${d}`,
    deltaSame: 'No change',
    deltaNew: 'First appearance',
    rankLine: (cat, total, rank) => `#${rank} of ${total} in ${cat}`,
    prevLine: (prev, rank) => `Last week #${prev} → this week #${rank}`,
    disclaimer: 'This is where AI recommends brands, not a quality or sales ranking. GenRank.com does not rate brands.',
    studio: 'By Studio Lim'
  },
  jp: {
    kicker: 'AIおすすめチェック',
    sub: 'あなたのブランドはAI 6社に推薦されていますか？',
    of: '社が推薦',
    verdict: { unanimous: '6社すべてが推薦・全会一致', most: 'ほとんどのAIが推薦', some: '一部のAIだけが推薦', none: 'AI 6社とも言及なし' },
    weakest: '最も弱いAI',
    source: 'AIが最も多く引用したサイト',
    answers: '回答',
    week: '週',
    measured: '測定',
    method: '方法論',
    deltaUp: (d) => `▲${d}`,
    deltaDown: (d) => `▼${d}`,
    deltaSame: '変動なし',
    deltaNew: '今週初登場',
    rankLine: (cat, total, rank) => `${cat} ${total}件中 ${rank}位`,
    prevLine: (prev, rank) => `先週 ${prev}位 → 今週 ${rank}位`,
    disclaimer: 'AIの推薦順位であり、品質・販売順位ではありません。GenRank.comはブランドを評価しません。',
    studio: 'Studio Lim 制作'
  },
  es: {
    kicker: 'AI Pick Check',
    sub: '¿La IA recomienda tu marca?',
    of: 'de 6 IA la recomiendan',
    verdict: { unanimous: 'Unánime — las 6 IA', most: 'La mayoría de las IA recomienda', some: 'Solo algunas IA recomiendan', none: 'Ninguna IA menciona esta marca aún' },
    weakest: 'IA más débil',
    source: 'Fuente más citada por la IA',
    answers: 'respuestas',
    week: 'Semana',
    measured: 'medido',
    method: 'metodología',
    deltaUp: (d) => `▲${d}`,
    deltaDown: (d) => `▼${d}`,
    deltaSame: 'Sin cambios',
    deltaNew: 'Primera aparición',
    rankLine: (cat, total, rank) => `#${rank} de ${total} en ${cat}`,
    prevLine: (prev, rank) => `Semana pasada #${prev} → esta semana #${rank}`,
    disclaimer: 'Es un ranking de recomendaciones de IA, no de calidad ni de ventas. GenRank.com no evalúa marcas.',
    studio: 'Por Studio Lim'
  }
};

const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/** 대략적인 글자 폭(em) — 한글·한자·가나 1.0, 라틴 0.56, 공백 0.3 */
export function estimateEm(text) {
  let em = 0;
  for (const ch of String(text || '')) {
    const c = ch.codePointAt(0);
    if (c === 32) em += 0.3;
    else if (c >= 0x1100 && (c <= 0x115f || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe6f) || (c >= 0xff00 && c <= 0xff60))) em += 1.0;
    else if (c >= 0x1f000) em += 1.0;
    else if (/[A-Z0-9]/.test(ch)) em += 0.66;
    else em += 0.56;
  }
  return em;
}

export function fitSize(text, maxWidth, base, min = 22) {
  const em = estimateEm(text);
  if (!em) return base;
  return Math.max(min, Math.min(base, Math.floor(maxWidth / em)));
}

export function shorten(text, maxEm) {
  const s = String(text || '');
  if (estimateEm(s) <= maxEm) return s;
  let out = '';
  let em = 0;
  for (const ch of s) {
    const w = estimateEm(ch);
    if (em + w > maxEm - 1) break;
    out += ch;
    em += w;
  }
  return out.trimEnd() + '…';
}

export function buildCardSvg(report, lang = 'kr') {
  const L = TXT[lang] || TXT.kr;
  const names = AI_NAMES[lang] || AI_NAMES.kr;
  const ed = report.edition || editionInfo(report.edition?.week_start, report.edition?.methodology_version);
  const c = report.consensus || {};
  const p = report.primary || {};
  const matched = c.matched ?? 0;
  const total = c.total ?? 6;

  const W = 1080;
  const H = 1350;
  const M = 64;
  const inner = W - M * 2;

  const brand = shorten(report.entity?.name || '', 16);
  const brandSize = fitSize(brand, inner, 104, 48);
  const catName = lang === 'kr' ? p.name_ko || p.name_en || '' : lang === 'en' ? p.name_en || p.name_ko || '' : (p.name_en || p.name_ko || '');
  const catShort = shorten(catName, 26);
  const rankLine = p.rank != null ? L.rankLine(catName, p.total ?? '', p.rank) : '';
  const rankSize = fitSize(rankLine, inner, 54, 30);

  let deltaText = '';
  if (p.previous_rank == null && p.rank != null) deltaText = L.deltaNew;
  else if (typeof p.delta === 'number') deltaText = p.delta > 0 ? L.deltaUp(p.delta) : p.delta < 0 ? L.deltaDown(-p.delta) : L.deltaSame;
  const prevText = p.previous_rank != null && p.rank != null ? L.prevLine(p.previous_rank, p.rank) : '';

  const weak = (report.surfaces || []).find((s) => s.weakest) || null;
  const weakName = weak ? names[weak.model_id] || weak.name : '';
  const weakLine = weak ? `${weakName} · ${L.answers} ${weak.trials} → ${weak.mentions}` : '';
  const topSrc = report.citations?.domains?.[0] || null;
  const srcLine = topSrc ? `${topSrc.domain} · ${topSrc.responses}${lang === 'kr' || lang === 'jp' ? ' ' : ' '}${L.answers}` : '';

  const weekLabel = ed.label ? `${ed.label}${lang === 'kr' || lang === 'jp' ? '주' : ''}` : '';
  const edLine = [weekLabel, ed.week_start ? `${ed.week_start} ${L.measured}` : '', ed.methodology_version ? `${L.method}`.concat(lang === 'kr' || lang === 'jp' ? ' ' : ' v', ed.methodology_version) : ''].filter(Boolean).join(' · ');

  const dots = [];
  for (let i = 0; i < total; i++) {
    const on = i < matched;
    dots.push(`<circle cx="${M + 18 + i * 44}" cy="672" r="14" fill="${on ? '#2B4BFF' : '#D8D2C4'}"/>`);
  }

  const verdictText = L.verdict[c.verdict] || L.verdict.none;
  const bigNumber = String(matched);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans CJK KR', 'Malgun Gothic', 'Segoe UI', Roboto, Arial, sans-serif">
  <rect width="${W}" height="${H}" fill="#F6F2E9"/>
  <rect x="0" y="0" width="${W}" height="14" fill="#2B4BFF"/>
  <rect x="${M}" y="72" width="58" height="58" rx="14" fill="#12151C"/>
  <text x="${M + 29}" y="113" text-anchor="middle" font-size="32" font-weight="800" fill="#F6F2E9">6</text>
  <text x="${M + 76}" y="101" font-size="32" font-weight="800" fill="#12151C">${esc(L.kicker)}</text>
  <text x="${M + 76}" y="131" font-size="21" fill="#6B6659">${esc(L.sub)}</text>
  <g>
    <rect x="${W - M - 232}" y="78" width="232" height="46" rx="23" fill="none" stroke="#2B4BFF" stroke-width="2"/>
    <text x="${W - M - 116}" y="108" text-anchor="middle" font-size="22" font-weight="700" fill="#2B4BFF">출처: GenRank.com</text>
  </g>

  <text x="${M}" y="300" font-size="${brandSize}" font-weight="800" fill="#12151C">${esc(brand)}</text>
  <text x="${M}" y="352" font-size="30" fill="#5B574C">${esc(catShort)}${report.entity?.type ? ` · ${esc(report.entity.type)}` : ''}</text>

  <text x="${M - 6}" y="608" font-size="250" font-weight="900" fill="#12151C" letter-spacing="-8">${esc(bigNumber)}</text>
  <text x="${M + (bigNumber.length > 1 ? 250 : 150)}" y="608" font-size="96" font-weight="800" fill="#2B4BFF">/ ${total}</text>
  <text x="${M + (bigNumber.length > 1 ? 250 : 150) + 140}" y="560" font-size="34" font-weight="700" fill="#12151C">${esc(L.of)}</text>
  ${dots.join('')}
  <text x="${M}" y="742" font-size="40" font-weight="800" fill="#2B4BFF">${esc(verdictText)}</text>

  <line x1="${M}" y1="786" x2="${W - M}" y2="786" stroke="#D8D2C4" stroke-width="2"/>
  <text x="${M}" y="852" font-size="${rankSize}" font-weight="800" fill="#12151C">${esc(rankLine)}</text>
  ${prevText ? `<text x="${M}" y="904" font-size="32" fill="#5B574C">${esc(prevText)} <tspan font-weight="800" fill="${typeof p.delta === 'number' && p.delta < 0 ? '#D14343' : '#128A4B'}">${esc(deltaText)}</tspan></text>` : ''}

  <rect x="${M}" y="950" width="${inner}" height="78" rx="16" fill="#ECE7DA"/>
  <text x="${M + 24}" y="984" font-size="22" font-weight="700" fill="#6B6659">${esc(L.weakest)}</text>
  <text x="${M + 24}" y="1014" font-size="${fitSize(weakLine, inner - 48, 32, 20)}" font-weight="700" fill="#12151C">${esc(weakLine)}</text>

  <rect x="${M}" y="1040" width="${inner}" height="78" rx="16" fill="#ECE7DA"/>
  <text x="${M + 24}" y="1074" font-size="22" font-weight="700" fill="#6B6659">${esc(L.source)}</text>
  <text x="${M + 24}" y="1104" font-size="${fitSize(srcLine, inner - 48, 32, 20)}" font-weight="700" fill="#12151C">${esc(srcLine)}</text>

  <text x="${M}" y="1182" font-size="${fitSize(edLine, inner, 26, 17)}" font-weight="700" fill="#12151C">${esc(edLine)}</text>
  <text x="${M}" y="1222" font-size="${fitSize(L.disclaimer, inner, 21, 15)}" fill="#6B6659">${esc(L.disclaimer)}</text>
  <line x1="${M}" y1="1258" x2="${W - M}" y2="1258" stroke="#D8D2C4" stroke-width="2"/>
  <text x="${M}" y="1300" font-size="24" font-weight="700" fill="#12151C">${esc(L.studio)}</text>
  <text x="${W - M}" y="1300" text-anchor="end" font-size="24" font-weight="700" fill="#2B4BFF">GenRank.com API v2</text>
</svg>`;
}
