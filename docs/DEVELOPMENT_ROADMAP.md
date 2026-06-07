# Korea Vitality Atlas 5-Stage Development Roadmap

> **For Hermes/Codex:** 이 문서는 큰 개발 단계의 기준 문서다. Codex는 각 단계 시작 전 이 문서와 `docs/PRD.md`, `docs/TECHNICAL_DESIGN.md`, `docs/DATA_SOURCES.md`, `docs/TASKS.md`를 먼저 읽고, 단계별 목표/테스트/완료 기준을 만족해야 한다.

## Project Goal

**Korea Vitality Atlas**는 서버/DB 없이 공개 인구 데이터와 GeoJSON을 정적 파일로 사용해 대한민국 시군구 단위 인구 소멸 위험을 시각화하는 프론트엔드 포트폴리오 프로젝트다.

## Non-Negotiable Constraints

- 서버 없음, DB 없음, 로그인 없음.
- 유료 지도/API-key 의존 없음.
- 브라우저 앱은 `/public/data/*.json|geojson`만 읽는다.
- “소멸위험” 점수는 공식 지표가 아니라 프로젝트 자체 합성 지표임을 UI와 문서에 표시한다.
- 실제 전국 데이터 적용 전 행정구역 코드 매칭, 데이터 출처, 라이선스, 누락값 정책을 문서화한다.

## Global Verification Gates

각 단계가 끝날 때 가능한 범위에서 아래 명령을 통과해야 한다.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm e2e
```

초기 단계에서 아직 e2e가 없으면 `pnpm e2e`는 해당 단계의 산출물로 추가된 뒤부터 필수로 전환한다.

---

## Stage 1 — Foundation & Quality Harness

### Goal

정적 SPA 개발 기반을 만들고, 이후 기능 구현이 깨지지 않도록 lint/typecheck/unit/e2e 품질 게이트를 세운다.

### Must-Have Features

- Vite + React + TypeScript 앱 shell.
- Tailwind CSS + CSS variables 기반 스타일 토큰.
- 기본 라우트/레이아웃: 타이틀, 프로젝트 설명, 데이터 출처 placeholder.
- 테스트/빌드 스크립트.
- Playwright smoke test baseline.

### Target Tasks

1. `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` 생성.
2. `src/app/main.tsx`, `src/app/App.tsx` 생성.
3. Tailwind 설정 및 `src/app/styles.css` 또는 `src/app/globals.css` 구성.
4. ESLint/Prettier/Vitest/Playwright 설정.
5. 기본 README 실행 명령 업데이트.

### Required Tests

#### Unit

- `tests/unit/smoke.test.ts`
  - 앱 유틸 또는 placeholder 함수가 정상 import 되는지 확인.
  - 테스트 환경이 정상 작동하는지 확인.

#### E2E

- `tests/e2e/app-shell.spec.ts`
  - `/` 진입 시 `Korea Vitality Atlas` 타이틀 표시.
  - 데이터 출처 placeholder 표시.
  - 390px 모바일 viewport에서 horizontal overflow 없음.

### Completion Criteria

- `pnpm install` 완료.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` 통과.
- `pnpm e2e` 또는 app-shell smoke test 통과.
- 화면에 프로젝트 이름과 기본 설명이 보임.

### Codex Handoff Prompt

```text
Implement Stage 1 only. Read docs/DEVELOPMENT_ROADMAP.md, docs/PRD.md, docs/TECHNICAL_DESIGN.md first. Do not implement map/data features yet. Build Vite React TS shell, Tailwind, lint/typecheck/test/build/e2e baseline. Run verification and report provenance.
```

---

## Stage 2 — Data Contract, Risk Model & Static Sample Dataset

### Goal

실제 UI보다 먼저 데이터 계약을 고정한다. 소멸위험 점수 계산, 누락값 처리, 행정구역 코드 매칭 정책을 테스트로 검증한다.

### Must-Have Features

- `RegionMetric` 타입/Zod schema.
- `riskScore` 계산 함수.
- `riskLevel` mapping.
- 샘플 GeoJSON + 샘플 인구 지표 JSON.
- `data-manifest.json` 기반 출처/버전/provenance 표시 준비.
- 데이터 검증 스크립트.

