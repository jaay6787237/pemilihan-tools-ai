import React from 'react';
import {
  ArrowLeft,
  Award,
  ExternalLink,
  GitCompareArrows,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useParallaxScroll';
import type { ComparisonPairResult, RankedAlternative } from '../types/spk';

interface CompareViewProps {
  allRankings: RankedAlternative[];
  leftId: string;
  rightId: string;
  comparison: ComparisonPairResult | null;
  onChangeLeft: (id: string) => void;
  onChangeRight: (id: string) => void;
  onBack: () => void;
  onViewDetail: (id: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  allRankings,
  leftId,
  rightId,
  comparison,
  onChangeLeft,
  onChangeRight,
  onBack,
  onViewDetail,
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section
      id="view-compare"
      aria-labelledby="compare-heading"
      className="no-print max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="editorial-button inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] text-sm font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Dashboard</span>
        </button>
      </div>

      {/* Header & Pemilih 2 Tools AI */}
      <div
        ref={ref}
        className={`editorial-card bg-[#FFFBF7] p-6 sm:p-8 scroll-reveal ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-8 h-8 rounded-lg bg-[#F59E0B] border-2 border-[#0F172A] flex items-center justify-center">
            <GitCompareArrows className="w-4 h-4 text-[#0F172A]" aria-hidden="true" />
          </span>
          <h1
            id="compare-heading"
            className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]"
          >
            Perbandingan 2 Tools AI Berdampingan
          </h1>
        </div>
        <p className="text-sm text-slate-600 mb-6">
          Pilih dua tools AI untuk membandingkan kekuatan tiap kriteria secara langsung sesuai
          prioritas utama Anda.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border-2 border-[#0F172A] bg-[#FFF1E8]">
            <label
              htmlFor="compare-left-select"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#0B66C3] mb-2"
            >
              Pilihan AI Pertama (Kiri)
            </label>
            <select
              id="compare-left-select"
              value={leftId}
              onChange={(e) => onChangeLeft(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm font-bold text-[#0F172A] cursor-pointer"
            >
              {allRankings.map((item) => (
                <option key={item.alternative.id} value={item.alternative.id}>
                  Peringkat #{item.rank} — {item.alternative.name} ({item.alternative.developer})
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-xl border-2 border-[#0F172A] bg-white">
            <label
              htmlFor="compare-right-select"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#0B66C3] mb-2"
            >
              Pilihan AI Kedua (Kanan)
            </label>
            <select
              id="compare-right-select"
              value={rightId}
              onChange={(e) => onChangeRight(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7] text-sm font-bold text-[#0F172A] cursor-pointer"
            >
              {allRankings.map((item) => (
                <option key={item.alternative.id} value={item.alternative.id}>
                  Peringkat #{item.rank} — {item.alternative.name} ({item.alternative.developer})
                </option>
              ))}
            </select>
          </div>
        </div>

        {comparison && (
          <div className="mt-5 p-4 rounded-xl border-2 border-[#0F172A] bg-[#0B66C3] text-white text-sm sm:text-base font-semibold">
            {comparison.summaryHeadline}
          </div>
        )}
      </div>

      {/* Matriks Perbandingan 6 Kriteria */}
      {comparison && (
        <>
          <div className="editorial-card bg-[#FFFBF7] p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-500">
                    Peringkat #{comparison.left.rank}
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#0F172A]">
                    {comparison.left.alternative.name}
                  </h2>
                </div>
                <a
                  href={comparison.left.alternative.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-button inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B66C3] text-white text-xs font-bold"
                >
                  <span>Kunjungi Website Resmi</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-500">
                    Peringkat #{comparison.right.rank}
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#0F172A]">
                    {comparison.right.alternative.name}
                  </h2>
                </div>
                <a
                  href={comparison.right.alternative.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-button inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B66C3] text-white text-xs font-bold"
                >
                  <span>Kunjungi Website Resmi</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-4">
              {comparison.criteriaComparisons.map((row) => (
                <div
                  key={row.key}
                  className={`rounded-xl border-2 border-[#0F172A] p-4 space-y-3 ${
                    row.isPrimary ? 'bg-[#FFF1E8]' : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {row.isPrimary && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#F59E0B] text-[#0F172A] text-[11px] font-extrabold">
                          Prioritas Utama
                        </span>
                      )}
                      <span className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                        {row.label}
                      </span>
                    </div>
                    {row.winnerSide === 'tie' && (
                      <span className="text-xs font-bold text-slate-600">
                        Performa Seimbang
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Sisi Kiri */}
                    <div
                      className={`p-3 rounded-xl border-2 ${
                        row.winnerSide === 'left'
                          ? 'border-[#1FB16E] bg-[#ECFDF5]'
                          : 'border-slate-200 bg-[#FFFBF7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {comparison.left.alternative.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-700">
                            {row.leftBadge}
                          </span>
                          {row.winnerSide === 'left' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#1FB16E] text-[#0F172A] text-[11px] font-extrabold">
                              <Award className="w-3 h-3" aria-hidden="true" />
                              Lebih Unggul
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200 border border-[#0F172A] overflow-hidden">
                        <div
                          className={`h-full ${
                            row.winnerSide === 'left' ? 'bg-[#1FB16E]' : 'bg-[#0B66C3]'
                          }`}
                          style={{ width: `${row.leftBarPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Sisi Kanan */}
                    <div
                      className={`p-3 rounded-xl border-2 ${
                        row.winnerSide === 'right'
                          ? 'border-[#1FB16E] bg-[#ECFDF5]'
                          : 'border-slate-200 bg-[#FFFBF7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {comparison.right.alternative.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-700">
                            {row.rightBadge}
                          </span>
                          {row.winnerSide === 'right' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#1FB16E] text-[#0F172A] text-[11px] font-extrabold">
                              <Award className="w-3 h-3" aria-hidden="true" />
                              Lebih Unggul
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200 border border-[#0F172A] overflow-hidden">
                        <div
                          className={`h-full ${
                            row.winnerSide === 'right' ? 'bg-[#1FB16E]' : 'bg-[#0B66C3]'
                          }`}
                          style={{ width: `${row.rightBarPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Panduan Praktis: Kapan Memilih Kiri vs Kanan */}
          <div className="editorial-card bg-[#FFF1E8] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Kapan Memilih {comparison.left.alternative.name} vs{' '}
              {comparison.right.alternative.name}?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                    Pilih {comparison.left.alternative.name} jika:
                  </h3>
                  <button
                    type="button"
                    onClick={() => onViewDetail(comparison.left.alternative.id)}
                    className="text-xs font-bold text-[#0B66C3] underline cursor-pointer"
                  >
                    Lihat Detail
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                  {comparison.chooseLeftWhen.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                    Pilih {comparison.right.alternative.name} jika:
                  </h3>
                  <button
                    type="button"
                    onClick={() => onViewDetail(comparison.right.alternative.id)}
                    className="text-xs font-bold text-[#0B66C3] underline cursor-pointer"
                  >
                    Lihat Detail
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                  {comparison.chooseRightWhen.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
