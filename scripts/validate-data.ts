import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  dataManifestSchema,
  formatSchemaIssues,
  regionFeatureCollectionSchema,
  regionMetricsSchema,
  type ParseResult,
} from '../src/entities/region/schema';
import {
  assertRegionMetricFeatureMatch,
  matchRegionMetricsToFeatures,
} from '../src/entities/region/selectors';
import type { DataManifest, RegionMetric } from '../src/entities/region/types';

const projectRoot = process.cwd();
const dataDir = join(projectRoot, 'public', 'data');

const readJson = async (fileName: string) => {
  const raw = await readFile(join(dataDir, fileName), 'utf8');
  return JSON.parse(raw) as unknown;
};

const failWithIssues = (
  label: string,
  issues: { path: string; message: string }[],
): never => {
  throw new Error(`${label} failed validation:\n${formatSchemaIssues(issues)}`);
};

const unwrapParseResult = <T>(label: string, result: ParseResult<T>): T => {
  if (result.success === true) return result.data;

  return failWithIssues(label, result.error.issues);
};

const requiredSourceFields = [
  'regionCode',
  'regionName',
  'sidoName',
  'sigunguName',
  'populationTotal',
  'populationChangeRate',
  'agingRate',
  'youthRate',
] as const;

const findDuplicates = (values: string[]) => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  values.forEach((value) => {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  });

  return [...duplicates].sort();
};

export const validateManifestReadiness = (manifest: DataManifest) => {
  const failures: string[] = [];
  const duplicateSourceIds = findDuplicates(
    manifest.sources.map((source) => source.id),
  );

  if (duplicateSourceIds.length > 0) {
    failures.push(`Duplicate manifest source ids: ${duplicateSourceIds.join(', ')}`);
  }

  const coveredFields = new Set(
    manifest.sources.flatMap((source) => source.usedFor),
  );
  const missingCoverage = requiredSourceFields.filter(
    (field) => !coveredFields.has(field),
  );

  if (missingCoverage.length > 0) {
    failures.push(
      `Manifest sources are missing usedFor coverage for: ${missingCoverage.join(', ')}`,
    );
  }

  if (
    manifest.datasetKind === 'official-derived' &&
    manifest.coverage !== 'nationwide-sigungu'
  ) {
    failures.push('Official-derived manifests must use nationwide-sigungu coverage.');
  }

  if (
    manifest.coverage === 'nationwide-sigungu' &&
    manifest.datasetKind !== 'official-derived'
  ) {
    failures.push('Nationwide-sigungu coverage must be marked official-derived.');
  }

  return failures;
};

export const validateMetricReadiness = (metrics: RegionMetric[]) => {
  const failures: string[] = [];

  metrics.forEach((metric) => {
    const prefix = `${metric.regionCode} ${metric.regionName}`;

    if (metric.populationTotal <= 0) {
      failures.push(`${prefix}: populationTotal must be greater than 0.`);
    }

    if (metric.populationChangeRate < -30 || metric.populationChangeRate > 30) {
      failures.push(
        `${prefix}: populationChangeRate ${metric.populationChangeRate} is outside the expected -30..30 annual percentage range.`,
      );
    }

    if (metric.agingRate > 70) {
      failures.push(
        `${prefix}: agingRate ${metric.agingRate} is above the expected 70% readiness threshold.`,
      );
    }

    if (metric.youthRate > 60) {
      failures.push(
        `${prefix}: youthRate ${metric.youthRate} is above the expected 60% readiness threshold.`,
      );
    }

    if (metric.agingRate + metric.youthRate > 100) {
      failures.push(
        `${prefix}: agingRate + youthRate cannot exceed 100%.`,
      );
    }

    if (metric.birthRate !== undefined && metric.birthRate > 5) {
      failures.push(
        `${prefix}: birthRate ${metric.birthRate} is above the expected 5.0 readiness threshold.`,
      );
    }
  });

  return failures;
};

const validateData = async () => {
  const [geoJsonRaw, metricsRaw, manifestRaw] = await Promise.all([
    readJson('sample-regions.geojson'),
    readJson('sample-population-metrics.json'),
    readJson('data-manifest.json'),
  ]);

  const geoJson = unwrapParseResult(
    'sample-regions.geojson',
    regionFeatureCollectionSchema.safeParse(geoJsonRaw),
  );
  const metrics = unwrapParseResult(
    'sample-population-metrics.json',
    regionMetricsSchema.safeParse(metricsRaw),
  );
  const manifest = unwrapParseResult(
    'data-manifest.json',
    dataManifestSchema.safeParse(manifestRaw),
  );

  const matchResult = matchRegionMetricsToFeatures(geoJson, metrics);
  assertRegionMetricFeatureMatch(geoJson, metrics);

  const mismatchedMetrics = metrics.filter(
    (metric) =>
      metric.dataVersion !== manifest.dataVersion ||
      metric.sourceYear !== manifest.sourceYear ||
      metric.adminCodeVersion !== manifest.adminCodeVersion,
  );

  if (mismatchedMetrics.length > 0) {
    throw new Error(
      `Metrics do not match manifest provenance: ${mismatchedMetrics
        .map((metric) => metric.regionCode)
        .join(', ')}`,
    );
  }

  const manifestSourceIds = new Set(manifest.sources.map((source) => source.id));
  const unknownSourceIds = metrics.flatMap((metric) =>
    metric.sourceIds.filter((sourceId) => !manifestSourceIds.has(sourceId)),
  );

  if (unknownSourceIds.length > 0) {
    throw new Error(
      `Metrics reference sourceIds missing from manifest: ${[
        ...new Set(unknownSourceIds),
      ].join(', ')}`,
    );
  }

  const readinessFailures = [
    ...validateManifestReadiness(manifest),
    ...validateMetricReadiness(metrics),
  ];

  if (readinessFailures.length > 0) {
    throw new Error(`Data readiness validation failed:\n${readinessFailures.join('\n')}`);
  }

  console.log(
    `Validated ${metrics.length} ${manifest.coverage} regions for ${manifest.dataVersion}. Matched ${matchResult.matchedRegionCodes.length} features.`,
  );
};

if (process.argv[1]?.endsWith('validate-data.js')) {
  validateData().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
