# CLAUDE.md

이 프로젝트의 전체 맥락, 확정 정책, 변경 이력, 검증 규칙은 아래 두 문서에 단일 출처로 관리합니다. 작업 전 반드시 먼저 읽으십시오.

- **[AGENTS.md](./AGENTS.md)** — AI 에이전트 공통 작업 규칙 및 검증 명령(`npm.cmd run verify`)
- **[HANDOFF.md](./HANDOFF.md)** — 최신 인수인계 상태, 사용자 확정 정책 6건, 완료 사항 및 P1/P2 로드맵
- **[CHANGELOG.md](./CHANGELOG.md)** — 전체 변경 이력

핵심 요약:
1. `근재_예판금_산출_보완판_망분리용.html`은 직접 편집하지 말고 `소스/` 수정 후 `npm.cmd run build:offline`으로 생성한다.
2. 사용자 승인 전 `main` 병합·외부 배포 금지.
3. 주요 변경 후 `HANDOFF.md`와 `CHANGELOG.md`를 함께 갱신한다.
