# Korea Vitality Atlas Data Sources

> 실제 전국 데이터 구현 전, 데이터 출처·라이선스·행정구역 코드 매칭 기준을 고정하기 위한 문서.

## 1. 데이터 원칙

- 서버/API 호출 없이 정적 파일로 사용한다.
- 원본 데이터 출처, 다운로드일, 가공 방식을 명시한다.
- 유료/API-key 의존 데이터는 MVP에서 제외한다.
- “소멸위험” 점수는 공식 통계 지표가 아니라, 이 프로젝트의 설명 가능한 합성 지표로 표시한다.
- 2026-06-07 현재 번들 데이터는 전국 공식 데이터가 아니라 포트폴리오용 샘플이다.
- 안전한 무키/no-paid 전국 원천 파일과 라이선스를 확정하기 전에는 UI/README에서 sample/prototype으로 표기한다.

## 2. 우선 데이터 후보

### 2.1 행정안전부 주민등록 인구통계

용도:
- 시군구별 총인구
- 연령대별 인구
- 인구 증감률 계산
- 고령화율/청년비율 계산

검토 필요:
- CSV/XLSX 다운로드 방식
- 행정구역 코드 포함 여부
- 기준 연월
- 이용 조건

### 2.2 KOSIS / 통계청

용도:
- 합계출산율 또는 출생아 수
- 고령화 관련 보조 지표
- 장기 추세 검증

검토 필요:
- API key 없이 다운로드 가능한지
- 지역 코드 체계
- 연도 기준
- 라이선스/출처 표기 방식

### 2.3 시군구 GeoJSON

후보:
- 통계지리정보서비스 SGIS 공개 경계
- 공공데이터포털 경계 데이터
- 라이선스 명확한 GitHub 공개 GeoJSON

검토 필요:
- 행정구역 코드 필드명
- 좌표계: WGS84/EPSG:4326 여부
- 파일 크기
- 시군구 개편 반영 시점
- 상업/포트폴리오 사용 가능 여부

## 3. 행정구역 코드 매칭 기준

MVP 기준:

- 1차 키: 행정구역 코드 `regionCode`
- 2차 fallback: `sidoName + sigunguName`
- 모든 metrics row는 GeoJSON feature와 1:1 매칭되어야 한다.
- 매칭 실패 지역은 `scripts/validate-data.ts`에서 fail 처리한다.

## 4. 누락값 처리 정책

- 필수값: `populationTotal`, `populationChangeRate`, `agingRate`, `youthRate`
- 모든 `RegionMetric` row는 `sourceYear`, `adminCodeVersion`, `dataVersion`, `sourceIds` provenance 필드를 포함한다.
- 선택값: `birthRate`
- `birthRate`가 없으면 riskScore 계산에서 해당 항목을 제외하고 남은 가중치를 재정규화한다.
- 값이 0인지 누락인지 구분한다.
- `scripts/validate-data.ts`는 GeoJSON/metrics `regionCode` 1:1 매칭, 중복 코드, manifest 필수 필드, metrics와 manifest의 provenance 버전 일치를 fail-fast로 검증한다.

## 5. Risk Score 설명 정책

MVP 문구:

> 본 점수는 공개 인구 데이터를 기반으로 한 프로젝트 자체 합성 지표이며, 정부/통계기관의 공식 소멸위험 지표가 아닙니다.

## 6. 산출 정적 파일

```text
public/data/
  sample-regions.geojson
  sample-population-metrics.json
  data-manifest.json
```

`data-manifest.json` 필드:

```json
{
  "dataVersion": "2026-mvp-sample",
  "sourceYear": 2025,
  "adminCodeVersion": "TBD",
  "downloadedAt": "TBD",
  "datasetKind": "sample | official-derived",
  "coverage": "sample-regions | nationwide-sigungu",
  "generatedBy": "scripts/prepare-data.ts",
  "limitations": ["TBD"],
  "sources": [
    {
      "name": "TBD",
      "url": "TBD",
      "license": "TBD",
      "publisher": "TBD",
      "retrievedAt": "TBD",
      "accessMethod": "manual-download | static-sample | derived",
      "usedFor": ["populationTotal", "agingRate"]
    }
  ]
}
```

## 7. Stage 5 파이프라인 상태

현재 구현은 `scripts/prepare-data.ts`와 `scripts/validate-data.ts`로 정적 데이터 교체 준비를 강화한다.

- `prepare-data.ts` 입력: top-level `manifest`, `regions`, `metrics`를 가진 로컬 JSON.
- `prepare-data.ts` 출력: 브라우저가 읽는 `public/data/*.json|geojson`.
- `validate-data.ts` 검증:
  - manifest 필수 provenance 필드
  - source id 중복
  - `usedFor`가 필수 지표/지역 필드를 커버하는지
  - metrics/GeoJSON regionCode 1:1 매칭
  - metrics와 manifest의 `dataVersion`, `sourceYear`, `adminCodeVersion` 일치
  - 알 수 없는 `sourceIds`
  - 비정상 범위 값
  - 중복 regionCode

전국 데이터 적용 시 `coverage`는 `nationwide-sigungu`, `datasetKind`는 `official-derived`로 바꾸고, 모든 source URL/license/publisher/retrievedAt/accessMethod를 실제 원천 기준으로 채워야 한다.
