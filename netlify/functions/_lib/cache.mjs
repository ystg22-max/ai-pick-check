/**
 * 주간 스냅샷 캐시
 * - 1순위: Netlify Blobs (함수 인스턴스가 바뀌어도 유지)
 * - Blobs 를 못 쓰는 환경(로컬 테스트 등): 같은 인스턴스 메모리 캐시로 폴백
 * - TTL 이 지나면 만료. 호출 한도(분 30 · 일 1,000 · 월 10,000)를 지키기 위한 장치다.
 */
const STORE_NAME = 'grpick-cache-v1';
const mem = new Map();
const inflight = new Map();
let storePromise = null;

async function blobStore() {
  if (!storePromise) {
    storePromise = (async () => {
      try {
        const mod = await import('@netlify/blobs');
        const getStore = mod.getStore || mod.default?.getStore;
        if (typeof getStore !== 'function') return null;
        return getStore({ name: STORE_NAME, consistency: 'strong' });
      } catch (e) {
        return null;
      }
    })();
  }
  return storePromise;
}

export async function cacheGet(key) {
  const now = Date.now();
  const hit = mem.get(key);
  if (hit && hit.exp > now) return hit.v;
  if (hit && hit.exp <= now) mem.delete(key);
  const store = await blobStore();
  if (store) {
    try {
      const rec = await store.get(key, { type: 'json' });
      if (rec && typeof rec === 'object' && rec.exp > now) {
        mem.set(key, rec);
        return rec.v;
      }
    } catch (e) {
      /* Blobs 오류는 캐시 미스로 취급한다 */
    }
  }
  return null;
}

export async function cacheSet(key, value, ttlMs) {
  const rec = { v: value, exp: Date.now() + ttlMs, at: new Date().toISOString() };
  mem.set(key, rec);
  const store = await blobStore();
  if (store) {
    try {
      await store.setJSON(key, rec);
    } catch (e) {
      /* 캐시 저장 실패가 기능을 막지 않는다 */
    }
  }
  return value;
}

/** 같은 키를 동시에 요청하면 한 번만 실행하고 결과를 공유한다. */
export async function cached(key, ttlMs, fn) {
  const hit = await cacheGet(key);
  if (hit !== null && hit !== undefined) return { value: hit, cached: true };
  if (inflight.has(key)) return { value: await inflight.get(key), cached: true };
  const p = (async () => {
    const value = await fn();
    if (value !== undefined && value !== null) await cacheSet(key, value, ttlMs);
    return value;
  })();
  inflight.set(key, p);
  try {
    const value = await p;
    return { value, cached: false };
  } finally {
    inflight.delete(key);
  }
}

export async function cacheGetAny(keys) {
  for (const k of keys) {
    const v = await cacheGet(k);
    if (v !== null && v !== undefined) return v;
  }
  return null;
}
