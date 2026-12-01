import React from 'react';
import {
  ArrowRight,
  Award,
  ExternalLink,
  GitCompareArrows,
  Printer,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useParallaxScroll';
import type { RankedAlternative } from '../types/spk';

interface RecommendationResultsProps {
  rankings: RankedAlternative[];
  onViewDetail: (alternativeId: string) => void;
  onCompareTopTwo: () => void;
  onCompareWithBest: (alternativeId: string) => void;
  onPrintPdf: () => void;
}

export const RecommendationResults: React.FC<RecommendationResultsProps> = ({
  rankings,
  onViewDetail,
  onCompareTopTwo,
  onCompareWithBest,
  onPrintPdf,
}) => {
  const { ref: winnerRef, isVisible: winnerVisible } =
    useScrollReveal<HTMLDivElement>();

  if (rankings.length === 0) return null;

  const winner = rankings[0];
  const second = rankings[1];

  return (
    <section
      id="hasil-rekomendasi"
      aria-labelledby="results-heading"
      className="no-print scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 mt-10 space-y-8"
      data-testid="recommendation-results"
    >
      {/* Kartu Pemenang Utama (Peringkat 1) */}
      <div
        ref={winnerRef}
        className={`editorial-card bg-[#FFF1E8] p-6 sm:p-8 scroll-reveal ${
          winnerVisible ? 'is-visible' : ''
        }`}
        data-testid="winner-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#1FB16E] border-2 border-[#0F172A] text-[#0F172A] text-xs font-extrabold">
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>Peringkat 1 · Direkomendasikan Utama</span>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Pengembang: {winner.alternative.developer}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            <h2
              id="results-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight"
            >
              {winner.alternative.name}
            </h2>
            <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
              {winner.alternative.description}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed bg-[#FFFBF7] border-2 border-[#0F172A] rounded-xl p-4">
              {winner.winnerNarrative}
            </p>
          </div>

          <div className="lg:col-span-4 space-y-2.5 bg-[#FFFBF7] border-2 border-[#0F172A] rounded-xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B66C3]">
              Keunggulan Menonjol
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              {winner.strengthHighlights.slice(0, 2).map((point, i) => (
                <li key={i} className="leading-snug">
                  • {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3 Tombol Aksi Pemenang Utama */}
        <div className="mt-6 pt-5 border-t border-[#0F172A]/15 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onViewDetail(winner.alternative.id)}
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] text-white font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Detail</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <a
            href={winner.alternative.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B66C3] hover:bg-[#09539F] text-white font-bold text-sm whitespace-nowrap shrink-0"
          >
            <span>Kunjungi Website Resmi</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onPrintPdf}
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFBF7] hover:bg-slate-100 text-[#0F172A] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Simpan / Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Daftar Peringkat Lengkap */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Daftar Peringkat Lengkap
            </h3>
            <p className="text-sm text-slate-600">
              Urutan kecocokan seluruh tools AI berdasarkan prioritas Anda.
            </p>
          </div>

          {second && (
            <button
              type="button"
              onClick={onCompareTopTwo}
              className="editorial-button inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F59E0B] text-[#0F172A] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
              <span>Bandingkan #1 vs #2</span>
            </button>
          )}
        </div>

        <div className="space-y-3" data-testid="ranking-list">
          {rankings.map((item) => {
            const isFirst = item.rank === 1;
            const topEval = [...item.evaluations].sort(
              (a, b) => b.normalizedRatio - a.normalizedRatio,
            )[0];

            return (
              <div
                key={item.alternative.id}
                className={`editorial-card-sm p-5 transition-colors ${
                  isFirst ? 'bg-[#FFF1E8]' : 'bg-[#FFFBF7]'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg border-2 border-[#0F172A] font-display text-xs font-extrabold ${
                          isFirst
                            ? 'bg-[#F59E0B] text-[#0F172A]'
                            : item.rank === 2
                              ? 'bg-[#1FB16E] text-[#0F172A]'
                              : 'bg-[#0B66C3] text-white'
                        }`}
                      >
                        Peringkat #{item.rank}
                      </span>
                      <h4 className="font-display text-lg font-extrabold text-[#0F172A]">
                        {item.alternative.name}
                      </h4>
                      <span className="text-xs text-slate-600 font-medium">
                        · {item.alternative.developer} · {item.overallBadge}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed">
                      {item.alternative.description}
                    </p>

                    <div className="pt-1 flex items-center gap-3">
                      <div className="flex-1 max-w-xs h-3 rounded-full bg-slate-200 border border-[#0F172A] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            isFirst ? 'bg-[#1FB16E]' : 'bg-[#0B66C3]'
                          }`}
                          style={{ width: `${item.relativeBarPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">
                        Unggul di {topEval.label} ({topEval.badge})
                      </span>
                    </div>
                  </div>

                  {/* Aksi per Kartu */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onCompareWithBest(item.alternative.id)}
                      className="editorial-button inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Bandingkan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewDetail(item.alternative.id)}
                      className="editorial-button inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] text-white font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
