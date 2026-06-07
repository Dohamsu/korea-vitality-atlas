export type RiskLevel = 'stable' | 'watch' | 'risk' | 'high' | 'critical';

export type AtlasLayer =
  | 'risk'
  | 'aging'
  | 'youth'
  | 'population-change';

export type RegionMetricInput = {
  regionCode: string;
  regionName: string;
  sidoName: string;
  sigunguName: string;
  sourceYear: number;
  adminCodeVersion: string;
  dataVersion: string;
  sourceIds: string[];
  populationTotal: number;
  populationChangeRate: number;
  agingRate: number;
  youthRate: number;
  birthRate?: number;
};

export type RegionMetric = RegionMetricInput & {
  riskScore: number;
  riskLevel: RiskLevel;
};

export type DataSource = {
  id: string;
  name: string;
  url: string;
  license: string;
  publisher: string;
  retrievedAt: string;
  accessMethod: 'manual-download' | 'static-sample' | 'derived';
  usedFor: string[];
};

export type DataManifest = {
  dataVersion: string;
  sourceYear: number;
  adminCodeVersion: string;
  downloadedAt: string;
  datasetKind: 'sample' | 'official-derived';
  coverage: 'sample-regions' | 'nationwide-sigungu';
  generatedBy: string;
  limitations: string[];
  sources: DataSource[];
};

export type RegionFeatureProperties = {
  regionCode: string;
  regionName: string;
  sidoName: string;
  sigunguName: string;
};

export type RegionGeometry =
  | {
      type: 'Polygon';
      coordinates: number[][][];
    }
  | {
      type: 'MultiPolygon';
      coordinates: number[][][][];
    };

export type RegionFeature = {
  type: 'Feature';
  properties: RegionFeatureProperties;
  geometry: RegionGeometry;
};

export type RegionFeatureCollection = {
  type: 'FeatureCollection';
  features: RegionFeature[];
};
