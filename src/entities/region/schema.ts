import { applyRiskModel } from './risk';
import type {
  DataManifest,
  RegionFeature,
  RegionFeatureCollection,
  RegionGeometry,
  RegionMetric,
  RegionMetricInput,
} from './types';

export type SchemaIssue = {
  path: string;
  message: string;
};

export type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: { issues: SchemaIssue[] } };

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const addIssue = (issues: SchemaIssue[], path: string, message: string) => {
  issues.push({ path, message });
};

const readRequiredString = (
  value: UnknownRecord,
  key: string,
  issues: SchemaIssue[],
  issuePath = key,
) => {
  const candidate = value[key];

  if (!isNonEmptyString(candidate)) {
    addIssue(issues, issuePath, 'Expected a non-empty string.');
    return undefined;
  }

  return candidate;
};

const readRequiredNumber = (
  value: UnknownRecord,
  key: string,
  issues: SchemaIssue[],
  issuePath = key,
) => {
  const candidate = value[key];

  if (!isFiniteNumber(candidate)) {
    addIssue(issues, issuePath, 'Expected a finite number.');
    return undefined;
  }

  return candidate;
};

const readSourceIds = (value: UnknownRecord, issues: SchemaIssue[]) => {
  const candidate = value.sourceIds;

  if (
    !Array.isArray(candidate) ||
    candidate.length === 0 ||
    !candidate.every(isNonEmptyString)
  ) {
    addIssue(issues, 'sourceIds', 'Expected one or more source ids.');
    return undefined;
  }

  return candidate;
};

const validatePercentage = (
  value: number | undefined,
  key: string,
  issues: SchemaIssue[],
) => {
  if (value === undefined) return;

  if (value < 0 || value > 100) {
    addIssue(issues, key, 'Expected a percentage between 0 and 100.');
  }
};

const parseRegionMetricInput = (value: unknown): ParseResult<RegionMetric> => {
  const issues: SchemaIssue[] = [];

  if (!isRecord(value)) {
    return {
      success: false,
      error: { issues: [{ path: '', message: 'Expected an object.' }] },
    };
  }

  const regionCode = readRequiredString(value, 'regionCode', issues);
  const regionName = readRequiredString(value, 'regionName', issues);
  const sidoName = readRequiredString(value, 'sidoName', issues);
  const sigunguName = readRequiredString(value, 'sigunguName', issues);
  const sourceYear = readRequiredNumber(value, 'sourceYear', issues);
  const adminCodeVersion = readRequiredString(
    value,
    'adminCodeVersion',
    issues,
  );
  const dataVersion = readRequiredString(value, 'dataVersion', issues);
  const sourceIds = readSourceIds(value, issues);
  const populationTotal = readRequiredNumber(
    value,
    'populationTotal',
    issues,
  );
  const populationChangeRate = readRequiredNumber(
    value,
    'populationChangeRate',
    issues,
  );
  const agingRate = readRequiredNumber(value, 'agingRate', issues);
  const youthRate = readRequiredNumber(value, 'youthRate', issues);
  const birthRate =
    value.birthRate === undefined
      ? undefined
      : readRequiredNumber(value, 'birthRate', issues);

  validatePercentage(agingRate, 'agingRate', issues);
  validatePercentage(youthRate, 'youthRate', issues);

  if (sourceYear !== undefined && !Number.isInteger(sourceYear)) {
    addIssue(issues, 'sourceYear', 'Expected an integer year.');
  }

  if (populationTotal !== undefined && populationTotal < 0) {
    addIssue(issues, 'populationTotal', 'Expected a non-negative population.');
  }

  if (birthRate !== undefined && birthRate < 0) {
    addIssue(issues, 'birthRate', 'Expected a non-negative birth rate.');
  }

  if (issues.length > 0) {
    return { success: false, error: { issues } };
  }

  const parsed: RegionMetricInput = {
    regionCode: regionCode as string,
    regionName: regionName as string,
    sidoName: sidoName as string,
    sigunguName: sigunguName as string,
    sourceYear: sourceYear as number,
    adminCodeVersion: adminCodeVersion as string,
    dataVersion: dataVersion as string,
    sourceIds: sourceIds as string[],
    populationTotal: populationTotal as number,
    populationChangeRate: populationChangeRate as number,
    agingRate: agingRate as number,
    youthRate: youthRate as number,
    ...(birthRate === undefined ? {} : { birthRate }),
  };

  return { success: true, data: applyRiskModel(parsed) };
};

const parseRegionMetrics = (value: unknown): ParseResult<RegionMetric[]> => {
  if (!Array.isArray(value)) {
    return {
      success: false,
      error: { issues: [{ path: '', message: 'Expected an array.' }] },
    };
  }

  const metrics: RegionMetric[] = [];
  const issues: SchemaIssue[] = [];

  value.forEach((item, index) => {
    const result = parseRegionMetricInput(item);

    if (result.success) {
      metrics.push(result.data);
      return;
    }

    result.error.issues.forEach((issue) => {
      addIssue(issues, `[${index}].${issue.path}`, issue.message);
    });
  });

  return issues.length > 0
    ? { success: false, error: { issues } }
    : { success: true, data: metrics };
};

