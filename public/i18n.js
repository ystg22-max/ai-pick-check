/* AI 추천 점검서 — 4개 언어 (KR · EN · JP · ES) UI 문구 + 이번 주 숙제 템플릿 */
(function () {
  const AI_EN = {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': 'Naver AI Briefing',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': 'Google AI Overviews',
    'serpapi/naver-ai-mode': 'Naver AI Tab'
  };
  const AI_KR = {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': '네이버 AI 브리핑',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': '구글 AI 개요',
    'serpapi/naver-ai-mode': '네이버 AI탭'
  };
  const AI_JP = {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': 'Naver AIブリーフィング',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': 'Google AI概要',
    'serpapi/naver-ai-mode': 'Naver AIタブ'
  };
  const AI_ES = {
    'openai/gpt-6-luna': 'ChatGPT',
    'serpapi/naver-ai-overview': 'Resumen IA de Naver',
    'anthropic/claude-haiku-5.5': 'Claude',
    'google/gemini-3.5-flash-lite': 'Gemini',
    'serpapi/google-ai-overview': 'Resúmenes IA de Google',
    'serpapi/naver-ai-mode': 'Pestaña IA de Naver'
  };

  const KR = {
    locale: 'ko-KR',
    label: '한국어',
    short: 'KR',
    htmlLang: 'ko',
    t: {
      brand: 'AI 추천 점검서',
      brandSub: 'GenRank.com 주간 실측',
      sourceBadge: '출처: GenRank.com',
      homeH1: '우리 브랜드,\nAI 6곳이 추천하나요?',
      homeLead:
        '상호명 하나만 넣으면 AI 6곳 — ChatGPT · 네이버 AI 브리핑 · Claude · Gemini · 구글 AI 개요 · 네이버 AI탭 — 의 이번 주 답변에서 내 브랜드가 언급됐는지, 순위는 몇 위인지, 이번 주에 무엇을 고칠지 1장으로 보여 드립니다.',
      searchPlaceholder: '상호명 또는 웹사이트 주소 (예: 맘스터치)',
      searchCta: '30초 점검',
      chipsTitle: '이런 브랜드는 어때요?',
      featuredTitle: '이번 주 카테고리별 AI 추천 1위',
      featuredNote: '2026-52주 · 2026-12-20 측정 · 출처: GenRank.com',
      featuredTap: '점검서 보기',
      trendingTitle: '지금 많이 점검한 브랜드',
      howTitle: '어떻게 점검하나요?',
      how1t: '1. 브랜드 이름 검색',
      how1d: '가게 이름이나 웹사이트 주소를 하나 넣으세요. 로그인 없이 30초면 끝나요.',
      how2t: '2. AI 6곳의 답변을 센다',
      how2d: 'GenRank.com이 매주 같은 질문을 AI 6곳에 묻고 답변에 나온 브랜드를 세어 순위를 냅니다. 그 실측 결과를 한 장 점검서로 정리해요.',
      how3t: '3. 이번 주 숙제 3개',
      how3d: '가장 약한 AI, AI가 인용한 출처, 약한 질문을 데이터로 짚고 이번 주에 할 일 3가지를 알려 드려요.',
      homeDisc:
        'GenRank.com이 공개한 한국 지수(주간) 데이터를 사용합니다. AI가 추천한 순위이며 품질·판매 순위가 아닙니다. GenRank.com은 브랜드를 평가하지 않습니다.',
      footerMethod: '방법론',
      footerContest: 'GenRank.com 공모전 2027 출품작',
      loading1: 'AI 6곳의 이번 주 답변을 세는 중…',
      loading2: '지난주와 순위를 비교하는 중…',
      loading3: '이번 주 숙제 3개를 고르는 중…',
      candTitle: '어떤 브랜드를 찾으셨나요?',
      candSub: '비슷한 이름이 여러 개예요. 점검할 브랜드를 골라 주세요.',
      candMentions: '최근 4주 {m}/{t}개 답변에서 언급',
      candQuestions: '질문 {n}개',
      emptyTitle: '아직 이 이름은 AI 추천에 잡히지 않았어요',
      emptyBody: '브랜드 이름을 더 짧게 적거나, 아래 대표 브랜드로 먼저 점검해 보세요.',
      backHome: '다른 브랜드 점검',
      errTitle: '점검서를 불러오지 못했어요',
      errBody: '잠시 뒤 다시 시도해 주세요.',
      errRate: '지금 점검 요청이 몰려 잠시 멈췄어요. {time} 이후에 다시 시도해 주세요.',
      errOffline: '인터넷 연결이 끊긴 것 같아요. 연결을 확인한 뒤 다시 시도해 주세요.',
      errNotFound: '이 브랜드의 점검서를 찾을 수 없어요. 다른 이름으로 검색해 보세요.',
      nmTitle: '아직 순위에 오르지 않은 브랜드예요',
      nmBody: '이 이름은 GenRank.com 인덱스에 있지만, AI 6곳의 답변에서 아직 카테고리 순위가 매겨지지 않았어요. 비슷한 다른 브랜드를 골라 보거나 아래 대표 브랜드로 먼저 점검해 보세요.',
      candNotMeasured: '아직 미측정',
      retry: '다시 시도',
      rEdition: '{week}주차 · {date} 측정 · 방법론 v{mv}',
      rNextUpdate: '다음 갱신 {date} (일요일)',
      rVerdictLead: 'AI {total}곳 중',
      rVerdictTail: '곳이 추천',
      v_unanimous: '6곳 모두 추천 — 만장일치',
      v_most: '대부분의 AI가 추천',
      v_some: '일부 AI만 추천',
      v_none: 'AI 6곳 모두 언급 없음',
      rPickScore: 'AI 추천 점검 점수',
      rPickScoreNote: '6곳 중 추천한 비율 60% + 최근 4주 언급률 40% (자체 산식)',
      rStatIncl: '최근 4주 언급률',
      rStatRank: '이번 주 순위',
      rStatDelta: '지난주 대비',
      rRankUnit: '{rank}위',
      rRankOf: '{cat} {total}개 중 {rank}위',
      rPrevUp: '지난주 {prev}위 → 이번 주 {rank}위',
      rPrevNew: '이번 주 첫 순위 진입',
      rDeltaNone: '변동 없음',
      rInclusion: '최근 4주 답변 {trials}개 중 {mentions}개에서 언급 · {pct}%',
      rInclusionNone: '최근 4주 언급 기록 없음',
      rSecAi: 'AI 6곳 온도계',
      rSecAiSub: 'AI별 답변에서 이 브랜드가 나온 비율 (최근 4주)',
      rWeakest: '가장 약한 AI',
      rAnswersOf: '{m}/{t}개 답변에서 언급 · {pct}%',
      rWeight: '가중치 {w}%',
      rSecQuotes: 'AI가 실제로 이렇게 답했어요',
      rSecQuotesSub: '이번 주 질문: {q}',
      rSecQuestions: '고객이 AI에게 묻는 질문 TOP 3',
      rSecQuestionsSub: '이 브랜드가 어떤 질문에서 얼마나 자주 나오는지',
      rQIncl: '답변의 {pct}%에 등장',
      rQNoIncl: '등장 기록 없음',
      rQMeanRank: '평균 {r}위',
      rSecHistory: '주간 순위 추이',
      rSecHistorySub: '최근 {n}주 · 위로 갈수록 상위',
      rSecCo: '함께 불린 브랜드',
      rSecCoSub: '같은 답변에서 같이 언급된 횟수 (최근 4주)',
      rCoAnswers: '{n}답변',
      rSecLeaders: '이 카테고리 이번 주 TOP 3',
      rSecRegions: '동네에선?',
      rRegionsNone: '지역 질문에서는 아직 안 보여요. 지역 지수는 게시 기준을 넘은 질문만 공개돼요.',
      rRegionsHave: '지역 질문 {n}곳에서 등장',
      rSecSources: 'AI가 답을 만들 때 인용한 곳',
      rSecSourcesSub: '이번 주 {cat} 카테고리 답변의 인용 출처',
      rSrcAnswers: '{n}답변',
      rSecHw: '이번 주 3가지 숙제',
      rSecHwSub: '이번 주 데이터에서 바로 나온 처방이에요. 다음 측정(일요일) 전에 하나씩 해 보세요.',
      rHwWhy: '왜?',
      rShareCard: '공유 카드 만들기',
      rCopyLink: '링크 복사',
      rCopied: '복사했어요',
      rShareX: 'X로 공유',
      rAgain: '다른 브랜드 점검',
      rOtherCats: '다른 카테고리에서의 순위',
      rDisclaimer: 'AI가 추천한 순위이며 품질·판매 순위가 아닙니다 · GenRank.com은 브랜드를 평가하지 않습니다 · 출처: GenRank.com',
      rLastVisit: '지난번 방문 {rank}위 → 지금 {now}위',
      cardTitle: '공유 카드',
      cardHint: '이미지로 저장하거나 공유해 보세요.',
      cardDownload: 'PNG 저장',
      cardShare: '공유하기',
      cardClose: '닫기',
      cardText: '{name} — AI 6곳 중 {n}곳이 추천! AI 추천 점검서로 이번 주 숙제 3개까지 확인하세요.',
      cardXText: '{name}, AI 6곳 중 {n}곳이 추천! 출처: GenRank.com',
      toastSaved: '카드를 저장했어요'
    },
    job: { label: '점검 중', close: '브랜드 이름을 다시 입력해 주세요' },
    types: { portal: '포털', social: '소셜', community: '커뮤니티', directory: '디렉터리', shopping: '쇼핑', media: '언론', reference: '백과', public: '공공', other: '그 외' },
    ai: AI_KR,
    catName: (c) => c.name_ko || c.name_en,
    hw: {
      weak_ai: {
        title: () => '가장 약한 AI부터 보강하세요',
        body: (v, ai) =>
          `${ai}에서는 최근 4주 ${v.trials}개 답변 중 ${v.mentions}개에서만 추천됐어요(${v.pct}%). 가중치 ${v.weight}%인 AI예요. 이 AI가 많이 인용하는 출처에 우리 브랜드 정보가 있는지 아래 ‘AI가 인용한 곳’에서 먼저 확인하세요.`,
        why: () => 'AI별 언급 비율(mentions ÷ trials)이 가장 낮은 AI를 자동으로 골랐어요.'
      },
      source_gap: {
        title: () => 'AI가 많이 인용하는 곳에 우리 정보를 채우세요',
        body: (v) =>
          `이번 주 AI는 ${v.domains.map((d) => `${d.domain}(${d.responses}답변)`).join(', ')}을 많이 인용했어요. 이 중 우리 브랜드 정보가 가장 적은 곳부터 소개·메뉴·주소를 최신으로 정리해 보세요.`,
        why: () => '이번 주 카테고리 답변의 인용 도메인 상위 3곳을 그대로 보여 줘요.'
      },
      question_gap: {
        title: () => '약한 질문 하나에 답하는 페이지를 만드세요',
        body: (v) =>
          `‘${v.question}’ 질문에서 우리 브랜드가 나온 답변은 ${v.pct}%예요${v.rank != null ? `(평균 ${v.rank}위)` : ''}. 이 질문에 답하는 FAQ를 페이지에 쓰고 FAQPage 구조화 데이터를 붙여 보세요.`,
        why: () => '최근 4주 질문별 언급률이 가장 낮은 질문을 골랐어요.'
      },
      momentum: {
        title: (v) =>
          v.dir === 'up'
            ? `지난주보다 ▲${v.delta} 상승, 이 흐름을 이어가세요`
            : v.dir === 'down'
              ? `지난주보다 ▼${v.delta} 하락, 원인부터 살펴보세요`
              : v.dir === 'new'
                ? '이번 주 첫 순위에 올랐어요'
                : '지난주와 같은 순위예요',
        body: (v) =>
          v.dir === 'up'
            ? `지난주 ${v.prev}위 → 이번 주 ${v.rank}위로 올랐어요. 순위는 매주 바뀌어요. 위 숙제를 다음 측정 전에 끝내면 이 흐름을 지킬 수 있어요.`
            : v.dir === 'down'
              ? `지난주 ${v.prev}위 → 이번 주 ${v.rank}위로 내려왔어요. 가장 약한 AI와 약한 질문부터 손보면 다시 올라갈 수 있어요.`
              : v.dir === 'new'
                ? `이번 주 처음 ${v.rank}위로 순위에 올랐어요. 이제 위 숙제로 자리를 지켜 보세요.`
                : `지난주와 같은 ${v.rank}위예요. 약한 AI와 질문을 보강하면 더 올라갈 수 있어요.`,
        why: () => '주간 순위 히스토리(history)에서 전주 순위와 비교했어요.'
      },
      region: {
        title: () => '동네 질문에도 이름을 올리세요',
        body: () => '지역 지수에는 아직 이 브랜드가 보이지 않아요. “동네 이름 + 업종”으로 묻는 질문(예: 수원 영통 피부관리)은 게시 기준을 넘어야 공개돼요. 지역 페이지와 상호 정보를 정리해 두세요.',
        why: () => '지역 지수(regions)에 이 브랜드가 등재된 지역 질문이 없어요.'
      }
    }
  };

  const EN = {
    locale: 'en-US',
    label: 'English',
    short: 'EN',
    htmlLang: 'en',
    t: {
      brand: 'AI Pick Check',
      brandSub: 'Weekly GenRank.com report',
      sourceBadge: 'Source: GenRank.com',
      homeH1: 'Does AI\nrecommend your brand?',
      homeLead:
        "Type one brand name and see on a single page whether the six AIs — ChatGPT, Naver AI Briefing, Claude, Gemini, Google AI Overviews and Naver AI Tab — mentioned you this week, where you rank, and what to fix first.",
      searchPlaceholder: 'Brand name or website (e.g. 맘스터치)',
      searchCta: 'Check in 30 sec',
      chipsTitle: 'Try these',
      featuredTitle: "This week's #1 pick by category",
      featuredNote: 'Week 2026-52 · measured 2026-12-20 · Source: GenRank.com',
      featuredTap: 'Open report',
      trendingTitle: 'Most checked right now',
      howTitle: 'How it works',
      how1t: '1. Search your brand',
      how1d: 'Enter a shop name or website. No sign-up, 30 seconds.',
      how2t: '2. Six AIs answer, we count',
      how2d: 'GenRank.com asks the same questions to six AIs every week and counts which brands appear in the answers. We turn that measurement into one report.',
      how3t: '3. Three tasks for this week',
      how3d: 'We use the data to point out your weakest AI, the sources AI cites, and your weakest question — then hand you three things to do.',
      homeDisc:
        'Uses the Korean weekly index published by GenRank.com. This is a ranking of AI recommendations, not of quality or sales. GenRank.com does not evaluate brands.',
      footerMethod: 'Methodology',
      footerContest: 'Entry for the GenRank.com Contest 2027',
      loading1: 'Counting this week’s answers from six AIs…',
      loading2: 'Comparing with last week’s rank…',
      loading3: 'Choosing your three tasks for this week…',
      candTitle: 'Which brand did you mean?',
      candSub: 'Several names look alike. Pick the one to check.',
      candMentions: 'Mentioned in {m}/{t} answers (4 weeks)',
      candQuestions: 'questions: {n}',
      emptyTitle: 'This name is not in AI recommendations yet',
      emptyBody: 'Try a shorter brand name, or check one of the popular brands below.',
      backHome: 'Check another brand',
      errTitle: 'Could not load the report',
      errBody: 'Please try again in a moment.',
      errRate: 'Too many checks right now. Please try again after {time}.',
      errOffline: 'Looks like you are offline. Check your connection and try again.',
      errNotFound: 'No report found for this brand. Try another name.',
      nmTitle: 'This brand is not ranked yet',
      nmBody: 'The name exists in the GenRank.com index, but AI answers have not ranked it in a category yet. Try another similar brand or check one of the popular brands below.',
      candNotMeasured: 'not measured yet',
      retry: 'Try again',
      rEdition: 'Week {week} · measured {date} · methodology v{mv}',
      rNextUpdate: 'Next update {date} (Sunday)',
      rVerdictLead: 'Of {total} AIs,',
      rVerdictTail: 'recommend this brand',
      v_unanimous: 'All 6 recommend — unanimous',
      v_most: 'Most AIs recommend',
      v_some: 'Only some AIs recommend',
      v_none: 'No AI mentions this brand yet',
      rPickScore: 'AI Pick Score',
      rPickScoreNote: 'Share of 6 AIs recommending (60%) + 4-week mention rate (40%) — our own formula',
      rStatIncl: '4-week mention rate',
      rStatRank: 'Rank this week',
      rStatDelta: 'vs. last week',
      rRankUnit: '#{rank}',
      rRankOf: '#{rank} of {total} in {cat}',
      rPrevUp: 'Last week #{prev} → this week #{rank}',
      rPrevNew: 'First ranked this week',
      rDeltaNone: 'No change',
      rInclusion: 'Mentioned in {mentions} of {trials} answers over 4 weeks · {pct}%',
      rInclusionNone: 'No mentions in the last 4 weeks',
      rSecAi: 'Six-AI thermometer',
      rSecAiSub: 'Share of answers mentioning this brand, per AI (last 4 weeks)',
      rWeakest: 'Weakest AI',
      rAnswersOf: '{m}/{t} answers · {pct}%',
      rWeight: 'weight {w}%',
      rSecQuotes: 'What the AI actually said',
      rSecQuotesSub: 'This week’s question: {q}',
      rSecQuestions: 'Top 3 questions people ask AI',
      rSecQuestionsSub: 'How often this brand shows up in each question',
      rQIncl: 'Appears in {pct}% of answers',
      rQNoIncl: 'Not mentioned',
      rQMeanRank: 'avg rank {r}',
      rSecHistory: 'Weekly rank history',
      rSecHistorySub: 'Last {n} weeks · higher is better',
      rSecCo: 'Brands mentioned together',
      rSecCoSub: 'Times mentioned in the same answer (last 4 weeks)',
      rCoAnswers: '{n} answers',
      rSecLeaders: 'Top 3 in this category this week',
      rSecRegions: 'What about my neighborhood?',
      rRegionsNone: 'Not shown in regional questions yet. Regional indices publish only questions that pass the publish gate.',
      rRegionsHave: 'Shown in {n} regional questions',
      rSecSources: 'What AI cites when it answers',
      rSecSourcesSub: 'Top cited sources in {cat} answers this week',
      rSrcAnswers: '{n} answers',
      rSecHw: 'Three tasks for this week',
      rSecHwSub: 'Prescriptions straight from this week’s data. Do them before the next measurement on Sunday.',
      rHwWhy: 'Why?',
      rShareCard: 'Make a share card',
      rCopyLink: 'Copy link',
      rCopied: 'Copied',
      rShareX: 'Share on X',
      rAgain: 'Check another brand',
      rOtherCats: 'Rank in other categories',
      rDisclaimer: 'This is a ranking of AI recommendations, not quality or sales · GenRank.com does not evaluate brands · Source: GenRank.com',
      rLastVisit: 'Last visit #{rank} → now #{now}',
      cardTitle: 'Share card',
      cardHint: 'Save as an image or share it.',
      cardDownload: 'Save PNG',
      cardShare: 'Share',
      cardClose: 'Close',
      cardText: '{name} — recommended by {n} of 6 AIs! See all three tasks for this week in AI Pick Check.',
      cardXText: '{name}: recommended by {n} of 6 AIs! Source: GenRank.com',
      toastSaved: 'Card saved'
    },
    job: { label: 'Checking', close: 'Type a brand name again' },
    types: { portal: 'Portal', social: 'Social', community: 'Community', directory: 'Directory', shopping: 'Shopping', media: 'Media', reference: 'Reference', public: 'Public', other: 'Other' },
    ai: AI_EN,
    catName: (c) => c.name_en || c.name_ko,
    hw: {
      weak_ai: {
        title: () => 'Start with your weakest AI',
        body: (v, ai) =>
          `${ai} recommended this brand in only ${v.mentions} of ${v.trials} answers over the last 4 weeks (${v.pct}%). It is an AI with a ${v.weight}% weight. First check below whether the sources this AI cites actually carry your brand’s info.`,
        why: () => 'Automatically picks the AI with the lowest mention rate (mentions ÷ trials).'
      },
      source_gap: {
        title: () => 'Fill the places AI cites most with your info',
        body: (v) =>
          `This week AI cited ${v.domains.map((d) => `${d.domain} (${d.responses} answers)`).join(', ')} most often. Start with whichever of these holds the least information about your brand and update your profile, menu and address there.`,
        why: () => 'Shows the top 3 cited domains in this week’s category answers as they are.'
      },
      question_gap: {
        title: () => 'Write one page that answers your weakest question',
        body: (v) =>
          `Your brand appeared in ${v.pct}% of answers to “${v.question}”${v.rank != null ? ` (avg rank ${v.rank})` : ''}. Write an FAQ answering this question and add FAQPage structured data.`,
        why: () => 'Picks the question with the lowest mention rate over the last 4 weeks.'
      },
      momentum: {
        title: (v) =>
          v.dir === 'up'
            ? `Up ▲${v.delta} from last week — keep the streak`
            : v.dir === 'down'
              ? `Down ▼${v.delta} from last week — check why first`
              : v.dir === 'new'
                ? 'You entered the ranking for the first time this week'
                : 'Same rank as last week',
        body: (v) =>
          v.dir === 'up'
            ? `From #${v.prev} last week to #${v.rank} this week. Ranks change every week — finish the tasks above before the next measurement to keep the momentum.`
            : v.dir === 'down'
              ? `From #${v.prev} last week to #${v.rank} this week. Fix the weakest AI and question first and you can climb back.`
              : v.dir === 'new'
                ? `You entered the ranking at #${v.rank} this week. Now hold the spot with the tasks above.`
                : `Still #${v.rank}, same as last week. Strengthen the weak AI and question to move up.`,
        why: () => 'Compares with last week’s rank from the weekly history.'
      },
      region: {
        title: () => 'Get on the neighborhood questions too',
        body: () => 'This brand is not in the regional index yet. Questions phrased as “neighborhood + category” are published only after passing the publish gate. Keep your regional page and business info tidy.',
        why: () => 'No regional question lists this brand in the regions data.'
      }
    }
  };

  const JP = {
    locale: 'ja-JP',
    label: '日本語',
    short: 'JP',
    htmlLang: 'ja',
    t: {
      brand: 'AIおすすめチェック',
      brandSub: 'GenRank.com 週次実測',
      sourceBadge: '出典: GenRank.com',
      homeH1: 'あなたのブランドは、\nAI 6社に推薦されていますか？',
      homeLead:
        '名前をひとつ入れるだけで、AI 6社（ChatGPT・Naver AIブリーフィング・Claude・Gemini・Google AI概要・Naver AIタブ）の今週の回答に自分のブランドが出たか、順位は何位か、今週何を直すべきかを1枚でお見せします。',
      searchPlaceholder: 'ブランド名またはウェブサイト（例：맘스터치）',
      searchCta: '30秒チェック',
      chipsTitle: 'こんなブランドはいかがですか？',
      featuredTitle: '今週のカテゴリー別 AIおすすめ1位',
      featuredNote: '2026-52週 · 2026-12-20 測定 · 出典: GenRank.com',
      featuredTap: 'チェックシートを見る',
      trendingTitle: 'いま多くチェックされているブランド',
      howTitle: 'チェックの流れ',
      how1t: '1. ブランド名を検索',
      how1d: '店名かウェブサイトのアドレスを1つ。ログインなしで30秒です。',
      how2t: '2. AI 6社の回答を数える',
      how2d: 'GenRank.comは毎週同じ質問をAI 6社に尋ね、回答に出たブランドを数えて順位を出します。その実測を1枚のチェックシートにまとめます。',
      how3t: '3. 今週の宿題3つ',
      how3d: '最も弱いAI、AIが引用した情報源、弱い質問をデータから指摘し、今週やることを3つお伝えします。',
      homeDisc:
        'GenRank.comが公開している韓国指数（週次）データを使用しています。AIが推薦した順位であり、品質・販売順位ではありません。GenRank.comはブランドを評価しません。',
      footerMethod: '方法論',
      footerContest: 'GenRank.com コンテスト2027 出品作品',
      loading1: 'AI 6社の今週の回答を数えています…',
      loading2: '先週の順位と比べています…',
      loading3: '今週の宿題3つを選んでいます…',
      candTitle: 'どのブランドをお探しですか？',
      candSub: '似た名前が複数あります。チェックするブランドを選んでください。',
      candMentions: '直近4週 {m}/{t} 件の回答で言及',
      candQuestions: '質問 {n}件',
      emptyTitle: 'この名前はまだAIおすすめに出てきません',
      emptyBody: 'ブランド名を短く入力するか、下の代表ブランドからチェックしてみてください。',
      backHome: '別のブランドをチェック',
      errTitle: 'チェックシートを読み込めませんでした',
      errBody: 'しばらくしてからもう一度お試しください。',
      errRate: 'いまチェックのリクエストが集中しています。{time} 以降にもう一度お試しください。',
      errOffline: 'インターネット接続が切れているようです。接続を確認してもう一度お試しください。',
      errNotFound: 'このブランドのチェックシートが見つかりません。別の名前で検索してください。',
      nmTitle: 'まだ順位に上がっていないブランドです',
      nmBody: 'この名前はGenRank.comのインデックスにありますが、AI 6社の回答でまだカテゴリー順位がついていません。似た別のブランドを選ぶか、下の代表ブランドをチェックしてみてください。',
      candNotMeasured: '未測定',
      retry: 'もう一度試す',
      rEdition: '{week}週 · {date} 測定 · 方法論 v{mv}',
      rNextUpdate: '次回更新 {date}（日曜）',
      rVerdictLead: 'AI {total}社中',
      rVerdictTail: '社が推薦',
      v_unanimous: '6社すべてが推薦 — 全会一致',
      v_most: 'ほとんどのAIが推薦',
      v_some: '一部のAIだけが推薦',
      v_none: 'AI 6社とも言及なし',
      rPickScore: 'AIおすすめチェック点',
      rPickScoreNote: '6社中推薦した割合60% + 直近4週言及率40%（独自算式）',
      rStatIncl: '直近4週の言及率',
      rStatRank: '今週の順位',
      rStatDelta: '先週比',
      rRankUnit: '{rank}位',
      rRankOf: '{cat} {total}件中 {rank}位',
      rPrevUp: '先週 {prev}位 → 今週 {rank}位',
      rPrevNew: '今週初めてランクイン',
      rDeltaNone: '変動なし',
      rInclusion: '直近4週 {trials}件の回答中 {mentions}件で言及 · {pct}%',
      rInclusionNone: '直近4週の言及記録なし',
      rSecAi: 'AI 6社の温度計',
      rSecAiSub: 'AIごとの回答でこのブランドが出た割合（直近4週）',
      rWeakest: '最も弱いAI',
      rAnswersOf: '{t}件中 {m}件の回答で言及 · {pct}%',
      rWeight: '重み {w}%',
      rSecQuotes: 'AIは実際にこう答えました',
      rSecQuotesSub: '今週の質問：{q}',
      rSecQuestions: '人がAIに聞く質問 TOP 3',
      rSecQuestionsSub: 'どの質問でどれくらい出ているか',
      rQIncl: '回答の{pct}%に登場',
      rQNoIncl: '登場記録なし',
      rQMeanRank: '平均 {r}位',
      rSecHistory: '週次順位の推移',
      rSecHistorySub: '直近{n}週 · 上ほど上位',
      rSecCo: '一緒に出たブランド',
      rSecCoSub: '同じ回答で一緒に言及された回数（直近4週）',
      rCoAnswers: '{n}回答',
      rSecLeaders: 'このカテゴリー今週のTOP 3',
      rSecRegions: '地元では？',
      rRegionsNone: '地域の質問にはまだ出てきません。地域指数は公開基準を超えた質問だけが公開されます。',
      rRegionsHave: '地域の質問 {n}件で登場',
      rSecSources: 'AIが回答を作るとき引用した場所',
      rSecSourcesSub: '今週の{cat}カテゴリー回答の引用元',
      rSrcAnswers: '{n}回答',
      rSecHw: '今週の宿題3つ',
      rSecHwSub: '今週のデータからそのまま出た処方です。次の測定（日曜）までに1つずつ試してください。',
      rHwWhy: 'なぜ？',
      rShareCard: '共有カードを作る',
      rCopyLink: 'リンクをコピー',
      rCopied: 'コピーしました',
      rShareX: 'Xで共有',
      rAgain: '別のブランドをチェック',
      rOtherCats: '他のカテゴリーでの順位',
      rDisclaimer: 'AIが推薦した順位であり、品質・販売順位ではありません · GenRank.comはブランドを評価しません · 出典: GenRank.com',
      rLastVisit: '前回の訪問 {rank}位 → 今 {now}位',
      cardTitle: '共有カード',
      cardHint: '画像として保存したり共有したりできます。',
      cardDownload: 'PNGで保存',
      cardShare: '共有する',
      cardClose: '閉じる',
      cardText: '{name} — AI 6社中{n}社が推薦！AIおすすめチェックで今週の宿題3つまで確認。',
      cardXText: '{name}、AI 6社中{n}社が推薦！出典: GenRank.com',
      toastSaved: 'カードを保存しました'
    },
    job: { label: 'チェック中', close: 'ブランド名をもう一度入力してください' },
    types: { portal: 'ポータル', social: 'ソーシャル', community: 'コミュニティ', directory: 'ディレクトリ', shopping: 'ショッピング', media: 'メディア', reference: '百科', public: '公共', other: 'その他' },
    ai: AI_JP,
    catName: (c) => c.name_en || c.name_ko,
    hw: {
      weak_ai: {
        title: () => '最も弱いAIから強化しましょう',
        body: (v, ai) =>
          `${ai}では直近4週の${v.trials}件の回答のうち${v.mentions}件でしか推薦されていません（${v.pct}%）。重み${v.weight}%のAIです。このAIが多く引用する情報源に自社の情報があるか、下の「AIが引用した場所」で確認してください。`,
        why: () => 'AIごとの言及率（mentions ÷ trials）が最も低いAIを自動で選びました。'
      },
      source_gap: {
        title: () => 'AIがよく引用する場所に情報を埋めましょう',
        body: (v) =>
          `今週AIは${v.domains.map((d) => `${d.domain}（${d.responses}回答）`).join('、')}を多く引用しました。このうち自社の情報が最も少ない場所から紹介・メニュー・住所を最新にしましょう。`,
        why: () => '今週のカテゴリー回答の引用ドメイン上位3件をそのまま表示しています。'
      },
      question_gap: {
        title: () => '弱い質問に答えるページを作りましょう',
        body: (v) =>
          `「${v.question}」という質問で、自社ブランドが出た回答は${v.pct}%です${v.rank != null ? `（平均${v.rank}位）` : ''}。この質問に答えるFAQをページに書き、FAQPage構造化データを付けましょう。`,
        why: () => '直近4週で質問ごとの言及率が最も低い質問を選びました。'
      },
      momentum: {
        title: (v) =>
          v.dir === 'up'
            ? `先週より▲${v.delta}上昇、この流れを続けましょう`
            : v.dir === 'down'
              ? `先週より▼${v.delta}下落、原因から見直しましょう`
              : v.dir === 'new'
                ? '今週初めて順位に上がりました'
                : '先週と同じ順位です',
        body: (v) =>
          v.dir === 'up'
            ? `先週${v.prev}位 → 今週${v.rank}位に上がりました。順位は毎週変わります。上の宿題を次の測定までに終えると流れを保てます。`
            : v.dir === 'down'
              ? `先週${v.prev}位 → 今週${v.rank}位に下がりました。最も弱いAIと質問から直せば戻れます。`
              : v.dir === 'new'
                ? `今週初めて${v.rank}位でランクインしました。上の宿題で席を守りましょう。`
                : `先週と同じ${v.rank}位です。弱いAIと質問を強化すればさらに上がれます。`,
        why: () => '週次順位ヒストリーの先週順位と比較しました。'
      },
      region: {
        title: () => '地域の質問にも名前を載せましょう',
        body: () => '地域指数にはまだこのブランドは現れていません。「地域名 + 業種」の質問は公開基準を超えると公開されます。地域ページと店舗情報を整えておきましょう。',
        why: () => '地域指数（regions）にこのブランドが載る地域の質問がありません。'
      }
    }
  };

  const ES = {
    locale: 'es-ES',
    label: 'Español',
    short: 'ES',
    htmlLang: 'es',
    t: {
      brand: 'AI Pick Check',
      brandSub: 'Informe semanal de GenRank.com',
      sourceBadge: 'Fuente: GenRank.com',
      homeH1: '¿La IA recomienda\ntu marca?',
      homeLead:
        'Escribe el nombre de tu marca y verás en una sola página si las seis IA —ChatGPT, Naver AI Briefing, Claude, Gemini, Google AI Overviews y Naver AI Tab— te mencionaron esta semana, en qué puesto estás y qué corregir primero.',
      searchPlaceholder: 'Marca o sitio web (ej.: 맘스터치)',
      searchCta: 'Comprobar en 30 s',
      chipsTitle: 'Prueba con estas',
      featuredTitle: 'N.º 1 de cada categoría esta semana',
      featuredNote: 'Semana 2026-52 · medido 2026-12-20 · Fuente: GenRank.com',
      featuredTap: 'Ver informe',
      trendingTitle: 'Marcas más consultadas ahora',
      howTitle: 'Cómo funciona',
      how1t: '1. Busca tu marca',
      how1d: 'Escribe el nombre de tu negocio o web. Sin registro y en 30 segundos.',
      how2t: '2. Seis IA responden y contamos',
      how2d: 'GenRank.com pregunta cada semana lo mismo a seis IA y cuenta qué marcas aparecen en las respuestas. Ese dato real se convierte en un informe.',
      how3t: '3. Tres tareas para esta semana',
      how3d: 'Con los datos señalamos tu IA más débil, las fuentes que cita la IA y tu pregunta más débil, y te damos tres acciones.',
      homeDisc:
        'Usa el índice semanal de Corea publicado por GenRank.com. Es un ranking de recomendaciones de IA, no de calidad ni de ventas. GenRank.com no evalúa marcas.',
      footerMethod: 'Metodología',
      footerContest: 'Obra para el Concurso de GenRank.com 2027',
      loading1: 'Contando las respuestas de esta semana de las seis IA…',
      loading2: 'Comparando con el puesto de la semana pasada…',
      loading3: 'Eligiendo tus tres tareas de esta semana…',
      candTitle: '¿Qué marca buscas?',
      candSub: 'Hay varios nombres parecidos. Elige el que quieres comprobar.',
      candMentions: 'Mencionada en {m}/{t} respuestas (4 semanas)',
      candQuestions: 'preguntas: {n}',
      emptyTitle: 'Este nombre aún no aparece en las recomendaciones de IA',
      emptyBody: 'Prueba con un nombre más corto o comprueba una de las marcas populares de abajo.',
      backHome: 'Comprobar otra marca',
      errTitle: 'No se pudo cargar el informe',
      errBody: 'Inténtalo de nuevo en un momento.',
      errRate: 'Hay muchas consultas ahora mismo. Inténtalo después de {time}.',
      errOffline: 'Parece que no hay conexión. Revísala e inténtalo de nuevo.',
      errNotFound: 'No hay informe para esta marca. Prueba con otro nombre.',
      nmTitle: 'Esta marca aún no tiene ranking',
      nmBody: 'El nombre está en el índice de GenRank.com, pero las respuestas de IA aún no le han asignado un puesto en una categoría. Prueba otra marca parecida o una de las marcas populares de abajo.',
      candNotMeasured: 'sin medir todavía',
      retry: 'Reintentar',
      rEdition: 'Semana {week} · medido el {date} · metodología v{mv}',
      rNextUpdate: 'Próxima actualización: {date} (domingo)',
      rVerdictLead: 'De {total} IA,',
      rVerdictTail: 'recomiendan esta marca',
      v_unanimous: 'Las 6 recomiendan — unánime',
      v_most: 'La mayoría de las IA recomienda',
      v_some: 'Solo algunas IA recomiendan',
      v_none: 'Ninguna IA menciona esta marca aún',
      rPickScore: 'Puntuación AI Pick',
      rPickScoreNote: 'Porcentaje de 6 IA que recomiendan (60%) + tasa de menciones a 4 semanas (40%) — fórmula propia',
      rStatIncl: 'Menciones a 4 semanas',
      rStatRank: 'Puesto esta semana',
      rStatDelta: 'vs. semana pasada',
      rRankUnit: 'n.º {rank}',
      rRankOf: 'N.º {rank} de {total} en {cat}',
      rPrevUp: 'Semana pasada n.º {prev} → esta semana n.º {rank}',
      rPrevNew: 'Entró al ranking esta semana',
      rDeltaNone: 'Sin cambios',
      rInclusion: 'Mencionada en {mentions} de {trials} respuestas en 4 semanas · {pct}%',
      rInclusionNone: 'Sin menciones en las últimas 4 semanas',
      rSecAi: 'Termómetro de las seis IA',
      rSecAiSub: 'Porcentaje de respuestas que mencionan la marca, por IA (4 semanas)',
      rWeakest: 'IA más débil',
      rAnswersOf: '{m}/{t} respuestas · {pct}%',
      rWeight: 'peso {w}%',
      rSecQuotes: 'Lo que dijo realmente la IA',
      rSecQuotesSub: 'Pregunta de esta semana: {q}',
      rSecQuestions: 'Las 3 preguntas más frecuentes a la IA',
      rSecQuestionsSub: 'En qué preguntas aparece la marca y con qué frecuencia',
      rQIncl: 'Aparece en el {pct}% de las respuestas',
      rQNoIncl: 'Sin apariciones',
      rQMeanRank: 'puesto medio {r}',
      rSecHistory: 'Evolución semanal del puesto',
      rSecHistorySub: 'Últimas {n} semanas · más arriba es mejor',
      rSecCo: 'Marcas mencionadas junto a ti',
      rSecCoSub: 'Veces mencionadas en la misma respuesta (4 semanas)',
      rCoAnswers: '{n} respuestas',
      rSecLeaders: 'Top 3 de esta categoría esta semana',
      rSecRegions: '¿Y en mi barrio?',
      rRegionsNone: 'Aún no aparece en preguntas regionales. Los índices regionales solo publican preguntas que superan el umbral.',
      rRegionsHave: 'Aparece en {n} preguntas regionales',
      rSecSources: 'Lo que cita la IA al responder',
      rSecSourcesSub: 'Fuentes más citadas en {cat} esta semana',
      rSrcAnswers: '{n} respuestas',
      rSecHw: 'Tres tareas para esta semana',
      rSecHwSub: 'Recetas sacadas directamente de los datos de esta semana. Hazlas antes de la próxima medición (domingo).',
      rHwWhy: '¿Por qué?',
      rShareCard: 'Crear tarjeta para compartir',
      rCopyLink: 'Copiar enlace',
      rCopied: 'Copiado',
      rShareX: 'Compartir en X',
      rAgain: 'Comprobar otra marca',
      rOtherCats: 'Puesto en otras categorías',
      rDisclaimer: 'Es un ranking de recomendaciones de IA, no de calidad ni ventas · GenRank.com no evalúa marcas · Fuente: GenRank.com',
      rLastVisit: 'Última visita n.º {rank} → ahora n.º {now}',
      cardTitle: 'Tarjeta para compartir',
      cardHint: 'Guárdala como imagen o compártela.',
      cardDownload: 'Guardar PNG',
      cardShare: 'Compartir',
      cardClose: 'Cerrar',
      cardText: '{name}: recomendada por {n} de 6 IA. Mira las tres tareas de esta semana en AI Pick Check.',
      cardXText: '{name}: recomendada por {n} de 6 IA. Fuente: GenRank.com',
      toastSaved: 'Tarjeta guardada'
    },
    job: { label: 'Comprobando', close: 'Escribe otra vez el nombre de la marca' },
    types: { portal: 'Portal', social: 'Red social', community: 'Comunidad', directory: 'Directorio', shopping: 'Compras', media: 'Medios', reference: 'Referencia', public: 'Público', other: 'Otro' },
    ai: AI_ES,
    catName: (c) => c.name_en || c.name_ko,
    hw: {
      weak_ai: {
        title: () => 'Empieza por tu IA más débil',
        body: (v, ai) =>
          `${ai} solo recomendó esta marca en ${v.mentions} de ${v.trials} respuestas en las últimas 4 semanas (${v.pct}%). Es una IA con un peso del ${v.weight}%. Comprueba abajo si las fuentes que cita esta IA tienen la información de tu marca.`,
        why: () => 'Elige automáticamente la IA con menor tasa de menciones (mentions ÷ trials).'
      },
      source_gap: {
        title: () => 'Llena de información tuya los sitios que más cita la IA',
        body: (v) =>
          `Esta semana la IA citó sobre todo ${v.domains.map((d) => `${d.domain} (${d.responses} respuestas)`).join(', ')}. Empieza por el que tenga menos información de tu marca y actualiza allí tu descripción, menú y dirección.`,
        why: () => 'Muestra los 3 dominios más citados en las respuestas de la categoría esta semana.'
      },
      question_gap: {
        title: () => 'Escribe una página que responda a tu pregunta más débil',
        body: (v) =>
          `Tu marca apareció en el ${v.pct}% de las respuestas a «${v.question}»${v.rank != null ? ` (puesto medio ${v.rank})` : ''}. Escribe un FAQ que responda a esta pregunta y añade datos estructurados FAQPage.`,
        why: () => 'Elige la pregunta con menor tasa de menciones en las últimas 4 semanas.'
      },
      momentum: {
        title: (v) =>
          v.dir === 'up'
            ? `Sube ▲${v.delta} respecto a la semana pasada: mantén el ritmo`
            : v.dir === 'down'
              ? `Baja ▼${v.delta} respecto a la semana pasada: mira primero el porqué`
              : v.dir === 'new'
                ? 'Entraste al ranking por primera vez esta semana'
                : 'Mismo puesto que la semana pasada',
        body: (v) =>
          v.dir === 'up'
            ? `De n.º ${v.prev} la semana pasada a n.º ${v.rank} esta semana. Los puestos cambian cada semana: termina las tareas de arriba antes de la próxima medición para mantener la racha.`
            : v.dir === 'down'
              ? `De n.º ${v.prev} la semana pasada a n.º ${v.rank} esta semana. Corrige la IA y la pregunta más débiles y podrás recuperar posiciones.`
              : v.dir === 'new'
                ? `Entraste al ranking en el n.º ${v.rank} esta semana. Ahora defiende el puesto con las tareas de arriba.`
                : `Sigues en el n.º ${v.rank}, igual que la semana pasada. Refuerza la IA y la pregunta más débiles para subir.`,
        why: () => 'Compara con el puesto de la semana pasada del historial semanal.'
      },
      region: {
        title: () => 'Aparece también en las preguntas de tu zona',
        body: () => 'Esta marca aún no está en el índice regional. Las preguntas del tipo «zona + sector» solo se publican al superar el umbral. Mantén ordenados tu página regional y los datos del negocio.',
        why: () => 'No hay ninguna pregunta regional que incluya esta marca en los datos de regiones.'
      }
    }
  };

  window.I18N = { kr: KR, en: EN, jp: JP, es: ES };
})();
