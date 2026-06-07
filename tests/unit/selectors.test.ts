import { describe, expect, it } from 'vitest';

import { applyRiskModel } from '../../src/entities/region/risk';
import {
  assertRegionMetricFeatureMatch,
  findMetricsByRegionName,
  getMetricByRegionCode,
  rankRegionsByRisk,
} from '../../src/entities/region/selectors';
import type {
  RegionFeatureCollection,
  RegionMetric,
  RegionMetricInput,
} from '../../src/entities/region/types';

const createMetric = (
  overrides: Partial<RegionMetricInput> = {},
): RegionMetric => {
  const baseMetric: RegionMetricInput = {
    regionCode: '11110',
    regionName: '서울특별시 종로구',
    sidoName: '서울특별시',
    sigunguName: '종로구',
    sourceYear: 2025,
    adminCodeVersion: 'sample-2025-sigungu',
    dataVersion: '2026-stage2-sample',
    sourceIds: ['sample-population'],
    populationTotal: 100000,
    populationChangeRate: -1,
    agingRate: 20,
    youthRate: 20,
  };

  return applyRiskModel({ ...baseMetric, ...overrides });
};

const createFeatureCollection = (
  regionCodes: string[],
): RegionFeatureCollection => ({
  type: 'FeatureCollection',
  features: regionCodes.map((regionCode, index) => ({
    type: 'Feature',
    properties: {
      regionCode,
      regionName: `Sample Region ${index}`,
      sidoName: 'Sample Sido',
      sigunguName: `Sample Sigungu ${index}`,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [126 + index * 0.1, 37],
          [126.05 + index * 0.1, 37],
          [126.05 + index * 0.1, 37.05],
          [126 + index * 0.1, 37.05],
          [126 + index * 0.1, 37],
        ],
      ],
    },
  })),
});

describe('region selectors', () => {
  it('looks up a metric by regionCode', () => {
    const metrics = [
      createMetric({ regionCode: '11110' }),
      createMetric({ regionCode: '44760', regionName: '충청남도 부여군' }),
    ];

    expect(getMetricByRegionCode(metrics, '44760')?.regionName).toBe(
      '충청남도 부여군',
    );
  });

  it('sorts regions by riskScore', () => {
    const metrics = [
      createMetric({
        regionCode: 'stable',
        agingRate: 10,
        populationChangeRate: 1,
        youthRate: 35,
      }),
      createMetric({
        regionCode: 'critical',
        agingRate: 45,
        populationChangeRate: -6,
        youthRate: 8,
      }),
      createMetric({
        regionCode: 'watch',
        agingRate: 20,
        populationChangeRate: -1,
        youthRate: 25,
      }),
    ];

    expect(rankRegionsByRisk(metrics).map((metric) => metric.regionCode)).toEqual(
      ['critical', 'watch', 'stable'],
    );
  });

  it('uses population and regionCode tie-breakers when risk scores match', () => {
    const metrics = [
      createMetric({
        regionCode: '30000',
        populationTotal: 100,
        agingRate: 30,
        populationChangeRate: -3,
        youthRate: 12,
      }),
      createMetric({
        regionCode: '10000',
        populationTotal: 300,
        agingRate: 30,
        populationChangeRate: -3,
        youthRate: 12,
      }),
      createMetric({
        regionCode: '20000',
        populationTotal: 300,
        agingRate: 30,
        populationChangeRate: -3,
        youthRate: 12,
      }),
    ];

    expect(rankRegionsByRisk(metrics).map((metric) => metric.regionCode)).toEqual(
      ['10000', '20000', '30000'],
    );
  });

  it('returns the requested top-N ranked regions', () => {
    const metrics = [
      createMetric({ regionCode: 'stable', agingRate: 10, youthRate: 35 }),
      createMetric({ regionCode: 'high', agingRate: 35, youthRate: 10 }),
      createMetric({ regionCode: 'critical', agingRate: 45, youthRate: 8 }),
    ];

    expect(rankRegionsByRisk(metrics, 'desc', 2).map((metric) => metric.regionCode)).toEqual(
      ['critical', 'high'],
    );
  });

  it('matches metrics to GeoJSON features and detects missing pairs', () => {
    const metrics = [
      createMetric({ regionCode: '11110' }),
      createMetric({ regionCode: '44760' }),
    ];
    const matchingGeoJson = createFeatureCollection(['11110', '44760']);

    expect(() =>
      assertRegionMetricFeatureMatch(matchingGeoJson, metrics),
    ).not.toThrow();

    expect(() =>
      assertRegionMetricFeatureMatch(
        createFeatureCollection(['11110', '47920']),
        metrics,
      ),
    ).toThrow(/Missing metrics.*47920/);
  });

  it('matches by Korean region name fragments', () => {
    const metrics = [
      createMetric({ regionCode: '11110', regionName: '서울특별시 종로구' }),
      createMetric({ regionCode: '44760', regionName: '충청남도 부여군' }),
    ];

    expect(findMetricsByRegionName(metrics, '부여')).toHaveLength(1);
  });

  it('matches partial sido, sigungu, and code queries with an optional limit', () => {
    const metrics = [
      createMetric({ regionCode: '11110', regionName: '서울특별시 종로구' }),
      createMetric({ regionCode: '11200', regionName: '서울특별시 성동구' }),
      createMetric({ regionCode: '44760', regionName: '충청남도 부여군' }),
    ];

    expect(
      findMetricsByRegionName(metrics, '서울', 1).map((metric) => metric.regionCode),
    ).toEqual(['11110']);
    expect(findMetricsByRegionName(metrics, '760')[0]?.regionName).toBe(
      '충청남도 부여군',
    );
  });
});
