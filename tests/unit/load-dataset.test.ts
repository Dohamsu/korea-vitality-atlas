import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadDataset } from '../../src/shared/data/loadDataset';

const manifest = {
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
      name: 'Sample population',
      url: 'https://example.invalid/population',
      license: 'Sample',
      publisher: 'Test',
      retrievedAt: '2026-06-07T00:00:00+09:00',
      accessMethod: 'static-sample',
      usedFor: ['populationTotal'],
    },
  ],
};

const createMetrics = (regionCode = '11110') => [
  {
    regionCode,
    regionName: '서울특별시 종로구',
    sidoName: '서울특별시',
    sigunguName: '종로구',
    sourceYear: 2025,
    adminCodeVersion: 'sample-2025-sigungu',
    dataVersion: '2026-stage2-sample',
    sourceIds: ['sample-population'],
    populationTotal: 139417,
    populationChangeRate: -1.2,
    agingRate: 21.7,
    youthRate: 17.9,
  },
];

const createFeatureCollection = (regionCode = '11110') => ({
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        regionCode,
        regionName: '서울특별시 종로구',
        sidoName: '서울특별시',
        sigunguName: '종로구',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [126.965, 37.565],
            [127.03, 37.565],
            [127.03, 37.61],
            [126.965, 37.61],
            [126.965, 37.565],
          ],
        ],
      },
    },
  ],
});

const mockFetchJson = (payloads: unknown[]) => {
  const responses = payloads.map(
    (payload) =>
      ({
        ok: true,
        json: async () => payload,
      }) as Response,
  );
  const fetchMock = vi.fn(async () => {
    const response = responses.shift();
    if (!response) throw new Error('Unexpected fetch call.');
    return response;
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('loadDataset', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads and validates GeoJSON, metrics, and manifest', async () => {
    const fetchMock = mockFetchJson([
      createFeatureCollection(),
      createMetrics(),
      manifest,
    ]);

    const dataset = await loadDataset();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(dataset.featureCollection.features).toHaveLength(1);
    expect(dataset.metrics[0]).toMatchObject({
      regionCode: '11110',
      riskLevel: expect.any(String),
    });
    expect(dataset.manifest.dataVersion).toBe('2026-stage2-sample');
  });

  it('throws an explicit error when regionCode matching fails', async () => {
    mockFetchJson([createFeatureCollection('11110'), createMetrics('44760'), manifest]);

    await expect(loadDataset()).rejects.toThrow(
      /Missing metrics for GeoJSON regionCodes: 11110/,
    );
  });
});
