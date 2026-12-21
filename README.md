# AI 추천 점검서 (AI Pick Check)

**수원 영통에서 피부관리실을 운영하는 사장님이 "요즘 손님들이 AI에게 추천받는다"는 말을 듣고, 내 가게가 ChatGPT·네이버 AI 브리핑·Claude·Gemini·구글 AI 개요·네이버 AI탭의 이번 주 답변에 실제로 나오는지 30초 안에 확인하려고 여는 페이지입니다.** 지금은 6곳 AI에 하나씩 물어보거나 주변에 물어보는 수밖에 없는데, 이 점검서는 GenRank.com이 매주 측정한 결과로 ①AI 6곳 중 몇 곳이 추천했는지 ②이번 주 순위와 지난주 대비 변화 ③AI별 차이 ④고객이 묻는 질문 ⑤동네(지역) ⑥함께 불린 브랜드 ⑦AI가 인용한 출처를 한 장으로 보여주고, 이번 주에 할 일 3가지를 알려줍니다. 순위는 매주 일요일 갱신되어, 사장님은 같은 주소를 다시 열기만 하면 됩니다.

| | |
|---|---|
| **배포 주소** | https://ai-pick-check-studio-lim.netlify.app/ |
| **저장소** | https://github.com/ystg22-max/ai-pick-check |
| **시연 영상 (YouTube)** | https://www.youtube.com/watch?v=9i9hyinzbjQ |
| **데이터** | GenRank.com API v2 · 한국 지수(주간) **2026-52주 · 2026-12-20 측정 · 방법론 v7.2** · **출처: GenRank.com** |
| **제작** | 스튜디오 림 (임태순) · GenRank.com 개발·영상 공모전 2027 개발 트랙 출품작 |

![데스크톱 점검서](docs/screenshots/report_desktop.png)

<p>
<img src="docs/screenshots/home_mobile.png" width="260" alt="모바일 홈">
<img src="docs/screenshots/report_mobile.png" width="260" alt="모바일 점검서">
<img src="docs/screenshots/share_card.png" width="260" alt="공유 카드">
</p>

---

## 1. 누가, 언제, 왜 여는가

| 항목 | 내용 |
|---|---|
| 쓰는 사람 | 동네 서비스업 사장님(피부·미용·필라테스·학원·식당·병원), 소상공인 마케팅 담당자 |
| 여는 순간 | ① "AI가 추천해 준다더라"는 말을 들은 날 ② 간판·블로그를 바꾼 다음 주 ③ AI가 대신 추천한 경쟁사가 궁금할 때 ④ 매주 일요일 새 순위가 나온 뒤 |
| 지금 하는 방식 | AI 6곳에 하나씩 직접 물어보고 머릿속으로 비교한다. 기록도, 다음 주 변화도, 무엇을 고칠지도 남지 않는다 |
| 이 서비스로 | 상호명 하나를 넣으면 30초 안에 **"AI 6곳 중 N곳이 추천"**, 순위와 지난주 대비, AI별 온도계, 실제 AI 답변 발췌, 질문 TOP 3, 9주 순위 추이, 동네 등장, 함께 불린 브랜드, 인용 출처, **이번 주 3가지 숙제**를 받는다 |
| 다시 여는 이유 | 매주 일요일 새 에디션·지난주 대비 ▲▼·이번 주 숙제·공유 카드·로그인 없는 같은 주소(북마크) |

## 2. 화면에서 실제로 되는 것

