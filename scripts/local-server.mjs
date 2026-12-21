#!/usr/bin/env node
/**
 * 로컬 실행 서버 (의존성 없음 · Node 22+)
 *   GENRANK_API_KEY=grk_... node scripts/local-server.mjs
 *   → http://localhost:8888
 *
 * Netlify 없이도 같은 API 핸들러(netlify/functions/api.mjs)를 그대로 호출한다.
 * (.env 파일이 있으면 자동으로 읽는다 — .env 는 .gitignore 에 있어 커밋되지 않는다.)
 */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 8888);

// .env 로드 (있으면)
const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const { default: handler } = await import('../netlify/functions/api.mjs');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      // Netlify Function v2 핸들러에 Web Request 를 그대로 전달
      const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : req;
      const request = new Request(url.toString(), { method: req.method, headers: req.headers, body, duplex: body ? 'half' : undefined });
      const response = await handler(request);
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.join(PUBLIC, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''));
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); res.end('Forbidden'); return; }
    const st = await stat(file).catch(() => null);
    if (!st || !st.isFile()) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch (err) {
    console.error('[local-server]', err && err.message ? err.message : err);
    res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: { code: 'LOCAL_SERVER_ERROR' } }));
  }
});

server.listen(PORT, () => {
  console.log(`AI 추천 점검서 local: http://localhost:${PORT}`);
  if (!process.env.GENRANK_API_KEY) console.log('⚠️  GENRANK_API_KEY 가 없습니다. .env 파일을 만들거나 환경변수로 넣어 주세요.');
});
