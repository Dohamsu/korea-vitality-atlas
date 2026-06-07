# Korea Vitality Atlas Technical Design

## 1. 기본 기술 스택

### App

- **Vite + React + TypeScript**
  - 이유: 서버/DB 없는 정적 SPA에 적합, 빌드 빠름, GitHub Pages/Vercel 배포 단순.
  - Next.js보다 서버 개념이 적어 이번 제약에 더 잘 맞음.

### Styling/UI

- **Tailwind CSS**
- **CSS variables** for data color tokens
- **Radix UI 또는 shadcn/ui는 선택적**
  - MVP에서는 직접 구현 우선. 의존성 과다 방지.

### Map / Visualization

- **Leaflet + React Leaflet**
  - 2D choropleth 지도 핵심.
  - OSM tile 사용 가능.
- **D3-scale / d3-array**
  - 색상 scale, quantile, extent, ranking 계산.
- **Three.js + React Three Fiber**
  - 선택 지역의 3D 지표 카드/미니 바 차트.
  - 지도의 핵심 렌더링은 Leaflet, 포트폴리오 임팩트 요소만 3D로 제한.
- **Recharts 또는 Visx**
  - 상세 패널의 line/bar chart.
  - MVP는 Recharts가 빠름.

### State / Data

- **Zustand**
  - selectedRegion, activeLayer, year, compareRegions 상태 관리.
- **Zod**
  - 정적 JSON 데이터 런타임 검증.
- **PapaParse 또는 d3-dsv**
  - CSV 전처리 스크립트에서 사용 가능.

### Quality

- **Vitest**
  - 위험 점수 계산, 데이터 normalizer 단위 테스트.
- **Playwright**
  - 지도 렌더링, 지역 선택, 레이어 전환, 모바일 overflow smoke.
- **ESLint + Prettier**

## 2. 폴더 구조 제안

```text
korea-vitality-atlas/
  docs/
    PRD.md
    TECHNICAL_DESIGN.md
    TASKS.md
    DATA_SOURCES.md
  public/
    data/
      regions.geojson
      population-metrics.json
      data-manifest.json
  scripts/
    prepare-data.ts
    validate-data.ts
  src/
    app/
      App.tsx
      main.tsx
      routes.ts
    features/
      map/
        KoreaMap.tsx
        RegionLayer.tsx
        useMapInteractions.ts
      filters/
        LayerToggle.tsx
        YearSlider.tsx
      region-detail/
        RegionDetailPanel.tsx
        RiskScoreCard.tsx
        RegionMetricChart.tsx
      ranking/
        RiskRanking.tsx
      scene3d/
        MetricScene.tsx
        MetricBars3D.tsx
    entities/
      region/
        schema.ts
        types.ts
        risk.ts
        selectors.ts
    shared/
      data/
        loadDataset.ts
      ui/
      lib/
        colorScale.ts
        format.ts
  tests/
    unit/
    e2e/
```

## 3. 데이터 파이프라인

### 원칙

브라우저 앱은 `/public/data/*.json`만 읽는다. 원본 CSV/XLSX는 git에 넣을지 여부를 라이선스/용량 기준으로 결정한다.

### 단계

1. 원본 CSV/GeoJSON 다운로드
2. `scripts/prepare-data.ts` 실행
3. 지역 코드 표준화
4. 지표 계산
5. `public/data/population-metrics.json` 생성
6. `scripts/validate-data.ts`로 Zod schema 검증
7. 앱에서 정적 fetch로 로드

## 4. 데이터 모델 초안

```ts
export type RiskLevel = 'stable' | 'watch' | 'risk' | 'high' | 'critical';

export type RegionMetric = {
  regionCode: string;
  regionName: string;
  sidoName: string;
  sigunguName: string;
  year: number;
  sourceYear: number;
  adminCodeVersion: string;
  dataVersion: string;
  sourceIds: string[];
  populationTotal: number;
  populationChangeRate: number;
  agingRate: number;
  youthRate: number;
  birthRate?: number;
  riskScore: number;
  riskLevel: RiskLevel;
};
```

## 5. 화면 설계

### Desktop

- 좌측/전체: 지도
- 우측: 상세 패널
- 상단: 타이틀, 데이터 출처, layer toggle
- 하단 또는 우측: ranking list
- 3D 카드: 선택 지역 상세 패널 내 임팩트 요소

### Mobile

- 지도 우선
- 하단 bottom sheet로 상세 패널
- 필터는 sticky segmented control
- 랭킹은 별도 탭

## 6. 주요 컴포넌트

- `KoreaMap`: Leaflet map shell
- `RegionLayer`: GeoJSON + choropleth style
- `RegionDetailPanel`: 선택 지역 정보
- `LayerToggle`: risk/aging/youth/change layer 전환
- `RiskRanking`: 상위 위험 지역 랭킹
- `MetricScene`: Three.js 기반 3D metric visualization
- `DataSourceBadge`: 데이터 출처/다운로드일 표시

## 7. 검증 기준

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm e2e`

E2E 최소 시나리오:
- 홈 진입 시 지도 표시
- 레이어 토글 변경 시 지도 색상 클래스/범례 변경
- 지역 클릭 시 상세 패널에 지역명 표시
- 모바일 viewport에서 bottom sheet 표시
- 데이터 출처 링크 표시

## 8. 기술적 판단

- **Leaflet을 기본 지도 엔진으로 선택**: 빠르게 완성 가능하고 학습/설명 비용이 낮음.
- **Three.js는 보조 시각화로 제한**: 지도 자체를 3D로 만들면 일정 리스크가 커짐.
- **Cesium은 P2 실험**: 포트폴리오 임팩트는 높지만 인구소멸 MVP에는 과함.
- **서버/DB 제외**: 정적 JSON + 브라우저 계산으로 충분.
