# 변경 이력 (CHANGELOG)

> 이 파일은 `.git` 폴더가 없는 로컬/구글드라이브 백업 폴더에서도 전체 작업 이력과 커밋 흐름을 그대로 추적할 수 있도록 유지합니다.  
> 기준 브랜치: `chore-push-file-to` (`https://github.com/kangti02-debug/geunjae-judgment-calculator`)

---

## 2026-12-31

### 6. 4분 사용 설명 동영상 제작·Gmail 발송 및 최종 3중 통합 백업
- 실제 `근재_예판금_산출_보완판_망분리용.html` 화면(1920×1080 Full HD) + 한국어 신경망 내레이션(`ko-KR-SunHiNeural`) + 동기화 자막·12챕터 구성의 **`근재_예판금_산출_사용설명서_4분.mp4`** (4분 18초, 7.55 MB) 생성.
- 최종 망분리 HTML과 4분 MP4 동영상을 `kangti02@gmail.com`으로 발송 완료.
- 최신 인수인계서(`HANDOFF.md`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `CLAUDE.md`)와 동영상 포함 전체 산출물을 **GitHub(`chore-push-file-to`), 바탕화면(`AI놀이터`), 구글 드라이브(`G:\내 드라이브`)** 3곳에 완전 백업.

### 5. 다른 PC/프로젝트 인수인계 체계 정비 (`HANDOFF.md`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, `CLAUDE.md`) — 커밋 `994f05f`
- 다른 PC나 새 AI 세션에서 폴더만 열어도 이전 작업 이력, 확정 정책 6건, 남은 2·3단계 로드맵, 검증 명령을 즉시 파악할 수 있도록 루트 인수인계 문서 및 AI 에이전트 지침 파일 추가.
- GitHub(`chore-push-file-to`), 바탕화면(`AI놀이터`), 구글 드라이브(`G:\내 드라이브`) 3곳 동기화.

### 4. 산재 장해등급–맥브라이드 연계 참고표(42건) 통합 — 커밋 `99b1dbf`
- **배경**: 사용자 제공 `sanjae_mcbride_ref.html` 표를 `'산재 장해등급으로 참고값 찾기'`(`#gj-find`) 박스 안에 통합.
- **변경 파일**: `소스/mcb.js`, `소스/index.html`, `소스/app.js`, `근재_예판금_산출_보완판_망분리용.html`, `tests/engine.test.js`, `tests/check-offline.js`.
- **내용**:
  - 1~14급 마스터(`SANJAE_GRADE_MASTER`), 5개 부위 42건 연계표(`DISABILITY_TABLE`), 복합장해 병합(`calcCombinedMcBride`), 조정등급 추정(`estimateAdjustedSanjaeGrade`) 추가.
  - 옥외/옥내 직종 전환, 6개 부위 탭, 실시간 검색, 다중 체크 합산 요약 바, `예판금 계산기에 반영` 버튼 구현(장해 부위 자동 추가 + 한시/영구 자동 매핑 + 빈 산재등급 자동 입력 + 감정 전 추정 배지 연동).
  - 기존 직업계수(1~9) 세부 조회는 하단 접기(`#gj-find-detail`)로 보존.
- **검증**: `npm.cmd test` 14/14 통과, `check:offline` 바이트 일치(`231 KB`, `urls=0`), 헤드리스 Edge 실브라우저 검증 통과.

### 3. 1단계(P0) 구현 + Codex 독립 리뷰 지적 10건 전수 수정 — 커밋 `f064c01`
- **변경 파일**: `.gitignore`, `package.json`, `package-lock.json`, `소스/engine.js`, `소스/data.js`, `소스/index.html`, `소스/app.js`, `소스/report.js`, `소스/build-offline.js`, `근재_예판금_산출_보완판_망분리용.html`, `tests/engine.test.js`, `tests/check-offline.js`, `docs/handoff/03-impl.md`, `docs/handoff/04-review.md`.
- **내용**:
  - **빌드·회귀 테스트 기반**: `package.json`/`package-lock.json`, `npm run verify`(`test` + `build:offline` + `check:offline`), 외부 URL/잔존 태그 실패 게이트, 법제처 일련번호 텍스트 보존.
  - **엔진 경계값 수정(F1~F4, H2)**: 수급자격 초과 지정 자동 상한·경고, 명시 `0명` 보존, 배우자 직접 지정 시 숨은 `recvN=0` 차단, 부모 0명 유령 연금자격 차단, 무상속인 사망 경고, 반복 향후치료비 1,200회 확장 및 초과 경고, 피재자과실담보 0% 제외 약관 안내, `H(n)` 과대 입력 방어.
  - **노임단가 문구 정정 및 업로드(F6, H1, M3, M5)**: `WAGE_META` 단일화(`2024년 9월` 정정), CSV(양방향)/JSON 업로드·양식 내려받기·기본 복원, 비인용 쉼표(`175,000`)·미닫힌 따옴표·중복·배열·프로토타입 키(`__proto__`/`constructor`) 엄격 차단.
  - **UI·저장·검증(P0-1~P0-5, H3, H5, M1, M2, M4)**: `sessionStorage` 기본 전환, 복원/구 PC 기록 삭제/저장 실패 배너, `모두 지우기`·`되돌리기` 분리(사건명·PDF·복사 영역 초기화, `opSeq` 비동기 취소), 정적+동적 행 엄격 숫자 검증, `limit` 1원 이상+`보상한도 없음 확인` 체크박스, 초안/미확인 배너, 제작자 표기 `12px` 축소 유지.
  - **다중 페이지 PDF(H4)**: `report.js` 2장 이상 자동 분할, 표 헤더 반복, `facts`/`table`/`warn` 줄 단위 분할(6,000자 초장문 좌표 검증 통과), 경고 무생략.
- **검증**: `npm.cmd test` 13/13 통과, `check:offline` 바이트 일치(`200 KB`, `urls=0`), 헤드리스 Edge 실브라우저 검증 통과.

### 2. `계산 근거` 접기/열기 1차 UI 개선 + Claude/Codex 오케스트레이션 검토 — 커밋 `2b879ff`
- **변경 파일**: `소스/index.html`, `소스/app.js`, `근재_예판금_산출_보완판_망분리용.html`, `docs/handoff/01-context.md`, `docs/handoff/02-claude-plan.md`, `docs/handoff/02-codex-review.md`.
- **내용**:
  - 페이지 하단 `계산 근거` 섹션에 초기 접힘(`열어보기`/`접기`) 적용.
  - Claude(`claude-opus-5-6`) UX/기획 개선 설계안(`02-claude-plan.md`)과 Codex(`gpt-6.1-sol`) 독립 코드 감사(`02-codex-review.md`) 병렬 수집.

### 1. 초기 프로젝트 GitHub 반영 — 커밋 `902a8f6`
- **내용**: 기존 로컬 작업물 11개 파일(망분리 HTML 1, 소스 7, 참고 문서 3)을 Public 저장소 `kangti02-debug/geunjae-judgment-calculator`의 `chore-push-file-to` 브랜치에 최초 커밋·푸시.
