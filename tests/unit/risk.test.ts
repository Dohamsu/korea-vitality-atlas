import { describe, expect, it } from 'vitest';

import { calculateRiskScore, riskLevelFromScore } from '../../src/entities/region/risk';

describe('region risk model', () => {
  it('clamps riskScore to the 0-100 range', () => {
    expect(
      calculateRiskScore({
        agingRate: 180,
        populationChangeRate: -40,
        youthRate: -20,
        birthRate: -1,
      }),
    ).toBe(100);

    expect(
      calculateRiskScore({
        agingRate: -20,
        populationChangeRate: 8,
        youthRate: 140,
        birthRate: 3,
      }),
    ).toBe(0);
  });

  it('responds to aging, population decline, and low youth share', () => {
    const lowerRisk = calculateRiskScore({
      agingRate: 12,
      populationChangeRate: 1.5,
      youthRate: 28,
      birthRate: 1.4,
    });

    const higherRisk = calculateRiskScore({
      agingRate: 41,
      populationChangeRate: -5.2,
      youthRate: 9,
      birthRate: 0.42,
    });

    expect(higherRisk).toBeGreaterThan(lowerRisk);
  });

  it('renormalizes remaining weights when birthRate is missing', () => {
    const scoreWithoutBirthRate = calculateRiskScore({
      agingRate: 30,
      populationChangeRate: -2,
      youthRate: 70,
    });

    const expected =
      30 * (0.35 / 0.9) + 20 * (0.3 / 0.9) + 30 * (0.25 / 0.9);

    expect(scoreWithoutBirthRate).toBe(Math.round(expected * 10) / 10);
  });

  it('maps score bands to stable, watch, risk, high, and critical', () => {
    expect(riskLevelFromScore(0)).toBe('stable');
    expect(riskLevelFromScore(20)).toBe('stable');
    expect(riskLevelFromScore(21)).toBe('watch');
    expect(riskLevelFromScore(40)).toBe('watch');
    expect(riskLevelFromScore(41)).toBe('risk');
    expect(riskLevelFromScore(60)).toBe('risk');
    expect(riskLevelFromScore(61)).toBe('high');
    expect(riskLevelFromScore(80)).toBe('high');
    expect(riskLevelFromScore(81)).toBe('critical');
    expect(riskLevelFromScore(100)).toBe('critical');
  });
});