### Target Tasks

1. `src/entities/region/types.ts` 작성.
2. `src/entities/region/schema.ts`에 Zod schema 작성.
3. `src/entities/region/risk.ts`에 risk score 계산 구현.
4. `src/entities/region/selectors.ts`에 지역 lookup/ranking 기본 selector 작성.
5. `public/data/sample-regions.geojson` 생성.
6. `public/data/sample-population-metrics.json` 생성.
7. `public/data/data-manifest.json` 생성.
8. `scripts/validate-data.ts` 작성.
9. `docs/DATA_SOURCES.md`에 실제 후보 출처/라이선스/행정코드 정책 보강.

### Required Tests

#### Unit

- `tests/unit/risk.test.ts`
  - riskScore가 0~100으로 clamp 되는지.
  - agingRate/populationDeclineRate/youthRate 값 변화가 점수에 반영되는지.
  - `birthRate` 누락 시 남은 가중치를 재정규화하는지.
  - riskScore → `stable|watch|risk|high|critical` mapping이 정확한지.

- `tests/unit/region-schema.test.ts`
  - 정상 샘플 metrics parse 성공.
  - 필수값 누락 시 parse 실패.
  - `regionCode`, `dataVersion`, `adminCodeVersion`, `sourceIds` 필드 검증.

- `tests/unit/selectors.test.ts`
  - regionCode로 metric 조회.
  - riskScore 기준 정렬.
  - GeoJSON feature와 metric 매칭 실패 탐지.

#### Script Test

- `pnpm validate:data`
  - 샘플 GeoJSON과 metrics의 regionCode가 1:1 매칭되는지 확인.
  - `data-manifest.json` 필수 필드 확인.

### Completion Criteria

- 샘플 데이터만으로 데이터 검증 통과.
- risk model 설명이 README 또는 상세 패널용 copy로 준비됨.
- `DATA_SOURCES.md`에 “공식 지표 아님” 문구와 누락값 처리 정책이 명시됨.

### Codex Handoff Prompt

```text
Implement Stage 2 only. Do not build the map UI yet. Create region types/schema/risk/selectors, sample static data, data manifest, and validate-data script. Write unit tests for risk calculation, schema validation, and region matching. Run lint/typecheck/test/build.
```

---

## Stage 3 — Map MVP: Choropleth, Selection & Detail Panel

### Goal

샘플 데이터를 실제 지도에 연결해 “지도 기반 인구 소멸 위험 MVP”를 완성한다.

### Must-Have Features

- Leaflet 지도 shell.
- GeoJSON choropleth layer.
- riskLevel/riskScore 기반 색상 scale.
- 지역 hover/click interaction.
- 선택 지역 상세 패널.
- 데이터 출처/provenance badge.
- 모바일 bottom sheet 상세 패널.

### Target Tasks

1. `src/features/map/KoreaMap.tsx` 생성.
2. `src/features/map/RegionLayer.tsx` 생성.
3. `src/features/map/Legend.tsx` 생성.
4. `src/shared/lib/colorScale.ts` 생성.
5. `src/shared/data/loadDataset.ts` 생성.
6. `src/store/useAtlasStore.ts` 생성.
7. `src/features/region-detail/RegionDetailPanel.tsx` 생성.
8. `src/features/region-detail/RiskScoreCard.tsx` 생성.
9. `src/features/region-detail/DataSourceBadge.tsx` 생성.
10. desktop/mobile layout 완성.

### Required Tests

#### Unit

- `tests/unit/color-scale.test.ts`
  - riskLevel별 색상 반환.
  - unknown/empty value fallback 색상 반환.

- `tests/unit/load-dataset.test.ts`
  - metrics + GeoJSON + manifest load mock 성공.
  - regionCode 매칭 실패 시 명시적 에러.

#### Component/Integration

- `tests/unit/region-detail.test.tsx`
  - 선택 지역명이 렌더링되는지.
  - riskScore/riskLevel/인구/고령화율/청년비율 표시.
  - 공식 지표 아님 disclaimer 표시.

#### E2E

