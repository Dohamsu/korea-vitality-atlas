import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { regionFeatureCollectionSchema } from '../../src/entities/region/schema';
import { prepareDataset } from '../../scripts/prepare-data';
import {
  validateManifestReadiness,
  validateMetricReadiness,
} from '../../scripts/validate-data';

const readJson = (path: string) =>
  JSON.parse(readFileSync(path, 'utf8')) as unknown;

const manifest = readJson(join(process.cwd(), 'public/data/data-manifest.json'));
const metrics = readJson(
  join(process.cwd(), 'public/data/sample-population-metrics.json'),
);
const regions = readJson(join(process.cwd(), 'public/data/sample-regions.geojson'));

describe('data pipeline readiness', () => {
  it('accepts the current static sample contract', () => {
    const prepared = prepareDataset({ manifest, metrics, regions });

    expect(prepared.metrics).toHaveLength(8);
    expect(prepared.manifest.coverage).toBe('sample-regions');
    expect(regionFeatureCollectionSchema.parse(regions).features).toHaveLength(8);
  });

  it('fails when manifest source coverage is incomplete', () => {
    const failures = validateManifestReadiness({
      ...(manifest as Record<string, unknown>),
      sources: [],
    } as never);

    expect(failures.join('\n')).toMatch(/usedFor coverage/);
  });

  it('flags abnormal metric values before release', () => {
    const failures = validateMetricReadiness([
      {
        ...prepareDataset({ manifest, metrics, regions }).metrics[0],
        populationChangeRate: -99,
        agingRate: 80,
      },
    ]);

    expect(failures.join('\n')).toMatch(/populationChangeRate/);
    expect(failures.join('\n')).toMatch(/agingRate/);
  });

  it('fails prepare-data input when required top-level fields are missing', () => {
    expect(() => prepareDataset({ manifest, metrics })).toThrow(/top-level/);
  });
});
