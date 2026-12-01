import React from 'react';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import {
  CRITERIA_METADATA,
  CRITERION_OPTIONS_ORDER,
} from '../data/surveySeed';
import { useScrollReveal } from '../hooks/useParallaxScroll';
import type { CriterionKey } from '../types/spk';

interface PriorityCardProps {
  primaryPriority: CriterionKey;
  onSelectPriority: (criterion: CriterionKey) => void;
  onCalculate: () => void;
  onReset: () => void;
  isLoadingData: boolean;
}

export const PriorityCard: React.FC<PriorityCardProps> = ({
  primaryPriority,
  onSelectPriority,
  onCalculate,
  onReset,
  isLoadingData,
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const activeMeta = CRITERIA_METADATA[primaryPriority];

  return (
    <section
      id="prioritas-panel"
      aria-labelledby="priority-heading"
      className="no-print scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 -mt-6 relative z-20"
    >
      <div
        ref={ref}
        className={`editorial-card bg-[#FFF1E8] p-6 sm:p-8 scroll-reveal ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="pb-5 border-b border-[#0F172A]/15">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B66C3] mb-1">
            Langkah Penentuan Rekomendasi
          </p>
          <h2
            id="priority-heading"
            className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight"
          >
            Pilih Prioritas Utama Anda
          </h2>
          <p className="text-sm text-slate-700 mt-1.5 max-w-2xl leading-relaxed">
            Tentukan satu aspek terpenting yang paling Anda butuhkan saat mengerjakan tugas kuliah.
            Aspek lainnya tetap diperhitungkan secara seimbang berdasarkan hasil survei mahasiswa.
          </p>
        </div>

        {/* 1 Pilihan Utama: 6 Kartu Pilihan Interaktif */}
        <div
          role="radiogroup"
          aria-labelledby="priority-heading"
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          data-testid="priority-options"
        >
          {CRITERION_OPTIONS_ORDER.map((key) => {
            const meta = CRITERIA_METADATA[key];
            const isSelected = key === primaryPriority;

            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectPriority(key)}
                data-criterion={key}
                className={`group text-left rounded-xl border-2 border-[#0F172A] p-4 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#0B66C3] text-white shadow-[3px_3px_0px_#0F172A]'
                    : 'bg-[#FFFBF7] text-[#0F172A] hover:bg-white'
                }`}
              >
                <div className="space-y-1">
                  <span className="block font-display font-bold text-sm sm:text-base leading-snug">
                    {meta.label}
                  </span>
                  <span
                    className={`block text-xs leading-snug ${
                      isSelected ? 'text-blue-100' : 'text-slate-600'
                    }`}
                  >
                    {meta.shortLabel}
                  </span>
                </div>

                <span
                  className={`w-6 h-6 rounded-lg border-2 border-[#0F172A] flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected
                      ? 'bg-[#1FB16E] text-[#0F172A]'
                      : 'bg-white text-transparent group-hover:bg-slate-100'
                  }`}
                  aria-hidden="true"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Deskripsi Kriteria yang Sedang Dipilih */}
        <div
          className="mt-5 rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          data-testid="active-priority-description"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#F59E0B] text-[#0F172A] text-[11px] font-extrabold uppercase tracking-wider">
                Prioritas Utama Aktif
              </span>
              <span className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                {activeMeta.label}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeMeta.description}
            </p>
          </div>
        </div>

        {/* Tombol Aksi Utama */}
        <div className="mt-6 pt-5 border-t border-[#0F172A]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="editorial-button inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFFBF7] hover:bg-white text-[#0F172A] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onCalculate}
            disabled={isLoadingData}
            className="editorial-button inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] disabled:opacity-60 text-white font-extrabold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Hitung Rekomendasi</span>
          </button>
        </div>
      </div>
    </section>
  );
};
