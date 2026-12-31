# Tick

매일 20분, 뉴스·AI·오픈소스·기술 지식·게임을 보는 개인용 웹앱.

| 시각(한국) | 하는 일 | AI |
|---|---|---|
| 03:47~05:37 | `collect.yml`: 뉴스 묶기, 별 증가량, 시세, 게임 정보 수집 → `raw/today.txt` | 안 씀 |
| 06:20 | Claude 예약 작업: `scripts/ready.sh`로 자료를 받아(수집이 늦었으면 직접 깨움) 요약 하나를 `claude/daily-날짜` 브랜치에 올림 | 하루 1회 |
| 직후 | `merge.yml` 검사하고 합치기 → `publish.yml` 배포 | 안 씀 |
| 08:30 | 요약이 안 왔으면 피드 소개글과 사진으로 발행 | 안 씀 |

- 요약 규칙: `docs/prompt.md` (예약 작업이 매일 이 파일을 읽으므로 고치면 바로 반영)
- 지식 원고: `scripts/learn-src.mjs`, 과거 게임 원고: `scripts/games-src.mjs`, 상세 글: `scripts/deep/` (쓰는 법은 `GUIDE.md`) → `node scripts/build-content.mjs`
- 앱 만들기 분야 원고(기술, 용어): `scripts/app-src.mjs` → `node scripts/build-content.mjs terms`. 분야는 홈의 설정에서 고르고, 그날의 글은 화면에서 날짜로 정한다.
- 개발 기초 원고: `scripts/dev-src.mjs`(기술 글은 게임 개발 분야와 함께 쓴다), 디자인 원고: `scripts/design-src.mjs`, 돈 버는 구조 원고(분석 탭): `scripts/money-src.mjs` → 같은 명령.
- 앱 뜯어보기 원고(분석 탭): `scripts/study-src.mjs` → 같은 명령. 사실은 출처를 달고 해석과 나눠 쓴다. 앱 화면 사진은 쓰지 않는다.
- 추가 원고(석 달치): `scripts/more/1/`, 요즘 게임은 `scripts/deep/now-*.json`. 쓰는 법은 `scripts/more/GUIDE.md`, 검사는 `node scripts/check-more.mjs`. 더 넣을 때는 `scripts/more/2/`처럼 새 폴더에 둔다. 있던 폴더에 끼우면 지난 날의 글이 바뀐다.
- 용어 원고: `scripts/terms-src.mjs` → `node scripts/build-content.mjs terms`, 움직이는 그림은 `site/js/demo.js`
- 검사: `node --test`. 요약에 원문에 없는 숫자가 있으면 그 카드는 버린다.
- 뉴스 출처는 저작권 고지에 AI 이용 금지가 없는 곳만 쓴다. 기사 본문은 저장하지 않고 원문 링크를 단다.
- 뉴스 사진은 위키백과 대표 사진 중 자유 이용 허락이 있는 것만 쓰고 출처를 단다: `scripts/photo.mjs`
- 저장, 메모, 퀴즈 기록은 쓰는 기기에만 남는다.
- AI 채팅: 화면은 `site/js/chat.js`, Claude 연결과 답변 규칙은 `site/js/claude.js`. 서버 없이 브라우저에서 바로 부른다. API 키는 저장소에 두지 않고 쓰는 기기에 직접 넣는다. `site/lib/anthropic.js`는 공식 SDK를 esbuild로 한 파일로 묶은 것.
