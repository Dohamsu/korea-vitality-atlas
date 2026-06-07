import type { RegionMetricInput, RiskLevel } from './types';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const roundScore = (value: number) => Math.round(value * 10) / 10;

export const riskLevelFromScore = (score: number): RiskLevel => {
  const clampedScore = clamp(score, 0, 100);

  if (clampedScore <= 20) return 'stable';
  if (clampedScore <= 40) return 'watch';
  if (clampedScore <= 60) return 'risk';
  if (clampedScore <= 80) return 'high';
  return 'critical';
};

export const calculateRiskScore = (
  metric: Pick<
    RegionMetricInput,
    'agingRate' | 'populationChangeRate' | 'youthRate' | 'birthRate'
  >,
) => {
  const weightedSignals = [
    {
      weight: 0.35,
      value: clamp(metric.agingRate, 0, 100),
    },
    {
      weight: 0.3,
      value: clamp(Math.max(0, -metric.populationChangeRate) * 10, 0, 100),
    },
    {
      weight: 0.25,
      value: clamp(100 - metric.youthRate, 0, 100),
    },
  ];

  if (metric.birthRate !== undefined) {
    weightedSignals.push({
      weight: 0.1,
      value: clamp(((2.1 - metric.birthRate) / 2.1) * 100, 0, 100),
    });
  }

  const totalWeight = weightedSignals.reduce(
    (sum, signal) => sum + signal.weight,
    0,
  );
  const score = weightedSignals.reduce(
    (sum, signal) => sum + signal.value * (signal.weight / totalWeight),
    0,
  );

  return roundScore(clamp(score, 0, 100));
};

export const applyRiskModel = <T extends RegionMetricInput>(metric: T) => {
  const riskScore = calculateRiskScore(metric);

  return {
    ...metric,
    riskScore,
    riskLevel: riskLevelFromScore(riskScore),
  };
};
