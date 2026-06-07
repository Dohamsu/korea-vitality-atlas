import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { applyRiskModel } from '../../src/entities/region/risk';
import type { DataManifest, RegionMetricInput } from '../../src/entities/region/types';
import { RegionDetailPanel } from '../../src/features/region-detail/RegionDetailPanel';
import { useAtlasStore } from '../../src/store/useAtlasStore';

const metricInput: RegionMetricInput = {
  regionCode: '44760',
  regionName: '충청남도 부여군',
  sidoName: '충청남도',
  sigunguName: '부여군',
  sourceYear: 2025,
  adminCodeVersion: 'sample-2025-sigungu',
  dataVersion: '2026-stage2-sample',
  sourceIds: ['sample-population'],
  populationTotal: 62391,
  populationChangeRate: -4.6,
  agingRate: 39.4,
  youthRate: 9.8,
  birthRate: 0.48,
};

const manifest: DataManifest = {
  dataVersion: '2026-stage2-sample',
  sourceYear: 2025,
  adminCodeVersion: 'sample-2025-sigungu',
  downloadedAt: '2026-06-07T00:00:00+09:00',
  datasetKind: 'sample',
  coverage: 'sample-regions',
  generatedBy: 'unit-test',
  limitations: ['Sample fixture only.'],
  sources: [
    {
      id: 'sample-population',
      name: 'Stage 2 hand-authored sample population metrics',
      url: 'https://example.invalid/population',
      license: 'Sample',
      publisher: 'Test',
      retrievedAt: '2026-06-07T00:00:00+09:00',
      accessMethod: 'static-sample',
      usedFor: ['populationTotal'],
    },
  ],
};

describe('RegionDetailPanel', () => {
  it('renders selected region details and official-statistic disclaimer', () => {
    const metric = applyRiskModel(metricInput);
    useAtlasStore.setState({ selectedRegionCode: '44760' });

    render(<RegionDetailPanel manifest={manifest} metrics={[metric]} />);

    expect(screen.getByRole('heading', { name: '충청남도 부여군' })).toBeTruthy();
    expect(screen.getByText('62,391명')).toBeTruthy();
    expect(screen.getByText('-4.6%')).toBeTruthy();
    expect(screen.getByText('39.4%')).toBeTruthy();
    expect(screen.getByText('9.8%')).toBeTruthy();
    expect(screen.getByText(/프로젝트 자체 합성/)).toBeTruthy();
    expect(screen.getByText(/공식 소멸위험 지표가 아닙니다/)).toBeTruthy();
    expect(screen.getByText(/Sample prototype/)).toBeTruthy();
  });
});
