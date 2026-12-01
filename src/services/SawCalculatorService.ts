import {
  CRITERIA_METADATA,
  DEFAULT_PRIORITY_ORDER,
  LOCKED_SLOT_WEIGHTS,
  TASK_RECOMMENDATIONS_BY_SLUG,
} from '../data/surveySeed';
import type {
  AlternativeRecord,
  ComparisonPairResult,
  CriterionEvaluation,
  CriterionKey,
  QualitativeBadge,
  RankedAlternative,
} from '../types/spk';

/**
 * SawCalculatorService
 * --------------------
 * Implementasi OOP murni metode Simple Additive Weighting (SAW)
 * dengan normalisasi Benefit & Cost, pembobotan slot prioritas dinamis,
 * serta penerjemahan hasil ke narasi & lencana kualitatif ramah mahasiswa.
 */
export class SawCalculatorService {
  private readonly slotWeights: readonly number[];

  constructor(slotWeights: readonly number[] = LOCKED_SLOT_WEIGHTS) {
    this.slotWeights = slotWeights;
  }

  /**
   * Memvalidasi bahwa susunan prioritas memuat tepat 6 kriteria unik.
   */
  public normalizePriorityOrder(order: CriterionKey[]): CriterionKey[] {
    const validKeys = new Set<CriterionKey>(DEFAULT_PRIORITY_ORDER);
    const seen = new Set<CriterionKey>();
    const cleaned: CriterionKey[] = [];

    for (const key of order) {
      if (validKeys.has(key) && !seen.has(key)) {
        seen.add(key);
        cleaned.push(key);
      }
    }

    for (const fallback of DEFAULT_PRIORITY_ORDER) {
      if (!seen.has(fallback)) {
        seen.add(fallback);
        cleaned.push(fallback);
      }
    }

    return cleaned.slice(0, DEFAULT_PRIORITY_ORDER.length);
  }

  /**
   * Menukar dua kriteria pada susunan prioritas (digunakan oleh dropdown auto-swap & tombol naik/turun).
   */
  public swapPriorityAt(
    order: CriterionKey[],
    targetSlotIndex: number,
    newCriterion: CriterionKey,
  ): CriterionKey[] {
    const next = [...this.normalizePriorityOrder(order)];
    if (targetSlotIndex < 0 || targetSlotIndex >= next.length) {
      return next;
    }

    const existingIndex = next.indexOf(newCriterion);
    if (existingIndex === -1 || existingIndex === targetSlotIndex) {
      return next;
    }

    const displaced = next[targetSlotIndex];
    next[targetSlotIndex] = newCriterion;
    next[existingIndex] = displaced;
    return next;
  }

  public movePriority(
    order: CriterionKey[],
    index: number,
    direction: 'up' | 'down',
  ): CriterionKey[] {
    const next = [...this.normalizePriorityOrder(order)];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (
      index < 0 ||
      index >= next.length ||
      targetIndex < 0 ||
      targetIndex >= next.length
    ) {
      return next;
    }
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    return next;
  }

  /**
   * Menghitung peringkat seluruh alternatif menggunakan metode SAW.
   */
  public calculateRankings(
    alternatives: AlternativeRecord[],
    priorityOrder: CriterionKey[],
  ): RankedAlternative[] {
    if (alternatives.length === 0) {
      return [];
    }

    const orderedCriteria = this.normalizePriorityOrder(priorityOrder);

    // 1. Hitung nilai ekstrem (max untuk benefit, min untuk cost) tiap kriteria
    const extrema: Record<CriterionKey, number> = {
      pembatasanLimitToken: this.computeMin(alternatives, 'pembatasanLimitToken'),
      kelengkapanFitur: this.computeMax(alternatives, 'kelengkapanFitur'),
      keandalan: this.computeMax(alternatives, 'keandalan'),
      pemahamanPrompt: this.computeMax(alternatives, 'pemahamanPrompt'),
      kemudahanPenggunaan: this.computeMax(alternatives, 'kemudahanPenggunaan'),
      keakuratanInformasi: this.computeMax(alternatives, 'keakuratanInformasi'),
    };

    // 2. Normalisasi matriks & akumulasi skor preferensi SAW internal
    const rawRanked = alternatives.map((alt) => {
      let preferenceScore = 0;
      const evaluations: CriterionEvaluation[] = orderedCriteria.map(
        (key, slotIdx) => {
          const meta = CRITERIA_METADATA[key];
          const rawVal = alt.scores[key];
          const extreme = extrema[key];

          let normalizedRatio = 0;
          if (meta.nature === 'benefit') {
            normalizedRatio = extreme > 0 ? rawVal / extreme : 0;
          } else {
            normalizedRatio = rawVal > 0 ? extreme / rawVal : 0;
          }

          normalizedRatio = Math.max(0, Math.min(1, normalizedRatio));
          const weight = this.slotWeights[slotIdx] ?? 0;
          preferenceScore += normalizedRatio * weight;

          const { badge, tier } = this.classifyCriterionBadge(
            key,
            normalizedRatio,
          );

          return {
            key,
            label: meta.label,
            shortLabel: meta.shortLabel,
            priorityRank: slotIdx + 1,
            normalizedRatio,
            barPercent: Math.max(18, Math.round(normalizedRatio * 100)),
            badge,
            tier,
          };
        },
      );

      return {
        alternative: alt,
        preferenceScore,
        evaluations,
      };
    });

    // 3. Urutkan dari skor preferensi tertinggi ke terendah (tie-break: nama alfabetis)
    rawRanked.sort((a, b) => {
      const diff = b.preferenceScore - a.preferenceScore;
      if (Math.abs(diff) > 1e-9) return diff;
      return a.alternative.name.localeCompare(b.alternative.name, 'id');
    });

    const topScore = rawRanked[0]?.preferenceScore || 1;

    // 4. Susun narasi kualitatif dan rekomendasi praktis tanpa angka/kode teknis
    return rawRanked.map((entry, idx) => {
      const rank = idx + 1;
      const relativeBarPercent = Math.max(
        24,
        Math.round((entry.preferenceScore / topScore) * 100),
      );
      const topPriorities = orderedCriteria.slice(0, 2);
      const strongestEvals = [...entry.evaluations]
        .sort((a, b) => b.normalizedRatio - a.normalizedRatio)
        .slice(0, 3);

      const overallBadge = this.getOverallBadge(rank);
      const winnerNarrative = this.buildWinnerNarrative(
        entry.alternative,
        entry.evaluations,
        topPriorities,
      );
      const rankNarrative = this.buildRankNarrative(
        rank,
        entry.alternative,
        entry.evaluations,
        topPriorities,
      );
      const strengthHighlights = strongestEvals.map((ev) =>
        this.describeStrength(ev),
      );
      const studyTaskRecommendations = this.getStudyRecommendations(
        entry.alternative,
        strongestEvals,
      );

      return {
        alternative: entry.alternative,
        rank,
        preferenceScore: entry.preferenceScore,
        relativeBarPercent,
        overallBadge,
        winnerNarrative,
        rankNarrative,
        strengthHighlights,
        studyTaskRecommendations,
        evaluations: entry.evaluations,
      };
    });
  }

