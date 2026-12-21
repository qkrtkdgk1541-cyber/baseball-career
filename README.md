# 무명에서 골글까지

고교 시절부터 프로 진출과 은퇴까지 한 선수의 커리어를 이어 가는 웹 기반 야구선수 커리어 시뮬레이션입니다.

- **실행 화면:** https://highschool-to-mlb-moble.qkrtkdgk1541.chatgpt.site/
- **기간:** 2026.10 ~ 2026.11.26
- **구성:** 개인 프로젝트
- **기술:** HTML5, CSS3, JavaScript, localStorage, Node.js

## 주요 기능

- 144경기 시즌 진행과 시즌 기록 집계
- 드래프트, 계약, 이적, 개인상
- 소수점 성장분을 내부에 누적하고 화면에는 정수 능력치로 표시
- 브라우저 자동 저장과 JSON 백업·복원

## 실행

Node.js가 필요합니다.

```bash
node server.cjs
```

브라우저에서 http://127.0.0.1:4173 을 엽니다.

## 검사

`check-*.cjs`는 기능별 회귀 검사입니다. 한 번에 실행하려면 다음을 사용합니다.

```bash
node check.cjs
```

## 구조

- `dist/`: 게임 화면과 규칙 소스, 이미지
- `worker/`: 배포용 서버 코드
- `build-site.cjs`: 배포 묶음 생성. 배포 설정 파일(`.openai/hosting.json`)은 저장소에 없습니다.