const isLinearRing = (value: unknown): value is number[][] =>
  Array.isArray(value) &&
  value.length >= 4 &&
  value.every(
    (point) =>
      Array.isArray(point) &&
      point.length >= 2 &&
      isFiniteNumber(point[0]) &&
      isFiniteNumber(point[1]),
  );

const parseGeometry = (
  value: unknown,
  path: string,
  issues: SchemaIssue[],
): RegionGeometry | undefined => {
  if (!isRecord(value)) {
    addIssue(issues, path, 'Expected a geometry object.');
    return undefined;
  }

  if (value.type === 'Polygon') {
    if (!Array.isArray(value.coordinates) || !value.coordinates.every(isLinearRing)) {
      addIssue(issues, `${path}.coordinates`, 'Expected polygon coordinates.');
      return undefined;
    }

    return {
      type: 'Polygon',
      coordinates: value.coordinates,
    };
  }

  if (value.type === 'MultiPolygon') {
    if (
      !Array.isArray(value.coordinates) ||
      !value.coordinates.every(
        (polygon) => Array.isArray(polygon) && polygon.every(isLinearRing),
      )
    ) {
      addIssue(
        issues,
        `${path}.coordinates`,
        'Expected multipolygon coordinates.',
      );
      return undefined;
    }

    return {
      type: 'MultiPolygon',
      coordinates: value.coordinates,
    };
  }

  addIssue(issues, `${path}.type`, 'Expected Polygon or MultiPolygon.');
  return undefined;
};

const parseRegionFeature = (
  value: unknown,
  path: string,
  issues: SchemaIssue[],
): RegionFeature | undefined => {
  if (!isRecord(value)) {
    addIssue(issues, path, 'Expected a feature object.');
    return undefined;
  }

  if (value.type !== 'Feature') {
    addIssue(issues, `${path}.type`, 'Expected Feature.');
  }

  if (!isRecord(value.properties)) {
    addIssue(issues, `${path}.properties`, 'Expected feature properties.');
    return undefined;
  }

  const properties = value.properties;
  const regionCode = readRequiredString(
    properties,
    'regionCode',
    issues,
    `${path}.properties.regionCode`,
  );
  const regionName = readRequiredString(
    properties,
    'regionName',
    issues,
    `${path}.properties.regionName`,
  );
  const sidoName = readRequiredString(
    properties,
    'sidoName',
    issues,
    `${path}.properties.sidoName`,
  );
  const sigunguName = readRequiredString(
    properties,
    'sigunguName',
    issues,
    `${path}.properties.sigunguName`,
  );
  const geometry = parseGeometry(value.geometry, `${path}.geometry`, issues);

  if (
    regionCode === undefined ||
    regionName === undefined ||
    sidoName === undefined ||
    sigunguName === undefined ||
    geometry === undefined
  ) {
    return undefined;
  }

  return {
    type: 'Feature',
    properties: {
      regionCode,
      regionName,
      sidoName,
      sigunguName,
    },
    geometry,
  };
};

const parseRegionFeatureCollection = (
  value: unknown,
): ParseResult<RegionFeatureCollection> => {
  const issues: SchemaIssue[] = [];

  if (!isRecord(value)) {
    return {
      success: false,
      error: { issues: [{ path: '', message: 'Expected an object.' }] },
    };
  }

  if (value.type !== 'FeatureCollection') {
    addIssue(issues, 'type', 'Expected FeatureCollection.');
  }

  if (!Array.isArray(value.features)) {
    addIssue(issues, 'features', 'Expected a feature array.');
  }

  const features = Array.isArray(value.features)
    ? value.features
        .map((feature, index) =>
          parseRegionFeature(feature, `features[${index}]`, issues),
        )
        .filter((feature): feature is RegionFeature => feature !== undefined)
    : [];

  return issues.length > 0
    ? { success: false, error: { issues } }
    : {
        success: true,
        data: {
          type: 'FeatureCollection',
          features,
        },
      };
};

