# AGENTS.md — AI 에이전트 공통 작업 지침

이 프로젝트(**근재보험 예판금 산출 보완판**)를 다른 PC나 새 세션에서 열었을 때, 모든 AI 에이전트(Antigravity, Codex, Claude 등)는 작업을 시작하기 전에 아래 순서와 규칙을 반드시 따릅니다.

## 1. 작업 시작 전 필독 파일
1. **[HANDOFF.md](./HANDOFF.md)** — 최신 상태, 사용자 확정 정책 6건, 완료 내역, 남은 P1/P2 로드맵
2. **[CHANGELOG.md](./CHANGELOG.md)** — `.git` 없이도 확인 가능한 전체 변경 이력
3. 필요 시 상세 기록: `docs/handoff/01-context.md` ~ `04-review.md`

## 2. 필수 준수 규칙 (사용자 확정)
- **`main` 병합 및 외부 배포 금지**: 사용자의 명시적 승인 없이는 `main` 병합이나 외부 배포를 하지 않는다.
- **배포 HTML 직접 편집 금지**: `근재_예판금_산출_보완판_망분리용.html`은 `소스/`에서 자동 생성되는 산출물이다. 반드시 `소스/`만 수정한 뒤 `npm.cmd run build:offline`으로 재생성한다.
- **망분리 외부 URL 0건 유지**: 배포 HTML에 `http://`·`https://`·외부 폰트·외부 스크립트가 절대 남지 않아야 한다(`npm.cmd run check:offline` 통과 필수).
- **확정된 제품 정책 유지**:
  - PDF는 경고·표 행을 생략하지 않고 2장 이상 자동 분할 허용
  - 기본 자동 저장소는 `sessionStorage`(창 닫으면 자동 삭제) 유지
  - 제작자 표기(`2027년 일반업무지원파트 강태일 제작/배포`)는 `12px` 축소 유지
  - 피재자과실담보 특약은 사업주 책임 0% 제외(`r > 0`)가 약관 기준
  - 내장 `WAGE_FROM` 계산 기준일 유지 + CSV/JSON 노임단가 업로드 기능 유지
- **대표 기준 사례 회귀 방지**: 기본 가상 예시(`EX`)의 예판금은 **`96,804,176원`**과 일치해야 한다(의도적 산식 변경 승인 시 제외).

## 3. 작업 완료 시 필수 검증 및 기록
1. 코드 변경 후 반드시 실행(Windows PowerShell에서는 `npm.cmd` 사용):
   ```powershell
   npm.cmd run verify
   ```
   (`npm test` + `npm run build:offline` + `npm run check:offline` 전체 통과 확인)
2. 의미 있는 기능/정책 변경이 끝나면 **[HANDOFF.md](./HANDOFF.md)**와 **[CHANGELOG.md](./CHANGELOG.md)**를 최신 상태로 갱신한다.
3. 오케스트레이션 워크플로우 시 워커 에이전트의 **재귀 호출 금지**.
