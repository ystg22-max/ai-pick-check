/**
 * GenRank.com API v2 클라이언트 (서버 전용)
 * - API 키는 서버 환경변수(GENRANK_API_KEY)에서만 읽고, 응답·에러·로그에 절대 싣지 않는다.
 * - 429 는 retry_after_seconds 만큼(최대 15초) 한 번만 기다렸다가 다시 시도한다.
 * - 503 은 상위 레이어가 직전 스냅샷으로 대체할 수 있게 상태 코드를 그대로 올린다.
 */
const BASE = 'https://www.genrank.com/api/v2';

export class GenRankError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message || code || `GenRank error ${status}`);
    this.name = 'GenRankError';
    this.status = status;
    this.code = code;
    this.retry_after_seconds = extra.retry_after_seconds;
    this.retry_at = extra.retry_at;
  }
  /** 클라이언트로 내보내도 안전한 형태 (키·내부 스택 없음) */
  toPublic() {
    return {
      status: this.status,
      code: this.code || 'GENRANK_ERROR',
      retry_after_seconds: this.retry_after_seconds,
      retry_at: this.retry_at
    };
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @param {string} path  예: '/entities/search'
 * @param {Record<string, string|number|undefined|null>} params
 * @param {{ apiKey?: string, timeoutMs?: number }} [opts]
 */
export async function genrankGet(path, params = {}, opts = {}) {
  const key = opts.apiKey || process.env.GENRANK_API_KEY;
  if (!key) {
    throw new GenRankError(500, 'NO_API_KEY', 'GENRANK_API_KEY is not configured on the server');
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const url = `${BASE}${path}${qs.toString() ? `?${qs.toString()}` : ''}`;
  const timeoutMs = opts.timeoutMs || 15000;

  for (let attempt = 0; attempt < 2; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (err) {
      if (attempt === 0) {
        await sleep(500);
        continue;
      }
      throw new GenRankError(0, 'NETWORK', 'Could not reach GenRank.com', { retry_after_seconds: undefined });
    }

    const stale = res.headers.get('x-genrank-stale') || null;
    let body = null;
    try {
      const text = await res.text();
      body = text ? JSON.parse(text) : null;
    } catch (e) {
      body = null;
    }

    if (res.ok) return { data: body, stale, status: res.status };

    const code =
      (body && body.error && (body.error.code || body.error)) ||
      (body && body.code) ||
      `HTTP_${res.status}`;
    const rawRetry = body && (body.retry_after_seconds ?? body.error?.retry_after_seconds);
    const retry = Number(rawRetry ?? res.headers.get('retry-after'));
    const retryAfter = Number.isFinite(retry) ? retry : undefined;

    if (res.status === 429 && attempt === 0 && retryAfter !== undefined && retryAfter <= 15) {
      await sleep(Math.max(1, retryAfter) * 1000);
      continue;
    }
    throw new GenRankError(
      res.status,
      String(code),
      `GenRank API ${res.status} ${code}`,
      { retry_after_seconds: retryAfter, retry_at: (body && body.retry_at) || undefined }
    );
  }
  throw new GenRankError(0, 'NETWORK', 'Could not reach GenRank.com');
}
