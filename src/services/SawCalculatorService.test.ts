import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRITERIA_METADATA,
  CRITERION_OPTIONS_ORDER,
  DEFAULT_PRIMARY_PRIORITY,
  DEFAULT_SURVEY_ALTERNATIVES,
} from '../data/surveySeed';
import { SawCalculatorService } from './SawCalculatorService';

test('Base survey weights sum exactly to 1.0000', () => {
  const sum = CRITERION_OPTIONS_ORDER.reduce(
    (acc, key) => acc + CRITERIA_METADATA[key].surveyWeight,
    0,
  );
  assert.ok(Math.abs(sum - 1.0) < 1e-9);
});

test('computeDynamicWeights assigns 0.4000 to primary criterion and 0.6000 proportionally to the other 5', () => {
  const service = new SawCalculatorService();

  for (const primary of CRITERION_OPTIONS_ORDER) {
    const weights = service.computeDynamicWeights(primary);
    assert.ok(Math.abs(weights[primary] - 0.4) < 1e-9);

    const total = CRITERION_OPTIONS_ORDER.reduce(
      (acc, key) => acc + weights[key],
      0,
    );
    assert.ok(Math.abs(total - 1.0) < 1e-9);

    // Check proportional ratio among secondary weights matches surveyWeight ratios
    const others = CRITERION_OPTIONS_ORDER.filter((k) => k !== primary);
    const ratio0 =
      weights[others[0]] / CRITERIA_METADATA[others[0]].surveyWeight;
    for (const other of others.slice(1)) {
      const ratio = weights[other] / CRITERIA_METADATA[other].surveyWeight;
      assert.ok(Math.abs(ratio - ratio0) < 1e-9);
    }
  }
});

test('Default primary priority (pembatasanLimitToken) calculates valid ranking for all 5 platforms', () => {
  const service = new SawCalculatorService();
  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    DEFAULT_PRIMARY_PRIORITY,
  );

  assert.equal(rankings.length, 5);
  assert.equal(rankings[0].rank, 1);
  assert.equal(rankings[0].evaluations[0].key, 'pembatasanLimitToken');
  assert.equal(rankings[0].evaluations[0].isPrimary, true);
  // With 40% weight on Cost (pembatasanLimitToken), Microsoft Copilot (lowest cost 2.2000) or ChatGPT ranks top
  assert.ok(['Microsoft Copilot', 'ChatGPT'].includes(rankings[0].alternative.name));
});

test('Selecting keakuratanInformasi as primary priority elevates Google Gemini to #1', () => {
  const service = new SawCalculatorService();
  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    'keakuratanInformasi',
  );

  assert.equal(rankings[0].alternative.name, 'Google Gemini');
  assert.equal(rankings[0].evaluations[0].key, 'keakuratanInformasi');
  assert.equal(rankings[0].evaluations[0].isPrimary, true);
});

test('Selecting keandalan as primary priority elevates Claude standing', () => {
  const service = new SawCalculatorService();
  const baseline = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    'pembatasanLimitToken',
  );
  const updated = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    'keandalan',
  );

  const claudeBase = baseline.find((r) => r.alternative.name === 'Claude')!;
  const claudeNew = updated.find((r) => r.alternative.name === 'Claude')!;

  assert.ok(claudeNew.preferenceScore > claudeBase.preferenceScore);
  assert.ok(claudeNew.rank <= claudeBase.rank);
});

test('comparePair generates side-by-side winners and guidance', () => {
  const service = new SawCalculatorService();
  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    DEFAULT_PRIMARY_PRIORITY,
  );
  const pair = service.comparePair(rankings, 'seed-chatgpt', 'seed-claude');

  assert.ok(pair !== null);
  assert.equal(pair.criteriaComparisons.length, 6);
  assert.equal(pair.criteriaComparisons[0].isPrimary, true);
  assert.ok(pair.chooseLeftWhen.length >= 1);
  assert.ok(pair.chooseRightWhen.length >= 1);
});

test('User-facing narratives never expose technical codes or raw decimals', () => {
  const service = new SawCalculatorService();

  for (const primary of CRITERION_OPTIONS_ORDER) {
    const rankings = service.calculateRankings(
      DEFAULT_SURVEY_ALTERNATIVES,
      primary,
    );

    for (const item of rankings) {
      assert.ok(!/\b(C[1-6]|A[1-5]|Benefit|Cost)\b/.test(item.winnerNarrative));
      assert.ok(!/\b(C[1-6]|A[1-5]|Benefit|Cost)\b/.test(item.rankNarrative));
      assert.ok(!/\d+\.\d{2,}/.test(item.winnerNarrative));
      assert.ok(!/\d+\.\d{2,}/.test(item.rankNarrative));
    }
  }
});
