import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import {
  dataManifestSchema,
  formatSchemaIssues,
  regionFeatureCollectionSchema,
  regionMetricsSchema,
  type ParseResult,
} from '../src/entities/region/schema';
import { assertRegionMetricFeatureMatch } from '../src/entities/region/selectors';
import type {
  DataManifest,
  RegionFeatureCollection,
  RegionMetric,
} from '../src/entities/region/types';
import {
  validateManifestReadiness,
  validateMetricReadiness,
} from './validate-data';

type PreparedDatasetInput = {
  manifest: unknown;
  regions: unknown;
  metrics: unknown;
};

export type PreparedDataset = {
  manifest: DataManifest;
  regions: RegionFeatureCollection;
  metrics: RegionMetric[];
};

const unwrapParseResult = <T>(label: string, result: ParseResult<T>): T => {
  if (result.success === true) return result.data;

  throw new Error(`${label} failed validation:\n${formatSchemaIssues(result.error.issues)}`);
};

const isPreparedDatasetInput = (
  value: unknown,
): value is PreparedDatasetInput =>
  typeof value === 'object' &&
  value !== null &&
  'manifest' in value &&
  'regions' in value &&
  'metrics' in value;

export const prepareDataset = (input: unknown): PreparedDataset => {
  if (!isPreparedDatasetInput(input)) {
    throw new Error(
      'Expected input JSON with top-level manifest, regions, and metrics fields.',
    );
  }

  const manifest = unwrapParseResult(
    'manifest',
    dataManifestSchema.safeParse(input.manifest),
  );
  const regions = unwrapParseResult(
    'regions',
    regionFeatureCollectionSchema.safeParse(input.regions),
  );
  const metrics = unwrapParseResult(
    'metrics',
    regionMetricsSchema.safeParse(input.metrics),
  );

  assertRegionMetricFeatureMatch(regions, metrics);

  const readinessFailures = [
    ...validateManifestReadiness(manifest),
    ...validateMetricReadiness(metrics),
  ];

  if (readinessFailures.length > 0) {
    throw new Error(`Prepared dataset failed readiness checks:\n${readinessFailures.join('\n')}`);
  }

  return { manifest, regions, metrics };
};

const readInput = async (inputPath: string) => {
  const raw = await readFile(inputPath, 'utf8');
  return JSON.parse(raw) as unknown;
};

const writeJson = async (path: string, value: unknown) => {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};

export const writePreparedDataset = async (
  dataset: PreparedDataset,
  outDir: string,
) => {
  await mkdir(outDir, { recursive: true });
  await Promise.all([
    writeJson(join(outDir, 'data-manifest.json'), dataset.manifest),
    writeJson(join(outDir, 'sample-regions.geojson'), dataset.regions),
    writeJson(join(outDir, 'sample-population-metrics.json'), dataset.metrics),
  ]);
};

const readCliArg = (flag: string) => {
  const index = process.argv.indexOf(flag);
  return index === -1 ? undefined : process.argv[index + 1];
};

const runCli = async () => {
  const inputPath = readCliArg('--input');
  const outDir = readCliArg('--out-dir') ?? join(process.cwd(), 'public', 'data');

  if (!inputPath) {
    throw new Error(
      'Usage: node scripts/prepare-data.js --input data/raw/prepared-dataset.json [--out-dir public/data]',
    );
  }

  const dataset = prepareDataset(await readInput(inputPath));
  await writePreparedDataset(dataset, outDir);

  console.log(
    `Prepared ${dataset.metrics.length} ${dataset.manifest.coverage} regions into ${outDir}.`,
  );
};

if (process.argv[1]?.endsWith('prepare-data.js')) {
  runCli().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
