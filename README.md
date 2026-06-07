# Korea Vitality Atlas

Static React/TypeScript portfolio demo for exploring population vitality signals across South Korean municipalities. The app runs entirely from files in `public/data` with no backend server, no database, and no paid or API-key services.

## Current Status

The product experience is implemented as a prototype: map-style choropleth, layer toggles, search, risk ranking, one-region comparison, responsive detail panel, source/disclaimer UI, and release tests.

The bundled dataset is still a limited hand-authored sample. It is not nationwide official statistics, and the risk score is a project-defined composite index.

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm validate:data
pnpm build
pnpm e2e
```

`pnpm dev` starts the local Vite server. `pnpm build` emits a static app that can be hosted by Vercel, Netlify, GitHub Pages, or any static file host.

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS and CSS variables
- SVG choropleth geometry rendered from static GeoJSON
- Lightweight local state store
- Vitest unit tests and Playwright e2e tests
- Node/TypeScript scripts for static data preparation and validation

Three.js / React Three Fiber is intentionally deferred. The detail panel uses a CSS metric-bar visualization to keep the project dependency-light and stable for a portfolio release.

## Data Pipeline

Browser runtime reads only:

```text
public/data/sample-regions.geojson
public/data/sample-population-metrics.json
public/data/data-manifest.json
```

Pipeline contract:

1. Manually download public population and boundary files with clear license/source terms.
2. Normalize them into one local JSON object with top-level `manifest`, `regions`, and `metrics`.
3. Run `scripts/prepare-data.ts` after compiling it:

```bash
pnpm prepare:data -- --input data/raw/prepared-dataset.json --out-dir public/data
```

4. Run `pnpm validate:data`.
5. Commit only static, license-compatible output files.

The current `prepare:data` script is an offline normalizer and validator. It does not fetch live data and does not require network/API keys.

## Risk Formula

The project computes:

```text
riskScore =
  agingRate * 0.35
  + population decline pressure * 0.30
  + youth scarcity proxy * 0.25
  + low birth proxy * 0.10
```

When `birthRate` is absent, the remaining weights are renormalized. Scores are clamped to 0-100 and mapped to stable, watch, risk, high, and critical levels.

This is not an official government/statistics-agency extinction-risk indicator.

## Data Provenance Status

Current sample manifest includes dataset kind, coverage, source year, admin code version, generator, limitations, source publisher, retrieval date, license text, access method, and `usedFor` field coverage.

Nationwide public data is not bundled yet. Because this run had no safe live public nationwide fetch with confirmed no-key access and license, the project preserves the sample dataset and upgrades the pipeline so official nationwide data can be plugged in later.

Candidate sources remain:

- 행정안전부 주민등록 인구통계 for population and age bands
- KOSIS/Statistics Korea for birth or fertility signals when available without key-gated runtime access
- SGIS/public boundary files or another license-clear WGS84 시군구 GeoJSON source

## Release Checklist

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm validate:data`
- `pnpm build`
- `pnpm e2e`
- UI shows sample/prototype status and official-statistics disclaimer
- README and `docs/DATA_SOURCES.md` match the bundled data status
- No backend, database, login, paid service, or API key has been introduced

## Portfolio Narrative

Korea Vitality Atlas demonstrates static-data product engineering: data contracts, provenance validation, explainable scoring, responsive data exploration, accessibility-conscious interactions, and release automation. The main limitation is data provenance, not app architecture: once license-clear nationwide inputs are normalized through the contract, the existing UI and tests can exercise the same flow at larger coverage.