- `tests/e2e/map-mvp.spec.ts`
  - `/` 진입 시 Leaflet container 표시.
  - GeoJSON region path가 렌더링됨.
  - 지역 클릭 시 상세 패널에 지역명 표시.
  - legend와 data source badge 표시.
  - 모바일 390px에서 상세 패널이 bottom sheet로 표시.

### Completion Criteria

- 샘플 지역을 클릭하면 상세 패널이 즉시 갱신됨.
- 지도 색상과 범례가 riskLevel과 일치함.
- OSM/Leaflet attribution 표시됨.
- 모바일 overflow 없음.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e` 통과.

### Codex Handoff Prompt

```text
Implement Stage 3 only. Use existing sample data and risk model. Build Leaflet map, GeoJSON choropleth, region selection, detail panel, legend, and provenance badge. Do not implement search/ranking/multi-layer/Three.js yet. Add unit and e2e tests. Run all verification gates.
```

---

## Stage 4 — Exploration UX: Layers, Search, Ranking & Comparison

### Goal

지도 MVP를 포트폴리오용 탐색 도구로 확장한다. 사용자가 위험 지역을 찾고, 지표 레이어를 전환하고, 지역을 비교할 수 있게 한다.

### Must-Have Features

- 레이어 토글: `소멸위험`, `고령화`, `청년비율`, `인구증감`.
- 지역 검색/선택.
- 상위 위험 지역 랭킹.
- 랭킹 클릭 시 지도/상세 패널 동기화.
- 선택 지역과 비교 지역 1개 비교.
- URL query 또는 hash로 선택 상태 복원: 가능하면 P1, 어렵다면 defer.

### Target Tasks

1. `src/features/filters/LayerToggle.tsx` 생성.
2. `src/features/filters/MetricLegend.tsx` 개선.
3. `src/features/search/RegionSearch.tsx` 생성.
4. `src/features/ranking/RiskRanking.tsx` 생성.
5. `src/features/compare/RegionComparePanel.tsx` 생성.
6. `src/entities/region/selectors.ts` 확장.
7. store에 `activeLayer`, `selectedRegionCode`, `compareRegionCode` 추가.
8. desktop sidebar/mobile tabs 구성.

### Required Tests

#### Unit

- `tests/unit/layer-selectors.test.ts`
  - activeLayer별 metric value 선택.
  - layer별 color domain 계산.
  - 누락값 fallback 처리.

- `tests/unit/ranking.test.ts`
  - riskScore desc 정렬.
  - 동일 점수 tie-breaker: regionName 또는 populationTotal 기준.
  - top N slicing.

- `tests/unit/search.test.ts`
  - regionName/sidoName/sigunguName 검색.
  - 초성/부분검색은 선택사항. MVP는 부분 문자열 검색으로 충분.

#### E2E

- `tests/e2e/exploration.spec.ts`
  - 레이어 토글 클릭 시 active legend label 변경.
  - 검색어 입력 후 지역 선택 시 상세 패널 갱신.
  - 랭킹 첫 항목 클릭 시 지도 선택 상태와 상세 패널 갱신.
  - 모바일에서 map/detail/ranking 탭 이동 가능.

### Completion Criteria

- 사용자가 “위험한 지역을 찾고 → 클릭하고 → 지표를 바꿔보고 → 다른 지역과 비교”할 수 있음.
- 지도/검색/랭킹/상세 패널 상태가 서로 어긋나지 않음.
- 빈 검색 결과/누락값/비교 해제 상태가 UI에서 명확히 표현됨.
- 모든 verification gate 통과.

### Codex Handoff Prompt

```text
Implement Stage 4 only. Add layer toggle, search, ranking, and basic comparison UX on top of the completed map MVP. Keep no-server/no-DB constraint. Add selector tests and Playwright exploration tests. Do not add Three.js or real nationwide data in this stage.
```

---

## Stage 5 — Portfolio Polish, Real Data Integration & Release QA

### Goal

샘플 MVP를 실제 공개 데이터 기반의 완성도 있는 포트폴리오 산출물로 만든다. 시각적 임팩트, 데이터 신뢰성, 문서화, 배포 안정성을 완성한다.

### Must-Have Features

- 실제 전국 시군구 GeoJSON 적용.
- 실제 공개 인구 데이터 전처리.
- `data-manifest.json`에 출처/다운로드일/라이선스/가공 방식 기록.
- React Three Fiber 기반 3D 지표 카드 또는 인터랙티브 데이터 카드.
- 최종 README/포트폴리오 설명/스크린샷.
- release QA: desktop/tablet/mobile.

### Target Tasks

1. 실제 GeoJSON 후보 선택 및 라이선스 확인.
2. 실제 인구 데이터 다운로드/가공.
3. `scripts/prepare-data.ts` 구현.
4. `scripts/validate-data.ts`를 실제 데이터 기준으로 강화.
5. `public/data/regions.geojson`, `population-metrics.json`, `data-manifest.json` 확정.
6. `src/features/scene3d/MetricScene.tsx` 생성.
7. `src/features/scene3d/MetricBars3D.tsx` 생성.
8. loading/empty/error state 정리.
9. 접근성 개선: keyboard focus, contrast, touch target.
10. README, screenshots, portfolio narrative 작성.
11. 배포 설정: Vercel 또는 GitHub Pages 중 선택.

### Required Tests

#### Data/Script Tests

- `pnpm validate:data`
  - 전국 GeoJSON feature 수와 metrics row 수 검증.
  - regionCode 1:1 매칭 검증.
  - 누락값/비정상값 report 생성.
  - manifest 필수 출처 필드 검증.

- `tests/unit/prepare-data.test.ts`
  - 원본 row normalize.
  - 행정구역 코드 join.
  - optional birthRate 처리.
  - output schema parse.

#### Unit/Component

- `tests/unit/metric-scene.test.tsx`
  - WebGL 미지원 환경 fallback 표시.
  - 선택 지역 변경 시 전달 props 변경.

- `tests/unit/accessibility-copy.test.ts`
  - 공식 지표 아님 disclaimer 문구 존재.
  - 데이터 출처 label 존재.

#### E2E

- `tests/e2e/release.spec.ts`
  - desktop 1440px: 지도, 상세, 랭킹, 레이어 표시.
  - tablet 768px: layout collapse 정상.
  - mobile 390px: bottom sheet/tabs 정상, overflow 없음.
  - 데이터 출처 링크/문구 표시.
  - 지역 선택/검색/레이어 전환/랭킹 클릭 end-to-end 통과.

#### Optional Visual QA

- Playwright screenshot capture:
  - home desktop
  - home mobile
  - selected region state
  - ranking/search state

### Completion Criteria

- 실제 전국 데이터 기반으로 앱 작동.
- 데이터 provenance가 README와 UI에 모두 표시됨.
- WebGL/Three.js는 실패해도 앱 핵심 기능이 깨지지 않음.
- 빌드 산출물 정적 배포 가능.
- 모든 verification gate 통과.
- README에 “기술 스택, 데이터 파이프라인, 위험 점수 산식, 테스트 방법, 배포 링크” 포함.

### Codex Handoff Prompt

```text
Implement Stage 5 only after Stages 1-4 are verified. Integrate real public data, harden data validation, add portfolio polish and optional R3F metric card with fallback. Update README and run full release QA across desktop/tablet/mobile. Report exact data sources and provenance. Do not use paid/API-key services.
```

---

## Stage Dependency Map

```text
Stage 1: App + Harness
  ↓
Stage 2: Data Contract + Sample Data
  ↓
Stage 3: Map MVP
  ↓
Stage 4: Exploration UX
  ↓
Stage 5: Real Data + Polish + Release
```

## Scope Guard

### Explicitly In Scope

- Static public-data map visualization.
- 시군구 단위 인구 소멸 위험 탐색.
- 프론트엔드 포트폴리오용 데이터/지도/시각화/테스트 품질.

### Explicitly Out of Scope

- Backend API server.
- Database.
- User accounts.
- Real-time data sync.
- Paid map tiles/API keys.
- 공식 통계 지표처럼 오해될 수 있는 표현.

## Reporting Format After Each Stage

각 단계 완료 보고는 아래 형식을 사용한다.

```text
## Stage N 완료 보고

- 구현 범위:
- Codex 변경 / Hermes 직접 변경 / 기존 파일:
- 실행한 검증:
- 통과:
- 실패/미검증:
- 다음 단계 진입 가능 여부:
```
