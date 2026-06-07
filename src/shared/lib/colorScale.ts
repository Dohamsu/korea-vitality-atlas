import type { AtlasLayer, RegionMetric, RiskLevel } from '../../entities/region/types';

export const UNKNOWN_RISK_COLOR = '#d6d3cd';
export const UNKNOWN_LAYER_COLOR = UNKNOWN_RISK_COLOR;

const riskLevelColors: Record<RiskLevel, string> = {
  stable: '#2f9e73',
  watch: '#b7a23a',
  risk: '#d47a2a',
  high: '#c94a36',
  critical: '#8f2536',
};

export const riskLevelLabels: Record<RiskLevel, string> = {
  stable: '안정',
  watch: '주의',
  risk: '위험',
  high: '고위험',
  critical: '심각',
};

export type LayerLegendItem = {
  label: string;
  color: string;
  min?: number;
  max?: number;
};

type NumericLayerConfig = {
  label: string;
  metricLabel: string;
  valueLabel: string;
  domain: LayerLegendItem[];
  getValue: (metric: RegionMetric) => number | undefined;
};

export const layerLabels: Record<AtlasLayer, string> = {
  risk: '소멸위험',
  aging: '고령화',
  youth: '청년비율',
  'population-change': '인구증감',
};

const concernScale = ['#2f9e73', '#b7a23a', '#d47a2a', '#c94a36', '#8f2536'];
const youthScale = ['#8f2536', '#c94a36', '#d47a2a', '#b7a23a', '#2f9e73'];

const numericLayerConfigs: Record<Exclude<AtlasLayer, 'risk'>, NumericLayerConfig> = {
  aging: {
    label: layerLabels.aging,
    metricLabel: 'Aging rate',
    valueLabel: '%',
    getValue: (metric) => metric.agingRate,
    domain: [
      { label: '15% 미만', color: concernScale[0], max: 15 },
      { label: '15-25%', color: concernScale[1], min: 15, max: 25 },
      { label: '25-35%', color: concernScale[2], min: 25, max: 35 },
      { label: '35-40%', color: concernScale[3], min: 35, max: 40 },
      { label: '40% 이상', color: concernScale[4], min: 40 },
    ],
  },
  youth: {
    label: layerLabels.youth,
    metricLabel: 'Youth share',
    valueLabel: '%',
    getValue: (metric) => metric.youthRate,
    domain: [
      { label: '10% 미만', color: youthScale[0], max: 10 },
      { label: '10-15%', color: youthScale[1], min: 10, max: 15 },
      { label: '15-20%', color: youthScale[2], min: 15, max: 20 },
      { label: '20-25%', color: youthScale[3], min: 20, max: 25 },
      { label: '25% 이상', color: youthScale[4], min: 25 },
    ],
  },
  'population-change': {
    label: layerLabels['population-change'],
    metricLabel: 'Population change',
    valueLabel: '%',
    getValue: (metric) => metric.populationChangeRate,
    domain: [
      { label: '1% 이상 증가', color: concernScale[0], min: 1 },
      { label: '0-1% 증가', color: concernScale[1], min: 0, max: 1 },
      { label: '0-2% 감소', color: concernScale[2], min: -2, max: 0 },
      { label: '2-4% 감소', color: concernScale[3], min: -4, max: -2 },
      { label: '4% 이상 감소', color: concernScale[4], max: -4 },
    ],
  },
};

export const getRiskColor = (riskLevel?: RiskLevel | null) => {
  if (!riskLevel) return UNKNOWN_RISK_COLOR;

  return riskLevelColors[riskLevel] ?? UNKNOWN_RISK_COLOR;
};

export const getRiskLegendItems = () =>
  (Object.keys(riskLevelColors) as RiskLevel[]).map((riskLevel) => ({
    riskLevel,
    label: riskLevelLabels[riskLevel],
    color: riskLevelColors[riskLevel],
  }));

const matchesDomainItem = (value: number, item: LayerLegendItem) => {
  const minMatches = item.min === undefined || value >= item.min;
  const maxMatches = item.max === undefined || value < item.max;

  return minMatches && maxMatches;
};

export const getLayerMetricValue = (
  metric: RegionMetric | undefined,
  layer: AtlasLayer,
) => {
  if (!metric) return undefined;
  if (layer === 'risk') return metric.riskScore;

  return numericLayerConfigs[layer].getValue(metric);
};

export const getLayerMetricLabel = (layer: AtlasLayer) =>
  layer === 'risk' ? 'Project composite index' : numericLayerConfigs[layer].metricLabel;

export const getLayerColor = (
  metric: RegionMetric | undefined,
  layer: AtlasLayer,
) => {
  if (!metric) return UNKNOWN_LAYER_COLOR;
  if (layer === 'risk') return getRiskColor(metric.riskLevel);

  const value = getLayerMetricValue(metric, layer);
  if (value === undefined || Number.isNaN(value)) return UNKNOWN_LAYER_COLOR;

  return (
    numericLayerConfigs[layer].domain.find((item) =>
      matchesDomainItem(value, item),
    )?.color ?? UNKNOWN_LAYER_COLOR
  );
};

export const getLayerLegendItems = (layer: AtlasLayer): LayerLegendItem[] => {
  if (layer === 'risk') {
    return getRiskLegendItems().map((item) => ({
      label: item.label,
      color: item.color,
    }));
  }

  return numericLayerConfigs[layer].domain;
};
