import type {
  RegionFeatureCollection,
  RegionMetric,
  RiskLevel,
} from './types';

export const getMetricByRegionCode = (
  metrics: RegionMetric[],
  regionCode: string,
) => metrics.find((metric) => metric.regionCode === regionCode);

export const createMetricLookup = (metrics: RegionMetric[]) =>
  new Map(metrics.map((metric) => [metric.regionCode, metric]));

export const rankRegionsByRisk = (
  metrics: RegionMetric[],
  direction: 'desc' | 'asc' = 'desc',
  limit?: number,
) => {
  const sortedMetrics = [...metrics].sort((first, second) => {
    const scoreDelta =
      direction === 'desc'
        ? second.riskScore - first.riskScore
        : first.riskScore - second.riskScore;

    if (scoreDelta !== 0) return scoreDelta;

    const populationDelta =
      direction === 'desc'
        ? second.populationTotal - first.populationTotal
        : first.populationTotal - second.populationTotal;

    if (populationDelta !== 0) return populationDelta;

    return first.regionCode.localeCompare(second.regionCode);
  });

  return limit === undefined ? sortedMetrics : sortedMetrics.slice(0, limit);
};

export const filterMetricsByRiskLevel = (
  metrics: RegionMetric[],
  riskLevel: RiskLevel,
) => metrics.filter((metric) => metric.riskLevel === riskLevel);

export const findMetricsByRegionName = (
  metrics: RegionMetric[],
  query: string,
  limit?: number,
) => {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (normalizedQuery.length === 0) return [];

  const results = metrics.filter((metric) =>
    [
      metric.regionCode,
      metric.regionName,
      metric.sidoName,
      metric.sigunguName,
    ].some((value) => value.toLocaleLowerCase().includes(normalizedQuery)),
  );

  return limit === undefined ? results : results.slice(0, limit);
};

export type RegionMatchResult = {
  matchedRegionCodes: string[];
  missingMetricRegionCodes: string[];
  missingGeoJsonRegionCodes: string[];
  duplicateMetricRegionCodes: string[];
  duplicateGeoJsonRegionCodes: string[];
};

const findDuplicates = (values: string[]) => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  values.forEach((value) => {
    if (seen.has(value)) {
      duplicates.add(value);
      return;
    }

    seen.add(value);
  });

  return [...duplicates].sort();
};

export const matchRegionMetricsToFeatures = (
  featureCollection: RegionFeatureCollection,
  metrics: RegionMetric[],
): RegionMatchResult => {
  const geoJsonRegionCodes = featureCollection.features.map(
    (feature) => feature.properties.regionCode,
  );
  const metricRegionCodes = metrics.map((metric) => metric.regionCode);
  const geoJsonRegionCodeSet = new Set(geoJsonRegionCodes);
  const metricRegionCodeSet = new Set(metricRegionCodes);

  return {
    matchedRegionCodes: metricRegionCodes
      .filter((regionCode) => geoJsonRegionCodeSet.has(regionCode))
      .sort(),
    missingMetricRegionCodes: geoJsonRegionCodes
      .filter((regionCode) => !metricRegionCodeSet.has(regionCode))
      .sort(),
    missingGeoJsonRegionCodes: metricRegionCodes
      .filter((regionCode) => !geoJsonRegionCodeSet.has(regionCode))
      .sort(),
    duplicateMetricRegionCodes: findDuplicates(metricRegionCodes),
    duplicateGeoJsonRegionCodes: findDuplicates(geoJsonRegionCodes),
  };
};

export const assertRegionMetricFeatureMatch = (
  featureCollection: RegionFeatureCollection,
  metrics: RegionMetric[],
) => {
  const result = matchRegionMetricsToFeatures(featureCollection, metrics);
  const failures = [
    result.missingMetricRegionCodes.length > 0
      ? `Missing metrics for GeoJSON regionCodes: ${result.missingMetricRegionCodes.join(', ')}`
      : undefined,
    result.missingGeoJsonRegionCodes.length > 0
      ? `Missing GeoJSON features for metric regionCodes: ${result.missingGeoJsonRegionCodes.join(', ')}`
      : undefined,
    result.duplicateMetricRegionCodes.length > 0
      ? `Duplicate metric regionCodes: ${result.duplicateMetricRegionCodes.join(', ')}`
      : undefined,
    result.duplicateGeoJsonRegionCodes.length > 0
      ? `Duplicate GeoJSON regionCodes: ${result.duplicateGeoJsonRegionCodes.join(', ')}`
      : undefined,
  ].filter((failure): failure is string => failure !== undefined);

  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }

  return result;
};
