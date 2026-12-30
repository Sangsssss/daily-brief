#!/usr/bin/env bash
# 요약 작업이 맨 먼저 부른다. 깃허브 예약이 늦어 오늘 자료가 없으면, 가지를 올려 수집을 깨우고 기다린다.
D=$(TZ=Asia/Seoul date +%F)
fresh(){ git pull -q origin main 2>/dev/null; head -1 raw/today.txt | grep -q "$D"; }
if ! fresh; then
  git push -q -f origin "HEAD:refs/heads/claude/collect-$D"
  for _ in $(seq 1 19); do sleep 5; fresh && break; done
fi
if fresh; then cat docs/prompt.md; echo '=== 자료'; cat raw/today.txt
else echo "오늘($D) 자료가 아직 없음. 이 스크립트를 한 번만 더 실행하고, 그래도 없으면 아무것도 올리지 말고 끝낸다."; fi