  /**
   * Membandingkan dua tools AI secara berdampingan pada seluruh 6 kriteria.
   */
  public comparePair(
    rankings: RankedAlternative[],
    leftId: string,
    rightId: string,
  ): ComparisonPairResult | null {
    const left = rankings.find((r) => r.alternative.id === leftId) ?? rankings[0];
    const right =
      rankings.find((r) => r.alternative.id === rightId) ??
      rankings[1] ??
      rankings[0];

    if (!left || !right) return null;

    let leftWins = 0;
    let rightWins = 0;

    const criteriaComparisons = left.evaluations.map((leftEval) => {
      const rightEval =
        right.evaluations.find((e) => e.key === leftEval.key) ?? leftEval;
      const diff = leftEval.normalizedRatio - rightEval.normalizedRatio;

      let winnerSide: 'left' | 'right' | 'tie' = 'tie';
      if (diff > 0.015) {
        winnerSide = 'left';
        leftWins += 1;
      } else if (diff < -0.015) {
        winnerSide = 'right';
        rightWins += 1;
      }

      return {
        key: leftEval.key,
        label: leftEval.label,
        priorityRank: leftEval.priorityRank,
        leftBarPercent: leftEval.barPercent,
        rightBarPercent: rightEval.barPercent,
        leftBadge: leftEval.badge,
        rightBadge: rightEval.badge,
        winnerSide,
      };
    });

    const leftAdvantages = criteriaComparisons
      .filter((c) => c.winnerSide === 'left')
      .map((c) => c.label.toLowerCase());
    const rightAdvantages = criteriaComparisons
      .filter((c) => c.winnerSide === 'right')
      .map((c) => c.label.toLowerCase());

    const chooseLeftWhen = [
      leftAdvantages.length > 0
        ? `Anda mengutamakan ${this.joinIndonesianList(leftAdvantages.slice(0, 3))} dalam pengerjaan tugas.`
        : `Anda menyukai gaya kerja ${left.alternative.name} yang konsisten di berbagai jenis tugas.`,
      left.studyTaskRecommendations[0] ??
        `Cocok untuk kebutuhan ${left.alternative.description.toLowerCase()}.`,
    ];

    const chooseRightWhen = [
      rightAdvantages.length > 0
        ? `Kebutuhan utama Anda menonjol pada ${this.joinIndonesianList(rightAdvantages.slice(0, 3))}.`
        : `Anda ingin alternatif pendamping dengan karakteristik khas ${right.alternative.name}.`,
      right.studyTaskRecommendations[0] ??
        `Cocok untuk kebutuhan ${right.alternative.description.toLowerCase()}.`,
    ];

    const summaryHeadline =
      leftWins > rightWins
        ? `${left.alternative.name} unggul di lebih banyak aspek sesuai susunan prioritas Anda.`
        : rightWins > leftWins
          ? `${right.alternative.name} unggul di lebih banyak aspek kriteria dibandingkan ${left.alternative.name}.`
          : `${left.alternative.name} dan ${right.alternative.name} memiliki kekuatan yang saling melengkapi.`;

    return {
      left,
      right,
      criteriaComparisons,
      chooseLeftWhen,
      chooseRightWhen,
      summaryHeadline,
    };
  }

