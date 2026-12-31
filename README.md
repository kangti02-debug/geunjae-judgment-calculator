# 근재보험 예판금 산출 (보완판)

근로자재해보장책임보험(근재보험) 사용자배상책임의 **예상판결금(예판금)과 지급보험금**을 산출하는 **망분리(오프라인) 대응 웹 대시보드**입니다.

> **다른 PC / 새 세션에서 이어서 작업할 때는 먼저 [HANDOFF.md](./HANDOFF.md)와 [CHANGELOG.md](./CHANGELOG.md)를 확인하십시오.**  
> AI 에이전트(Claude·Codex·Antigravity 등)는 [AGENTS.md](./AGENTS.md) 및 [CLAUDE.md](./CLAUDE.md)의 규칙을 따릅니다.

---

## 1. 바로 사용하기 (망분리·업무 PC)

- 별도 설치나 인터넷 연결 없이 루트의 **`근재_예판금_산출_보완판_망분리용.html`** 파일을 크롬(Chrome) 또는 엣지(Edge) 일반 모드로 열면 바로 사용할 수 있습니다.
- 외부 네트워크 요청(`http://`, `https://`)은 **0건**이며, 입력 데이터는 기본적으로 `sessionStorage`에 보관되어 **브라우저 창/탭을 닫으면 자동 삭제**됩니다.

---

## 2. 개발·빌드·검증 방법 (개발 PC)

- 필수 환경: **Node.js** (권장 v20 이상)
- Windows PowerShell에서는 실행 정책 회피를 위해 `npm` 대신 `npm.cmd`를 사용합니다.

```powershell
# 1) 최초 1회 개발 의존성 설치 (esbuild, lightningcss)
npm.cmd install

# 2) 단위·회귀 테스트 실행 (node:test, 외부 테스트 라이브러리 없음)
npm.cmd test

# 3) 소스 -> 망분리 단일 HTML 재빌드
npm.cmd run build:offline

# 4) 망분리 HTML 무결성·바이트 일치 검증
npm.cmd run check:offline

# 5) 전체 일괄 검증 (테스트 + 빌드 + 오프라인 일치 검사)
npm.cmd run verify
```

> **주의**: `근재_예판금_산출_보완판_망분리용.html`은 자동 생성 산출물입니다. 직접 수정하지 말고 반드시 `소스/`를 수정한 뒤 `npm.cmd run build:offline`으로 재생성하십시오.

---

## 3. 폴더 구조

```text
.
├── 근재_예판금_산출_보완판_망분리용.html   # 배포용 단일 오프라인 HTML (자동 생성)
├── 근재_예판금_산출_사용설명서_4분.mp4     # 4분 18초 Full HD 한국어 사용 설명 동영상
├── sanjae_mcbride_ref.html               # 산재–맥브라이드 42건 연계 참고표 원본 모듈
├── 소스/
│   ├── index.html                        # 화면 마크업·스타일
│   ├── app.js                            # UI 상태, 검증, sessionStorage, 노임 업로드, 참고표 연동
│   ├── engine.js                         # 순수 계산 엔진 (GJ)
│   ├── data.js                           # 노임단가(16직종)·판례(88건)·법리(8건)·노임 업로드 파서
│   ├── mcb.js                            # 맥브라이드 직업계수표 + 산재–맥브라이드 연계 참고표(42건)
│   ├── report.js                         # 다중 페이지 A4 PDF 1.4 생성기 (GJPDF, 경고 무생략)
│   └── build-offline.js                  # esbuild + lightningcss 오프라인 번들러
├── tests/
│   ├── engine.test.js                    # 단위·회귀 테스트 (14건)
│   └── check-offline.js                  # 외부 URL 0건·바이트 일치·예시 계산 검증
├── docs/handoff/                         # 오케스트레이션 설계·리뷰 상세 기록
│   ├── 01-context.md                     # 초기 구조 분석 및 계산 근거 접기 반영
│   ├── 02-claude-plan.md                 # Claude UX·기획·P0/P1/P2 로드맵 설계안
│   ├── 02-codex-review.md                # Codex 독립 코드 감사(F1~F7) 및 테스트 전략
│   ├── 03-impl.md                        # 1단계(P0) 구현·Edge 검증·리뷰 수정 기록
│   └── 04-review.md                      # Codex P0 독립 리뷰(H1~H5, M1~M5)
├── HANDOFF.md                            # 최신 인수인계 마스터 문서 (필독)
├── CHANGELOG.md                          # 전체 작업·커밋 이력 (.git 없는 백업용)
├── AGENTS.md / CLAUDE.md                 # AI 에이전트 자동 로드 지침
├── 예판금_산출보고서_예시.pdf              # 가상 예시 출력 샘플
└── 산업재해 근로자 과실율 판례 정리 (수정본).docx / .pdf
```

---

## 4. 저장소 및 백업 위치

- **GitHub 저장소**: `https://github.com/kangti02-debug/geunjae-judgment-calculator` (Public)
- **작업 브랜치**: `chore-push-file-to` *(사용자 승인 전 `main` 병합 금지)*
- **로컬 백업**: `C:\Users\kangt\OneDrive\Desktop\AI놀이터\예판금_산출 프로젝트_백업_20261231`
- **구글 드라이브 백업**: `G:\내 드라이브\예판금_산출 프로젝트_백업_20261231`
