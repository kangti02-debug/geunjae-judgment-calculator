# 03. 1단계(P0) 구현 및 동작 확인 결과

- 작성일: 2026-12-31 / 브랜치: `chore-push-file-to` (체크포인트 `2b879ff` 이후 변경)
- 승인 조건 반영:
  1. 중간 저장(체크포인트 `2b879ff`) 푸시 후 1단계(P0) 구현
  2. PDF 2장 이상 자동 분할 허용 (경고·표 행 무생략)
  3. 기본 저장 방식 `sessionStorage`(창 닫으면 자동 삭제) 변경 + 제작자 실명 표기 축소(`12px`) 유지
  4. 피재자과실담보 약관 기준(`r > 0`) 유지 + 노임단가 계산 기준일 유지·문구 정정 + **노임단가 기준 업로드(CSV/JSON) 기능 추가**

## 변경 파일 목록
- `.gitignore`, `package.json`, `package-lock.json`
- `소스/build-offline.js`: 루트 `근재_예판금_산출_보완판_망분리용.html` 직접 출력, 법제처 일련번호 텍스트 보존, 외부 URL/`script src`/`light-dark`/`inset` 잔존 시 비정상 종료(`exit 1`)
- `소스/engine.js`:
  - `H(n)` 과대 입력 방어 상한(`12000`), `heirs` 자녀 수 상한(`50`)
  - F1: `recvN` 빈칸 vs `0` 구분, 연금 수급자격자 수 초과 지정 시 자동 상한 적용 및 경고(`recvCapped`, `recvZero`)
  - F2: `parents === 0`일 때 유령 부모 연금자격 차단, 무상속인 사망 시 `noHeir: true` 및 경고 추가
  - F3: 반복 향후치료비 600회 무통보 절단 해소(1,200회까지 계산, 초과 시 `truncated: true` 및 경고)
  - F4: 피재자과실담보 `r > 0` 유지 + `r === 0`일 때 약관상 미적용 안내 경고 추가
- `소스/data.js`:
  - `WAGE_META` 단일 메타데이터 정의(`2026년 9월 1일 적용(2026년 5월 조사 기준)`, `otherStart: '2024-09-01'`)
  - `parseWageUpload` (CSV 2가지 방향·JSON·UTF-8 BOM·엄격 날짜/금액 검증·기존 단가표 병합) 및 `makeWageCsvTemplate` 추가
- `소스/index.html`, `소스/app.js`:
  - `sessionStorage` 기본 저장(`gj-plus-session-v2`), 세션 복원 안내 배너(`#gj-restored`), 구 `localStorage` 잔존 시 삭제 안내(`#gj-legacy`)
  - `모두 지우기`(`#gj-new`)와 `이전 입력 되돌리기`(`#gj-undo`) 분리, 지우기 시 보고서 사건명(`#gj-rname`)·미리보기 초기화, 새 입력 후 되돌리기 시 `confirm()` 보호
  - `strictNum` + `NUM_RULES` 기반 엄격 숫자 검증(음수 `-10`, 지수 `1e6`, `workDays=0` 등 차단) 및 `sanitizeState` 스키마 방어(손상 저장값 크래시 방지)
  - `보상한도 없음 확인`(`#gj-noLimit`) 체크박스 추가, 주요 기본값·미확인 항목 배너(`#gj-status`) 및 복사문·PDF 반영
  - 노임단가 기준 업로드 UI(`#gj-wageup`, CSV 양식 내려받기, 기본 단가표 복원) 및 하단 문구 동적 동기화(`2024년 9월`)
  - 제작자 표기 `12px` 축소 유지(`.maker-top`, `.maker-foot`), 구형 브라우저 포커스/`.picked` 보조 스타일
- `소스/report.js`:
  - `GJPDF.draw` / `GJPDF.pdf` 다중 페이지(1쪽 또는 2쪽 이상) 자동 분할, 표 헤더 자동 반복, 쪽 번호(`1 / N`) 및 푸터 배치, 모든 확인사항(warn) 무생략