  private computeMax(alts: AlternativeRecord[], key: CriterionKey): number {
    return Math.max(...alts.map((a) => a.scores[key]));
  }

  private computeMin(alts: AlternativeRecord[], key: CriterionKey): number {
    return Math.min(...alts.map((a) => a.scores[key]));
  }

  private classifyCriterionBadge(
    key: CriterionKey,
    ratio: number,
  ): { badge: QualitativeBadge; tier: 'top' | 'high' | 'mid' | 'low' } {
    if (key === 'pembatasanLimitToken') {
      if (ratio >= 0.92) return { badge: 'Kuota Sangat Longgar', tier: 'top' };
      if (ratio >= 0.82) return { badge: 'Kuota Cukup Longgar', tier: 'high' };
      if (ratio >= 0.72) return { badge: 'Kuota Cukup Memadai', tier: 'mid' };
      return { badge: 'Kuota Terbatas', tier: 'low' };
    }

    if (ratio >= 0.93) return { badge: 'Sangat Unggul', tier: 'top' };
    if (ratio >= 0.82) return { badge: 'Unggul', tier: 'high' };
    if (ratio >= 0.72) return { badge: 'Cukup Baik', tier: 'mid' };
    return { badge: 'Perlu Diperhatikan', tier: 'low' };
  }

  private getOverallBadge(rank: number): string {
    if (rank === 1) return 'Direkomendasikan Utama';
    if (rank === 2) return 'Alternatif Pendamping Terbaik';
    if (rank === 3) return 'Pilihan Solid';
    return 'Opsi Tambahan';
  }

  private buildWinnerNarrative(
    alt: AlternativeRecord,
    evaluations: CriterionEvaluation[],
    topPriorities: CriterionKey[],
  ): string {
    const p1 = CRITERIA_METADATA[topPriorities[0]].label.toLowerCase();
    const p2 = CRITERIA_METADATA[topPriorities[1]].label.toLowerCase();
    const topMatches = evaluations
      .filter((e) => e.tier === 'top' || e.tier === 'high')
      .slice(0, 2)
      .map((e) => e.label.toLowerCase());

    const highlightPhrase =
      topMatches.length > 0
        ? this.joinIndonesianList(topMatches)
        : `${p1} dan ${p2}`;

    return `${alt.name} tampil sebagai rekomendasi paling sesuai karena menyeimbangkan prioritas utama Anda pada ${p1} dan ${p2}, sekaligus mencatat performa kuat pada ${highlightPhrase}.`;
  }

  private buildRankNarrative(
    rank: number,
    alt: AlternativeRecord,
    evaluations: CriterionEvaluation[],
    topPriorities: CriterionKey[],
  ): string {
    const p1Eval = evaluations.find((e) => e.key === topPriorities[0]);
    const p2Eval = evaluations.find((e) => e.key === topPriorities[1]);
    const bestEval = [...evaluations].sort(
      (a, b) => b.normalizedRatio - a.normalizedRatio,
    )[0];

    if (rank === 1) {
      return `Berdasarkan urutan prioritas yang Anda susun, ${alt.name} menempati posisi pertama berkat keseimbangan performa di seluruh aspek penting, terutama pada ${bestEval.label.toLowerCase()} (${bestEval.badge.toLowerCase()}) serta dukungan kuat untuk ${p1Eval?.label.toLowerCase() ?? 'prioritas utama'}.`;
    }

    return `${alt.name} berada di peringkat ke-${rank}. Keunggulan paling menonjol terletak pada ${bestEval.label.toLowerCase()} dengan predikat ${bestEval.badge.toLowerCase()}, sementara performa pada prioritas teratas Anda (${p1Eval?.label.toLowerCase()} dan ${p2Eval?.label.toLowerCase()}) berada di kategori ${p1Eval?.badge.toLowerCase() ?? 'cukup baik'}.`;
  }

  private describeStrength(ev: CriterionEvaluation): string {
    if (ev.key === 'pembatasanLimitToken') {
      return `${ev.label}: ${ev.badge} sehingga lebih nyaman dipakai berulang saat riset tugas.`;
    }
    return `${ev.label}: berpredikat ${ev.badge} dibandingkan rata-rata tools AI gratis lainnya.`;
  }

  private getStudyRecommendations(
    alt: AlternativeRecord,
    strongestEvals: CriterionEvaluation[],
  ): string[] {
    const preset = TASK_RECOMMENDATIONS_BY_SLUG[alt.slug];
    if (preset) return preset;

    return [
      `Ideal dimanfaatkan untuk tugas kuliah yang menuntut ${strongestEvals[0]?.label.toLowerCase() ?? 'dukungan penulisan'}.`,
      `Dapat diandalkan sebagai asisten belajar untuk ${alt.description.toLowerCase()}.`,
    ];
  }

  private joinIndonesianList(items: string[]): string {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]} dan ${items[1]}`;
    return `${items.slice(0, -1).join(', ')}, dan ${items[items.length - 1]}`;
  }
}
