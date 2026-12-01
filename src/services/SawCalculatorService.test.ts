import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRIORITY_ORDER,
  DEFAULT_SURVEY_ALTERNATIVES,
  LOCKED_SLOT_WEIGHTS,
  convertQualitativeToScore,
} from '../data/surveySeed';
import { SawCalculatorService } from './SawCalculatorService';
import type { AlternativeRecord } from '../types/spk';

test('LOCKED_SLOT_WEIGHTS sum exactly to 1.0000', () => {
  const sum = LOCKED_SLOT_WEIGHTS.reduce((acc, w) => acc + w, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-9);
});

test('Default survey priority order ranks ChatGPT as #1 with ~0.9004 internal preference score', () => {
  const service = new SawCalculatorService();
  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    DEFAULT_PRIORITY_ORDER,
  );

  assert.equal(rankings.length, 5);
  assert.equal(rankings[0].alternative.name, 'ChatGPT');
  assert.equal(rankings[0].rank, 1);
  assert.ok(Math.abs(rankings[0].preferenceScore - 0.90039) < 0.001);
});

test('Changing top priorities to keandalan & kemudahanPenggunaan raises Claude relative standing', () => {
  const service = new SawCalculatorService();
  const baseline = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    DEFAULT_PRIORITY_ORDER,
  );
  const claudeBaseline = baseline.find((r) => r.alternative.name === 'Claude')!;

  const customOrder = service.swapPriorityAt(
    DEFAULT_PRIORITY_ORDER,
    0,
    'keandalan',
  );
  const reordered = service.swapPriorityAt(
    customOrder,
    1,
    'kemudahanPenggunaan',
  );

  assert.equal(reordered[0], 'keandalan');
  assert.equal(reordered[1], 'kemudahanPenggunaan');

  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    reordered,
  );
  const claudeUpdated = rankings.find((r) => r.alternative.name === 'Claude')!;
  assert.ok(claudeUpdated.preferenceScore > claudeBaseline.preferenceScore);
  assert.ok(claudeUpdated.rank <= claudeBaseline.rank);
});

test('swapPriorityAt prevents duplicate criteria and swaps positions cleanly', () => {
  const service = new SawCalculatorService();
  const swapped = service.swapPriorityAt(
    DEFAULT_PRIORITY_ORDER,
    0,
    'keakuratanInformasi',
  );

  assert.equal(swapped.length, 6);
  assert.equal(new Set(swapped).size, 6);
  assert.equal(swapped[0], 'keakuratanInformasi');
  assert.equal(swapped[5], 'pembatasanLimitToken');
});

test('movePriority shifts items up and down without losing criteria', () => {
  const service = new SawCalculatorService();
  const movedUp = service.movePriority(DEFAULT_PRIORITY_ORDER, 2, 'up');
  assert.equal(movedUp[1], 'keandalan');
  assert.equal(movedUp[2], 'kelengkapanFitur');
  assert.equal(new Set(movedUp).size, 6);

  // Boundary move does not mutate out of bounds
  const boundary = service.movePriority(DEFAULT_PRIORITY_ORDER, 0, 'up');
  assert.deepEqual(boundary, DEFAULT_PRIORITY_ORDER);
});

test('convertQualitativeToScore maps cost vs benefit scales within 1.00-5.00', () => {
  assert.equal(convertQualitativeToScore('Sangat Baik', 'keandalan'), 5.0);
  assert.equal(convertQualitativeToScore('Sangat Kurang', 'keandalan'), 1.0);
  assert.equal(
    convertQualitativeToScore('Sangat Baik', 'pembatasanLimitToken'),
    1.0,
  );
  assert.equal(
    convertQualitativeToScore('Sangat Kurang', 'pembatasanLimitToken'),
    5.0,
  );
});

test('comparePair generates side-by-side winners and guidance', () => {
  const service = new SawCalculatorService();
  const rankings = service.calculateRankings(
    DEFAULT_SURVEY_ALTERNATIVES,
    DEFAULT_PRIORITY_ORDER,
  );
  const pair = service.comparePair(rankings, 'seed-chatgpt', 'seed-claude');

  assert.ok(pair !== null);
  assert.equal(pair.criteriaComparisons.length, 6);
  assert.ok(pair.chooseLeftWhen.length >= 1);
  assert.ok(pair.chooseRightWhen.length >= 1);
});

test('User-facing narratives never expose technical codes or raw decimals', () => {
  const service = new SawCalculatorService();
  const customAlt: AlternativeRecord = {
    id: 'custom-1',
    slug: 'perplexity',
    name: 'Perplexity',
    developer: 'Perplexity AI',
    description: 'Pencarian jawaban akademik lengkap dengan sitasi sumber.',
    officialUrl: 'https://www.perplexity.ai',
    scores: {
      keandalan: 4,
      kelengkapanFitur: 4,
      kemudahanPenggunaan: 4,
      keakuratanInformasi: 5,
      pemahamanPrompt: 4,
      pembatasanLimitToken: 2,
    },
    isLocked: false,
  };

  const rankings = service.calculateRankings(
    [...DEFAULT_SURVEY_ALTERNATIVES, customAlt],
    DEFAULT_PRIORITY_ORDER,
  );

  for (const item of rankings) {
    assert.ok(!/\b(C[1-6]|A[1-5]|Benefit|Cost)\b/.test(item.winnerNarrative));
    assert.ok(!/\b(C[1-6]|A[1-5]|Benefit|Cost)\b/.test(item.rankNarrative));
    assert.ok(!/\d+\.\d{2,}/.test(item.winnerNarrative));
    assert.ok(!/\d+\.\d{2,}/.test(item.rankNarrative));
  }
});
