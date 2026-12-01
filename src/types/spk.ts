export type CriterionKey =
  | 'pembatasanLimitToken'
  | 'kelengkapanFitur'
  | 'keandalan'
  | 'pemahamanPrompt'
  | 'kemudahanPenggunaan'
  | 'keakuratanInformasi';

export type CriterionNature = 'benefit' | 'cost';

export type QualitativeRating =
  | 'Sangat Baik'
  | 'Baik'
  | 'Cukup'
  | 'Kurang'
  | 'Sangat Kurang';

export type QualitativeBadge =
  | 'Sangat Unggul'
  | 'Unggul'
  | 'Cukup Baik'
  | 'Perlu Diperhatikan'
  | 'Kuota Sangat Longgar'
  | 'Kuota Cukup Longgar'
  | 'Kuota Cukup Memadai'
  | 'Kuota Terbatas';

export interface CriterionMeta {
  key: CriterionKey;
  label: string;
  shortLabel: string;
  description: string;
  nature: CriterionNature;
}

export interface CriteriaScores {
  keandalan: number;
  kelengkapanFitur: number;
  kemudahanPenggunaan: number;
  keakuratanInformasi: number;
  pemahamanPrompt: number;
  pembatasanLimitToken: number;
}

export interface AlternativeRecord {
  id: string;
  slug: string;
  name: string;
  developer: string;
  description: string;
  officialUrl: string;
  scores: CriteriaScores;
  isLocked: boolean;
  createdAt?: string;
}

export interface CreateAlternativeInput {
  name: string;
  developer: string;
  description: string;
  officialUrl: string;
  ratings: Record<CriterionKey, QualitativeRating>;
}

export interface CriterionEvaluation {
  key: CriterionKey;
  label: string;
  shortLabel: string;
  priorityRank: number;
  normalizedRatio: number; // 0..1 internal ratio for progress bar rendering (never rendered as decimal text)
  barPercent: number; // Integer 0..100 for CSS width only
  badge: QualitativeBadge;
  tier: 'top' | 'high' | 'mid' | 'low';
}

export interface RankedAlternative {
  alternative: AlternativeRecord;
  rank: number;
  preferenceScore: number; // Internal SAW score only, never displayed in UI
  relativeBarPercent: number; // Integer 0..100 for horizontal comparison bar width only
  overallBadge: string;
  winnerNarrative: string;
  rankNarrative: string;
  strengthHighlights: string[];
  studyTaskRecommendations: string[];
  evaluations: CriterionEvaluation[];
}

export interface ComparisonPairResult {
  left: RankedAlternative;
  right: RankedAlternative;
  criteriaComparisons: Array<{
    key: CriterionKey;
    label: string;
    priorityRank: number;
    leftBarPercent: number;
    rightBarPercent: number;
    leftBadge: QualitativeBadge;
    rightBadge: QualitativeBadge;
    winnerSide: 'left' | 'right' | 'tie';
  }>;
  chooseLeftWhen: string[];
  chooseRightWhen: string[];
  summaryHeadline: string;
}