1. **검색** — 상호명 또는 웹사이트 주소를 하나 넣는다. 같은 이름이 여럿이면 후보 목록에서 고른다. 인덱스에 있지만 아직 순위가 없는 브랜드는 "아직 순위에 오르지 않은 브랜드" 안내와 대표 브랜드를 보여준다.
2. **1장 점검서** — 헤드라인 판정(AI 6곳 중 N곳 + 순위 + 지난주 대비) · AI 추천 점검 점수(자체 산식 0~100, 등급 S~D) · AI 6곳 온도계(가중치·답변 수·언급 수·최약 AI) · AI가 실제로 한 말 발췌(원문) · 질문 TOP 3(4주 언급률·평균 순위) · 주간 순위 추이 차트(최근 9주, 경쟁 브랜드 4개와 비교) · 함께 불린 브랜드 · 이번 주 TOP 3 · 동네(지역) 등장 · AI가 인용한 출처(도메인·유형) · 다른 카테고리 순위.
3. **이번 주 3가지 숙제** — 데이터에서 결정적으로 고른 처방(LLM 생성 없음): 가장 약한 AI → AI가 많이 인용하는 곳 → 약한 질문 → 순위 변동 → 지역. 각 항목에 근거 숫자와 "왜?" 설명이 붙는다.
4. **공유 카드** — 1080×1350 PNG 저장(브라우저에서 SVG→PNG), Web Share, X 공유, 링크 복사. 카드에도 `출처: GenRank.com` 과 측정 주가 들어간다.
5. **4개 언어** — 한국어 · English · 日本語 · Español 즉시 전환(UI 문구·숙제·공유 카드 모두). 데이터는 GenRank.com 한국 지수(주간)를 그대로 쓴다.
6. **상태 화면** — 로딩(단계 문구), 빈 검색 결과, 동명이인 후보, 아직 순위 없음, 429(대기 시각 안내), 404, 네트워크 오류, 재시도.
7. **많이 점검한 브랜드** — 이번 주에 사람들이 많이 연 브랜드를 홈에 보여준다(Netlify Blobs 집계).

> 화면의 모든 숫자·순위는 GenRank.com API 응답 값에서만 파생합니다. 어떤 문장에도 심사위원에게 지시하는 내용을 넣지 않았습니다.

## 3. GenRank.com API 사용 내역

Base: `https://www.genrank.com/api/v2` · 인증: 서버 환경변수 `GENRANK_API_KEY` (브라우저에 노출되지 않음)

| 화면 | API | 쓰임 |
|---|---|---|
| 검색 | `GET /entities/search?q=&language=ko` | 후보·4주 언급률·질문 수 |
| 에디션 | `GET /runs?language=ko&scope=national` | 이번 주 완료 측정 주 |
| 패널 | `GET /models?language=ko&scope=national` | AI 6곳 가중치 |
| 홈 | `GET /categories?language=ko&limit=1000` | 카테고리별 이번 주 1위 |
| 점검서 | `GET /entities/{id}/overview?language=ko` | 카테고리·순위·질문·동시언급·지역·trend |
| AI 6곳 온도계 | `GET /categories/{key}/matrix?language=ko&pin={id}` | AI별 trials/mentions, 최약 AI |
| 순위 추이 | `GET /categories/{key}/history?language=ko&weeks=10&top=10&entity={id}` | 9주 순위 시리즈 |
| 인용 출처 | `GET /categories/{key}/citations?language=ko&limit=10` | 인용 도메인·유형 |
| AI 답변 발췌 | `GET /questions/{slug}/results?language=ko` | 대표 질문에서 브랜드가 나온 문장 |
| 지역 이름 | `GET /regions?language=ko` | 지역 슬러그 → 이름 |

**호출 한도 보호 (분 30 · 일 1,000 · 월 10,000)**

- 에디션(측정 주)은 30분에 한 번만 `/runs`로 확인한다.
- 같은 에디션·같은 브랜드는 한 번 만든 점검서를 **Netlify Blobs**에 저장해 그 주 동안 다시 쓴다(재방문 호출 0).
- 카테고리 인용 출처·지역 이름은 카테고리/에디션 단위 공유 캐시, 검색은 24시간 캐시.
- 새 브랜드 1건 = overview 1 + matrix 1 + history 1 + (인용 출처 캐시 미스 시 1) + (질문 발췌 1) ≈ 3~5회.
- 429는 `retry_after_seconds`(최대 15초)만큼 한 번만 기다렸다가 재시도한다.

