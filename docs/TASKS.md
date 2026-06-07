# Korea Vitality Atlas Implementation Tasks

> **For Hermes/Codex:** Codex는 구현 전 이 문서와 `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`를 먼저 읽는다. 작업 후에는 파일 수정 provenance와 실행한 검증 명령을 보고한다.

## Ground Truth

- Project path: `/Users/dohamsu/Workspace/korea-vitality-atlas`
- Current state: greenfield git repo, docs-first stage
- Constraints: no server, no DB, no paid/API-key map dependency

## Phase 0 — Planning & Review

### Task 0.1: Codex read-only architecture review

**Objective:** 현재 PRD/기술설계가 서버/DB 없는 지도 포트폴리오에 적합한지 Codex 의견을 받는다.

**Files:**
- Read: `docs/PRD.md`
- Read: `docs/TECHNICAL_DESIGN.md`
- Read: `docs/TASKS.md`

**Command:**

```bash
codex exec -s read-only "Do not modify files. Review the PRD/technical design/tasks for Korea Vitality Atlas. Focus on stack choice, no-server/no-DB feasibility, data risks, MVP scope, and first implementation sequence."
```

**Acceptance:**
- Codex가 BLOCKER/CONCERN/ALLOW로 피드백 제공
- 파일 수정 없음

## Phase 1 — Scaffold

### Task 1.0: Lock data source policy

**Objective:** 실제 데이터 결합 전 출처/라이선스/행정구역 코드 기준을 먼저 고정한다.

**Files:**
- Create/modify: `docs/DATA_SOURCES.md`

**Acceptance:**
- 행안부/KOSIS/GeoJSON 후보 링크와 사용 조건 정리
- 행정구역 코드 매칭 기준 명시
- 누락값 처리 정책 명시

### Task 1.1: Create Vite React TypeScript app shell

**Objective:** Vite + React + TypeScript 기반 정적 SPA를 구성한다.

**Files:**
- Create/modify: `package.json`
- Create: `index.html`
- Create: `src/app/main.tsx`
- Create: `src/app/App.tsx`
- Create: `tsconfig.json`
- Create: `vite.config.ts`

**Acceptance:**
- `pnpm install`
- `pnpm build`
- 브라우저에서 프로젝트 타이틀 표시

### Task 1.2: Add lint/typecheck/test baseline

**Objective:** 구현 전 품질 게이트를 만든다.

**Files:**
- Create: `eslint.config.js`
- Create: `prettier.config.js`
- Create: `vitest.config.ts`
- Modify: `package.json`

**Acceptance:**
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

## Phase 2 — Data Model

### Task 2.1: Define region schema and risk calculation

**Objective:** 인구 지표 모델과 risk score 계산을 먼저 테스트로 고정한다.

**Files:**
- Create: `src/entities/region/types.ts`
- Create: `src/entities/region/schema.ts`
- Create: `src/entities/region/risk.ts`
- Create: `tests/unit/risk.test.ts`

**Acceptance:**
- riskScore 0~100 clamp
- riskLevel mapping 테스트 통과

### Task 2.2: Add sample static dataset

**Objective:** 실제 데이터 수집 전 UI 개발 가능한 최소 샘플 데이터를 둔다.

**Files:**
- Create: `public/data/sample-regions.geojson`
- Create: `public/data/sample-population-metrics.json`
- Create: `public/data/data-manifest.json`

**Acceptance:**
- Zod validation 통과
- 앱에서 fetch 가능

## Phase 3 — Map MVP

### Task 3.1: Add Leaflet map shell

**Objective:** 전국 지도 컨테이너와 기본 tile layer를 렌더링한다.

**Files:**
- Create: `src/features/map/KoreaMap.tsx`
- Modify: `src/app/App.tsx`

**Acceptance:**
- 지도 표시
- attribution 표시
- build 통과

### Task 3.2: Render GeoJSON choropleth layer

**Objective:** 지역별 riskScore 색상을 지도에 입힌다.

**Files:**
- Create: `src/features/map/RegionLayer.tsx`
- Create: `src/shared/lib/colorScale.ts`

**Acceptance:**
- riskLevel별 색상 반영
- hover style 변경

### Task 3.3: Region selection and detail panel

**Objective:** 지역 클릭 시 상세 패널을 갱신한다.

**Files:**
- Create: `src/features/region-detail/RegionDetailPanel.tsx`
- Create: `src/store/useAtlasStore.ts`

**Acceptance:**
- 클릭한 지역명 표시
- 주요 지표 표시

## Phase 4 — Portfolio Impact

### Task 4.1: Add layer toggle and legend

**Objective:** 소멸위험/고령화/청년비율/인구증감 레이어 전환을 구현한다.

**Files:**
- Create: `src/features/filters/LayerToggle.tsx`
- Create: `src/features/map/Legend.tsx`

**Acceptance:**
- 레이어 전환 시 범례/색상 기준 변경

### Task 4.2: Add risk ranking

**Objective:** 상위 위험 지역 리스트를 제공한다.

**Files:**
- Create: `src/features/ranking/RiskRanking.tsx`
- Create: `src/entities/region/selectors.ts`

**Acceptance:**
- riskScore 기준 정렬
- 리스트 클릭 시 지역 선택

### Task 4.3: Add 3D metric card

**Objective:** React Three Fiber로 선택 지역 주요 지표를 3D 바 형태로 표현한다.

**Files:**
- Create: `src/features/scene3d/MetricScene.tsx`
- Create: `src/features/scene3d/MetricBars3D.tsx`

**Acceptance:**
- 선택 지역 변경 시 3D 지표 갱신
- 성능 저하 없이 fallback 제공

## Phase 5 — QA & Release

### Task 5.1: Playwright smoke tests

**Objective:** 핵심 UX가 깨지지 않는지 브라우저 테스트한다.

**Files:**
- Create: `tests/e2e/app.spec.ts`
- Create: `playwright.config.ts`

**Acceptance:**
- 지도 표시
- 레이어 토글
- 지역 선택
- 모바일 bottom sheet

### Task 5.2: README and portfolio narrative

**Objective:** 프로젝트 설명/실행법/기술적 의사결정/스크린샷 섹션을 작성한다.

**Files:**
- Create: `README.md`

**Acceptance:**
- 설치/실행/빌드 명령 명확
- 데이터 출처 명시
- 면접 설명용 bullet 포함

## Required Verification Before Completion

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm e2e
```