- `근재_예판금_산출_보완판_망분리용.html`: `npm run build:offline`로 재생성(189 KB, 외부 URL 0건)
- `tests/engine.test.js`, `tests/check-offline.js`: 자동 단위·회귀 테스트 10건 및 오프라인 배포본 무결성 검증 스크립트

## Codex 독립 리뷰(`04-review.md`) 후속 수정 및 재검증
- **H1(비인용 CSV 쉼표/중복/배열)**: `parseWageUpload`에 행별 열 개수 일치 검사, 닫히지 않은 따옴표 거부, 중복 날짜·직종 거부, 천 단위 쉼표 엄격 검증 및 JSON 원시 타입 검사 적용
- **H2(숨은 `recvN=0`에 의한 배우자 공제 누락)**: `app.js`에서 자녀/부모 선택 시에만 `recvN` 전달, `engine.js`에서 배우자 직접 지정 시 항상 `want=1` 고정
- **H3(복원 시 행 잘림)**: `MAX_PARTS=30`, `MAX_PAYS=100`, `MAX_FUTS=50` 상수를 추가 버튼과 `sanitizeState`에 동일 적용
- **H4(초장문 PDF 잘림)**: `report.js`의 `facts`, `table`, `warn` 모두 줄 단위 페이지 분할 구현(6,000자 초장문 모의 Canvas 좌표 검증 통과, `MAX_Y` 초과 0건)
- **H5(포맷 선변환 및 동적 행 미검증)**: `.m` 서식 처리를 순수 숫자+쉼표일 때만 적용(`1.5` 등 오입력 보존), `strictNum` 천 단위 쉼표 엄격화, 장해 부위·지급 내역·향후치료비 동적 행 전체 검증 추가
- **M1~M5**: `limit` 1원 이상 검증(0원 모호성 제거), `sanitizeState` 불리언·단가표 엄격 검증 및 저장 실패 배너(`#gj-saveerr`), 프로토타입 키(`__proto__`/`constructor`/`prototype`) 차단 및 업로드 크기 상한, `clearReportOutputs` 시 `copied`/`copytext` 초기화 및 비동기 작업 취소 토큰(`opSeq`), 업로드 병합·변경 건수 안내 추가
- **재검증 결과**: `npm.cmd test` **13/13 통과**, `npm.cmd run build:offline` **200 KB / 외부 URL 0건**, `npm.cmd run check:offline` **바이트 완전 일치(`parity=byte-exact`)**, Edge 헤드리스 실브라우저 검증 통과

- `npm.cmd test`: 10/10 통과 (대표 예시 `96,804,176원`, F1~F4, 날짜/윤년/호프만, 자기부담금, 복합장해율, CSV/JSON 노임단가 파서, 1쪽/2쪽 PDF 1.4 구조)
- `npm.cmd run build:offline`: 성공 (`KB=189 urls=0 lightDark=false inset=false`)
- `npm.cmd run check:offline`: 통과 (`urls=0, details=12, samplePay=96,804,176원`, 소스·배포본 엔진 결과 100% 일치)
- Edge 헤드리스 실브라우저 검증(`file:///.../근재_예판금_산출_보완판_망분리용.html`):
  - `계산 근거` 초기 접힘(`false`/`열어보기`) → 클릭 열림(`true`/`접기`) 확인
  - 제작자 표기 상·하단 `12px`, 특수직종 시작월 `2024년 9월` 확인
  - 예시 산출 `96,804,176원`, `sessionStorage` 저장 및 `localStorage` 미사용 확인
  - 지우기 후 사건명 `""` 초기화, `되돌리기` 버튼 표시 및 복원 확인
  - CSV 노임단가 업로드(`2026-09-01`, `200,000원`) 시 `110,576,610원` 즉시 반영 및 기본 복원(`96,804,176원`) 확인
  - 음수 `workDays=-10` 입력 시 `aria-invalid="true"` 및 산출 차단 확인
  - 1쪽 PDF(`pdf1Pages: 1`) 및 긴 경고·표 사례 2쪽 PDF(`pdf2Pages: 2`, `/Count 2>>`) 생성 확인