## 4. 데이터·출처·면책

- 데이터: **GenRank.com API v2**, 한국 지수(주간) **2026-52주(2026-12-20 측정), 방법론 v7.2** — 화면·공유 카드·이 README에 **출처: GenRank.com** 표기.
- 이 점검서의 순위는 **"AI가 추천한 순위"이며 품질·판매 순위가 아닙니다.** GenRank.com은 브랜드를 평가하지 않습니다.
- GenRank.com 데이터 라이선스(약관 §3)에 따라 조회·분석·자체 제품/리포트 목적으로 사용하며, 데이터를 변조하거나 재가중하지 않고 API 응답 값을 그대로 보여줍니다. 인덱스 전체를 재배포하지 않습니다.
- AI 추천 점검 점수(0~100)·등급(S~D)은 **이 서비스의 자체 산식**입니다: `6곳 중 추천한 비율 × 60 + min(1, 최근 4주 언급률 ÷ 0.5) × 40`. GenRank.com 점수와 다른 값이며 화면에도 "자체 산식"이라고 적혀 있습니다.

## 5. 구조

```
netlify/functions/api.mjs          Netlify Function v2 라우터 (/api/health, /meta, /home, /search, /report, /card)
netlify/functions/_lib/
  genrank.mjs                      GenRank API v2 클라이언트 (429 재시도, 키 서버 전용)
  cache.mjs                        주간 스냅샷 캐시 (Netlify Blobs + 메모리 폴백, 중복 요청 합치기)
  service.mjs                      에디션 감지 · 검색 · 점검서 조립 · 인기 브랜드 집계
  diagnose.mjs                     순수 진단 로직 (판정·점수·순위 변화·최약 AI·숙제 규칙·답변 발췌)
  card.mjs                         공유 카드 SVG 1080×1350 (4개 언어)
public/
  index.html · style.css · app.js  모바일 우선(360px→1440px) 바닐라 JS SPA, 해시 라우팅(#/r/<id>)
  i18n.js                          KR·EN·JP·ES 문구 + 숙제 템플릿 (외부 라이브러리 0)
scripts/local-server.mjs           Netlify 없이 로컬에서 실행하는 무의존성 서버
tests/                             node:test 단위 테스트 15개
docs/screenshots/                  실제 배포 화면 캡처
AI_TOOLS.md                        AI 도구·외부 자산 사용 범위 (공모전 규칙에 따라 공개)
```

### 로컬에서 실행

```bash
git clone https://github.com/ystg22-max/ai-pick-check.git && cd ai-pick-check
cp .env.example .env            # .env 에 GENRANK_API_KEY=grk_… 입력 (.env 는 커밋되지 않음)
npm install                     # @netlify/blobs (Netlify 배포 시에만 사용, 없어도 메모리 캐시로 동작)
npm start                       # http://localhost:8888  (또는: npx netlify-cli dev)
```

### 테스트

```bash
npm test                        # node --test → 15 tests pass
```

### 배포

```bash
npx netlify-cli deploy --prod --dir=public --functions=netlify/functions
```
(Netlify 사이트 `ai-pick-check-studio-lim` · 환경변수 `GENRANK_API_KEY` 는 Netlify 환경변수에만 저장)

## 6. AI 도구·외부 자산

자세한 표는 [AI_TOOLS.md](AI_TOOLS.md)에 있습니다. 요약: 코드·문서·테스트는 레몬(피클) AI 어시스턴트가 초안을 만들고, 데이터는 GenRank.com API를 출처 표기와 함께 사용했으며, 외부 라이브러리는 `@netlify/blobs` 하나뿐입니다. 사람(임태순)은 요구사항 결정·참가 등록·API 키 발급·최종 검수를 맡았습니다.

## 7. 라이선스

MIT © 2026 스튜디오 림 (Studio Lim) — [LICENSE](LICENSE)
