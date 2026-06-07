import {
  dataManifestSchema,
  regionFeatureCollectionSchema,
  regionMetricsSchema,
} from '../../entities/region/schema';
import { assertRegionMetricFeatureMatch } from '../../entities/region/selectors';
import type {
  DataManifest,
  RegionFeatureCollection,
  RegionMetric,
} from '../../entities/region/types';

export type AtlasDataset = {
  featureCollection: RegionFeatureCollection;
  metrics: RegionMetric[];
  manifest: DataManifest;
};

const datasetPaths = {
  regions: '/data/sample-regions.geojson',
  metrics: '/data/sample-population-metrics.json',
  manifest: '/data/data-manifest.json',
};

const fetchJson = async (path: string) => {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }

  return response.json() as Promise<unknown>;
};

export const loadDataset = async (): Promise<AtlasDataset> => {
  const [regionsJson, metricsJson, manifestJson] = await Promise.all([
    fetchJson(datasetPaths.regions),
    fetchJson(datasetPaths.metrics),
    fetchJson(datasetPaths.manifest),
  ]);

  const featureCollection = regionFeatureCollectionSchema.parse(regionsJson);
  const metrics = regionMetricsSchema.parse(metricsJson);
  const manifest = dataManifestSchema.parse(manifestJson);

  assertRegionMetricFeatureMatch(featureCollection, metrics);

  return {
    featureCollection,
    metrics,
    manifest,
  };
};
