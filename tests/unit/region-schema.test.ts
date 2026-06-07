import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  dataManifestSchema,
  regionMetricsSchema,
  regionMetricSchema,
} from '../../src/entities/region/schema';

const sampleMetricsPath = join(
  process.cwd(),
  'public',
  'data',
  'sample-population-metrics.json',
);
const manifestPath = join(process.cwd(), 'public', 'data', 'data-manifest.json');

const readJson = (path: string) =>
  JSON.parse(readFileSync(path, 'utf8')) as unknown;

const validMetric = {
  regionCode: '11110',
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
  birthRate: 0.62,
};

describe('region metric schema', () => {
  it('parses the normal sample metrics file', () => {
    const result = regionMetricsSchema.safeParse(readJson(sampleMetricsPath));

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toHaveLength(8);
      expect(result.data[0]).toMatchObject({
        regionCode: '11110',
        dataVersion: '2026-stage2-sample',
        adminCodeVersion: 'sample-2025-sigungu',
      });
      expect(result.data[0]?.riskScore).toEqual(expect.any(Number));
      expect(result.data[0]?.riskLevel).toEqual(expect.any(String));
    }
  });

  it('fails when a required metric field is missing', () => {
    const missingPopulationTotal: Partial<typeof validMetric> = {
      ...validMetric,
    };
    delete missingPopulationTotal.populationTotal;

    const result = regionMetricSchema.safeParse(missingPopulationTotal);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path)).toContain(
        'populationTotal',
      );
    }
  });

  it('validates regionCode, dataVersion, adminCodeVersion, and sourceIds', () => {
    const result = regionMetricSchema.safeParse({
      ...validMetric,
      regionCode: '',
      dataVersion: '',
      adminCodeVersion: '',
      sourceIds: [],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issuePaths = result.error.issues.map((issue) => issue.path);
      expect(issuePaths).toContain('regionCode');
      expect(issuePaths).toContain('dataVersion');
      expect(issuePaths).toContain('adminCodeVersion');
      expect(issuePaths).toContain('sourceIds');
    }
  });
});

describe('data manifest schema', () => {
  it('parses required manifest provenance fields', () => {
    const result = dataManifestSchema.safeParse(readJson(manifestPath));

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        dataVersion: '2026-stage2-sample',
        sourceYear: 2025,
        adminCodeVersion: 'sample-2025-sigungu',
        datasetKind: 'sample',
        coverage: 'sample-regions',
      });
      expect(result.data.sources.length).toBeGreaterThan(0);
      expect(result.data.sources[0]).toMatchObject({
        publisher: expect.any(String),
        accessMethod: 'static-sample',
      });
    }
  });
});