const parseDataManifest = (value: unknown): ParseResult<DataManifest> => {
  const issues: SchemaIssue[] = [];

  if (!isRecord(value)) {
    return {
      success: false,
      error: { issues: [{ path: '', message: 'Expected an object.' }] },
    };
  }

  const dataVersion = readRequiredString(value, 'dataVersion', issues);
  const sourceYear = readRequiredNumber(value, 'sourceYear', issues);
  const adminCodeVersion = readRequiredString(
    value,
    'adminCodeVersion',
    issues,
  );
  const downloadedAt = readRequiredString(value, 'downloadedAt', issues);
  const datasetKind = readRequiredString(value, 'datasetKind', issues);
  const coverage = readRequiredString(value, 'coverage', issues);
  const generatedBy = readRequiredString(value, 'generatedBy', issues);

  if (
    datasetKind !== undefined &&
    !['sample', 'official-derived'].includes(datasetKind)
  ) {
    addIssue(issues, 'datasetKind', 'Expected sample or official-derived.');
  }

  if (
    coverage !== undefined &&
    !['sample-regions', 'nationwide-sigungu'].includes(coverage)
  ) {
    addIssue(
      issues,
      'coverage',
      'Expected sample-regions or nationwide-sigungu.',
    );
  }

  if (
    !Array.isArray(value.limitations) ||
    value.limitations.length === 0 ||
    !value.limitations.every(isNonEmptyString)
  ) {
    addIssue(issues, 'limitations', 'Expected one or more limitation notes.');
  }

  if (!Array.isArray(value.sources) || value.sources.length === 0) {
    addIssue(issues, 'sources', 'Expected one or more sources.');
  }

  const sources = Array.isArray(value.sources)
    ? value.sources
        .map((source, index) => {
          if (!isRecord(source)) {
            addIssue(issues, `sources[${index}]`, 'Expected a source object.');
            return undefined;
          }

          const id = readRequiredString(
            source,
            'id',
            issues,
            `sources[${index}].id`,
          );
          const name = readRequiredString(
            source,
            'name',
            issues,
            `sources[${index}].name`,
          );
          const url = readRequiredString(
            source,
            'url',
            issues,
            `sources[${index}].url`,
          );
          const license = readRequiredString(
            source,
            'license',
            issues,
            `sources[${index}].license`,
          );
          const publisher = readRequiredString(
            source,
            'publisher',
            issues,
            `sources[${index}].publisher`,
          );
          const retrievedAt = readRequiredString(
            source,
            'retrievedAt',
            issues,
            `sources[${index}].retrievedAt`,
          );
          const accessMethod = readRequiredString(
            source,
            'accessMethod',
            issues,
            `sources[${index}].accessMethod`,
          );

          if (
            !Array.isArray(source.usedFor) ||
            source.usedFor.length === 0 ||
            !source.usedFor.every(isNonEmptyString)
          ) {
            addIssue(
              issues,
              `sources[${index}].usedFor`,
              'Expected one or more usedFor fields.',
            );
          }

          if (
            id === undefined ||
            name === undefined ||
            url === undefined ||
            license === undefined ||
            publisher === undefined ||
            retrievedAt === undefined ||
            accessMethod === undefined ||
            !Array.isArray(source.usedFor)
          ) {
            return undefined;
          }

          if (Number.isNaN(Date.parse(retrievedAt))) {
            addIssue(
              issues,
              `sources[${index}].retrievedAt`,
              'Expected an ISO-compatible date.',
            );
          }

          if (
            !['manual-download', 'static-sample', 'derived'].includes(
              accessMethod,
            )
          ) {
            addIssue(
              issues,
              `sources[${index}].accessMethod`,
              'Expected manual-download, static-sample, or derived.',
            );
          }

          return {
            id,
            name,
            url,
            license,
            publisher,
            retrievedAt,
            accessMethod: accessMethod as DataManifest['sources'][number]['accessMethod'],
            usedFor: source.usedFor,
          };
        })
        .filter((source): source is DataManifest['sources'][number] =>
          source !== undefined,
        )
    : [];

  if (sourceYear !== undefined && !Number.isInteger(sourceYear)) {
    addIssue(issues, 'sourceYear', 'Expected an integer year.');
  }

  if (
    downloadedAt !== undefined &&
    Number.isNaN(Date.parse(downloadedAt as string))
  ) {
    addIssue(issues, 'downloadedAt', 'Expected an ISO-compatible date.');
  }

  return issues.length > 0
    ? { success: false, error: { issues } }
    : {
        success: true,
        data: {
          dataVersion: dataVersion as string,
          sourceYear: sourceYear as number,
          adminCodeVersion: adminCodeVersion as string,
          downloadedAt: downloadedAt as string,
          datasetKind: datasetKind as DataManifest['datasetKind'],
          coverage: coverage as DataManifest['coverage'],
          generatedBy: generatedBy as string,
          limitations: value.limitations as string[],
          sources,
        },
      };
};

export const regionMetricSchema = {
  parse(value: unknown) {
    const result = parseRegionMetricInput(value);
    if (result.success) return result.data;
    throw new Error(formatSchemaIssues(result.error.issues));
  },
  safeParse: parseRegionMetricInput,
};

export const regionMetricsSchema = {
  parse(value: unknown) {
    const result = parseRegionMetrics(value);
    if (result.success) return result.data;
    throw new Error(formatSchemaIssues(result.error.issues));
  },
  safeParse: parseRegionMetrics,
};

export const regionFeatureCollectionSchema = {
  parse(value: unknown) {
    const result = parseRegionFeatureCollection(value);
    if (result.success) return result.data;
    throw new Error(formatSchemaIssues(result.error.issues));
  },
  safeParse: parseRegionFeatureCollection,
};

export const dataManifestSchema = {
  parse(value: unknown) {
    const result = parseDataManifest(value);
    if (result.success) return result.data;
    throw new Error(formatSchemaIssues(result.error.issues));
  },
  safeParse: parseDataManifest,
};

export const formatSchemaIssues = (issues: SchemaIssue[]) =>
  issues.map((issue) => `${issue.path}: ${issue.message}`).join('\n');
