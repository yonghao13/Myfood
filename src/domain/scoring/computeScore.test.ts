import type { AdditiveEntry } from '../additives/types';
import { computeScore } from './computeScore';

const highRisk: AdditiveEntry = {
  id: 'high-risk',
  canonicalName: 'High risk additive',
  eNumber: 'E100',
  severity: 'high',
  summary: 'test fixture',
  sources: [],
};

const moderateRisk: AdditiveEntry = {
  id: 'moderate-risk',
  canonicalName: 'Moderate risk additive',
  eNumber: 'E200',
  severity: 'moderate',
  summary: 'test fixture',
  sources: [],
};

const lowRisk: AdditiveEntry = {
  id: 'low-risk',
  canonicalName: 'Low risk additive',
  eNumber: 'E300',
  severity: 'low',
  summary: 'test fixture',
  sources: [],
};

describe('computeScore', () => {
  it('scores 100 / good with no flagged additives', () => {
    expect(computeScore([])).toEqual({ score: 100, band: 'good' });
  });

  it('deducts 30 for a high-severity additive', () => {
    expect(computeScore([highRisk])).toEqual({ score: 70, band: 'caution' });
  });

  it('deducts 15 for a moderate-severity additive, staying in the good band', () => {
    expect(computeScore([moderateRisk])).toEqual({ score: 85, band: 'good' });
  });

  it('deducts 5 for a low-severity additive', () => {
    expect(computeScore([lowRisk])).toEqual({ score: 95, band: 'good' });
  });

  it('counts a repeated additive once', () => {
    expect(computeScore([highRisk, highRisk, highRisk])).toEqual({ score: 70, band: 'caution' });
  });

  it('combines distinct additives and crosses into the avoid band', () => {
    // 100 - 30 - 30 - 15 = 25
    const secondHighRisk: AdditiveEntry = { ...highRisk, id: 'second-high-risk' };
    expect(computeScore([highRisk, secondHighRisk, moderateRisk])).toEqual({ score: 25, band: 'avoid' });
  });

  it('floors the score at 0', () => {
    const risks = [highRisk, moderateRisk, lowRisk].map((entry, index) => ({ ...entry, id: `risk-${index}` }));
    const manyHighRisks = Array.from({ length: 5 }, (_, index) => ({ ...highRisk, id: `high-${index}` }));
    expect(computeScore([...risks, ...manyHighRisks]).score).toBe(0);
  });
});
