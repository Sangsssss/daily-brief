# 데일리 브리핑

매일 15~20분, 뉴스·AI·오픈소스·기술 지식·게임을 보는 개인용 웹앱.

| 시각(한국) | 하는 일 | AI |
|---|---|---|
| 04:40 | `collect.yml`: 뉴스 묶기, 별 증가량, 시세, 게임 정보 수집 → `raw/today.txt` | 안 씀 |
| 06:20 | Claude 예약 작업: `raw/today.txt`를 읽고 요약 하나를 `claude/daily-날짜` 브랜치에 올림 | 하루 1회 |
| 직후 | `merge.yml` 검사하고 합치기 → `publish.yml` 배포 | 안 씀 |
| 08:30 | 요약이 안 왔으면 제목과 링크만으로 발행 | 안 씀 |

- 요약 규칙: `docs/prompt.md` (예약 작업이 매일 이 파일을 읽으므로 고치면 바로 반영)
- 지식 원고: `scripts/learn-src.mjs`, 과거 게임 원고: `scripts/games-src.mjs`, 상세 글: `scripts/deep/` (쓰는 법은 `GUIDE.md`) → `node scripts/build-content.mjs`
- 용어 원고: `scripts/terms-src.mjs` → `node scripts/build-content.mjs terms`, 움직이는 그림은 `site/js/demo.js`
- 검사: `node --test`. 요약에 원문에 없는 숫자가 있으면 그 카드는 버린다.
- 뉴스 출처는 저작권 고지에 AI 이용 금지가 없는 곳만 쓴다. 기사 본문은 저장하지 않고 원문 링크를 단다.
- 저장, 메모, 퀴즈 기록은 쓰는 기기에만 남는다.
