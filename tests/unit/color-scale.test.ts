import { describe, expect, it } from 'vitest';

import {
  getLayerColor,
  getLayerLegendItems,
  getLayerMetricValue,
  getRiskColor,
  getRiskLegendItems,
  UNKNOWN_LAYER_COLOR,
  UNKNOWN_RISK_COLOR,
} from '../../src/shared/lib/colorScale';
import { applyRiskModel } from '../../src/entities/region/risk';
import type { RegionMetricInput } from '../../src/entities/region/types';

const createMetric = (
  overrides: Partial<RegionMetricInput> = {},
) =>
  applyRiskModel({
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
    ...overrides,
  });

describe('color scale', () => {
  it('returns stable colors for every risk level', () => {
    expect(getRiskColor('stable')).toBe('#2f9e73');
    expect(getRiskColor('watch')).toBe('#b7a23a');
    expect(getRiskColor('risk')).toBe('#d47a2a');
    expect(getRiskColor('high')).toBe('#c94a36');
    expect(getRiskColor('critical')).toBe('#8f2536');
  });

  it('returns fallback color for empty or unknown values', () => {
    expect(getRiskColor()).toBe(UNKNOWN_RISK_COLOR);
    expect(getRiskColor(null)).toBe(UNKNOWN_RISK_COLOR);
  });

  it('provides legend items in risk order', () => {
    expect(getRiskLegendItems().map((item) => item.riskLevel)).toEqual([
      'stable',
      'watch',
      'risk',
      'high',
      'critical',
    ]);
  });

  it('selects the requested layer metric value', () => {
    const metric = createMetric({
      agingRate: 31.5,
      youthRate: 12.5,
      populationChangeRate: -4.2,
    });

    expect(getLayerMetricValue(metric, 'risk')).toBe(metric.riskScore);
    expect(getLayerMetricValue(metric, 'aging')).toBe(31.5);
    expect(getLayerMetricValue(metric, 'youth')).toBe(12.5);
    expect(getLayerMetricValue(metric, 'population-change')).toBe(-4.2);
  });

  it('maps numeric layer domains to stable colors', () => {
    expect(getLayerColor(createMetric({ agingRate: 42 }), 'aging')).toBe(
      '#8f2536',
    );
    expect(getLayerColor(createMetric({ youthRate: 8 }), 'youth')).toBe(
      '#8f2536',
    );
    expect(
      getLayerColor(createMetric({ populationChangeRate: 1.5 }), 'population-change'),
    ).toBe('#2f9e73');
  });

  it('returns layer fallback for missing metrics', () => {
    expect(getLayerMetricValue(undefined, 'aging')).toBeUndefined();
    expect(getLayerColor(undefined, 'aging')).toBe(UNKNOWN_LAYER_COLOR);
  });

  it('provides layer legend items for every active layer', () => {
    expect(getLayerLegendItems('risk')).toHaveLength(5);
    expect(getLayerLegendItems('aging').map((item) => item.label)).toContain(
      '40% 이상',
    );
    expect(getLayerLegendItems('population-change').map((item) => item.label)).toContain(
      '4% 이상 감소',
    );
  });
});
