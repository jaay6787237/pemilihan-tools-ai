import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Printer,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useParallaxScroll';
import type { RankedAlternative } from '../types/spk';

interface DetailViewProps {
  selected: RankedAlternative;
  allRankings: RankedAlternative[];
  onBack: () => void;
  onSelectAlternative: (alternativeId: string) => void;
  onCompare: (alternativeId: string) => void;
  onPrintPdf: () => void;
}

const TIER_BADGE_CLASSES = {
  top: 'bg-[#1FB16E] text-[#0F172A]',
  high: 'bg-[#F59E0B] text-[#0F172A]',
  mid: 'bg-[#0B66C3] text-white',
  low: 'bg-slate-200 text-[#0F172A]',
} as const;

const TIER_BAR_CLASSES = {
  top: 'bg-[#1FB16E]',
  high: 'bg-[#F59E0B]',
  mid: 'bg-[#0B66C3]',
  low: 'bg-slate-400',
} as const;

export const DetailView: React.FC<DetailViewProps> = ({
  selected,
  allRankings,
  onBack,
  onSelectAlternative,
  onCompare,
  onPrintPdf,
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      id="view-detail"
      aria-labelledby="detail-heading"
      className="no-print max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6"
    >
      {/* Navigasi Kembali & Pilih Cepat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="editorial-button inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] text-sm font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Hasil</span>
        </button>

        <div className="flex items-center gap-2">
          <label
            htmlFor="detail-switcher"
            className="text-xs font-bold text-slate-600 whitespace-nowrap"
          >
            Lihat AI lain:
          </label>
          <select
            id="detail-switcher"
            value={selected.alternative.id}
            onChange={(e) => onSelectAlternative(e.target.value)}
            className="px-3 py-2 rounded-xl border-2 border-[#0F172A] bg-white text-sm font-semibold text-[#0F172A] cursor-pointer"
          >
            {allRankings.map((item) => (
              <option key={item.alternative.id} value={item.alternative.id}>
                Peringkat #{item.rank} — {item.alternative.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Kartu Ringkasan Detail Utama */}
      <div
        ref={ref}
        className={`editorial-card bg-[#FFF1E8] p-6 sm:p-8 scroll-reveal ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-lg border-2 border-[#0F172A] text-xs font-extrabold ${
              selected.rank === 1
                ? 'bg-[#1FB16E] text-[#0F172A]'
                : 'bg-[#F59E0B] text-[#0F172A]'
            }`}
          >
            Peringkat #{selected.rank} · {selected.overallBadge}
          </span>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">
            Pengembang: {selected.alternative.developer}
          </span>
        </div>

        <h1
          id="detail-heading"
          className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight"
        >
          {selected.alternative.name}
        </h1>
        <p className="text-sm sm:text-base text-slate-700 mt-2 leading-relaxed">
          {selected.alternative.description}
        </p>

        <div className="mt-5 p-4 rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B66C3] mb-1">
            Analisis Kesesuaian Prioritas Anda
          </p>
          <p className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
            {selected.rankNarrative}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={selected.alternative.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B66C3] hover:bg-[#09539F] text-white font-bold text-sm"
          >
            <span>Kunjungi Website Resmi</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onCompare(selected.alternative.id)}
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#0F172A] font-bold text-sm cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
            <span>Bandingkan Berdampingan</span>
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="editorial-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] font-bold text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Simpan / Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Rincian Performa per Kriteria */}
      <div className="editorial-card bg-[#FFFBF7] p-6 sm:p-8">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
          Rincian Performa per Kriteria
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-6">
          Menampilkan performa pada Prioritas Utama pilihan Anda beserta lima aspek pendukung
          lainnya.
        </p>

        <div className="space-y-4">
          {selected.evaluations.map((ev) => (
            <div
              key={ev.key}
              className={`rounded-xl border-2 border-[#0F172A] p-4 space-y-2.5 ${
                ev.isPrimary ? 'bg-[#FFF1E8]' : 'bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {ev.isPrimary && (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#F59E0B] text-xs font-extrabold text-[#0F172A]">
                      Prioritas Utama
                    </span>
                  )}
                  <span className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                    {ev.label}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border-2 border-[#0F172A] text-xs font-extrabold ${
                    TIER_BADGE_CLASSES[ev.tier]
                  }`}
                >
                  {ev.badge}
                </span>
              </div>

              <div
                className="w-full h-3.5 rounded-full bg-slate-100 border-2 border-[#0F172A] overflow-hidden"
                role="progressbar"
                aria-label={`${ev.label}: ${ev.badge}`}
                aria-valuenow={ev.barPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full transition-all duration-500 ${
                    TIER_BAR_CLASSES[ev.tier]
                  }`}
                  style={{ width: `${ev.barPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Keunggulan Utama & Rekomendasi Tugas Kuliah */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="editorial-card bg-[#FFFBF7] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#1FB16E] border-2 border-[#0F172A] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-[#0F172A]" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
              Keunggulan Utama
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
            {selected.strengthHighlights.map((item, idx) => (
              <li
                key={idx}
                className="p-3 rounded-xl border border-slate-200 bg-white"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="editorial-card bg-[#FFFBF7] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#F59E0B] border-2 border-[#0F172A] flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#0F172A]" aria-hidden="true" />
            </span>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
              Rekomendasi Penggunaan untuk Tugas Kuliah
            </h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
            {selected.studyTaskRecommendations.map((rec, idx) => (
              <li
                key={idx}
                className="p-3 rounded-xl border border-slate-200 bg-white"
              >
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Grafik Batang Horizontal Perbandingan antar Semua Tools AI (Tanpa Angka Desimal) */}
      <div className="editorial-card bg-[#FFFBF7] p-6 sm:p-8">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
          Posisi Relatif Dibanding Tools AI Lainnya
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-6">
          Visualisasi perbandingan kesesuaian keseluruhan. Sorotan menandai{' '}
          <strong className="text-[#0F172A]">{selected.alternative.name}</strong> yang sedang Anda
          tinjau.
        </p>

        <div className="space-y-3.5" role="list" aria-label="Grafik perbandingan kesesuaian tools AI">
          {allRankings.map((item) => {
            const isCurrent = item.alternative.id === selected.alternative.id;
            const isHovered = hoveredId === item.alternative.id;

            return (
              <div
                key={item.alternative.id}
                role="listitem"
                onMouseEnter={() => setHoveredId(item.alternative.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative rounded-xl border-2 p-3.5 transition-colors ${
                  isCurrent
                    ? 'border-[#0F172A] bg-[#FFF1E8]'
                    : 'border-slate-300 bg-white hover:border-[#0F172A]'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-extrabold text-sm text-[#0F172A]">
                      #{item.rank} {item.alternative.name}
                    </span>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#F25C2A] text-white text-[11px] font-bold">
                        Sedang Dilihat
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-700">
                    {item.overallBadge}
                  </span>
                </div>

                <div className="w-full h-4 rounded-full bg-slate-100 border-2 border-[#0F172A] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isCurrent
                        ? 'bg-[#F25C2A]'
                        : item.rank === 1
                          ? 'bg-[#1FB16E]'
                          : 'bg-[#0B66C3]'
                    }`}
                    style={{ width: `${item.relativeBarPercent}%` }}
                  />
                </div>

                {isHovered && (
                  <div className="mt-2 text-xs text-slate-600 font-medium">
                    {item.alternative.name} ({item.alternative.developer}) · {item.overallBadge}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
