import React from 'react';
import { ArrowDown, ArrowUp, RotateCcw, Sparkles } from 'lucide-react';
import { CRITERIA_METADATA, DEFAULT_PRIORITY_ORDER } from '../data/surveySeed';
import { useScrollReveal } from '../hooks/useParallaxScroll';
import type { CriterionKey } from '../types/spk';

interface PriorityCardProps {
  priorityOrder: CriterionKey[];
  onSwapPriority: (slotIndex: number, newCriterion: CriterionKey) => void;
  onMovePriority: (slotIndex: number, direction: 'up' | 'down') => void;
  onCalculate: () => void;
  onReset: () => void;
  isLoadingData: boolean;
}

const SLOT_LABELS = [
  'Prioritas 1 (Paling Utama)',
  'Prioritas 2',
  'Prioritas 3',
  'Prioritas 4',
  'Prioritas 5',
  'Prioritas 6',
] as const;

export const PriorityCard: React.FC<PriorityCardProps> = ({
  priorityOrder,
  onSwapPriority,
  onMovePriority,
  onCalculate,
  onReset,
  isLoadingData,
}) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section
      id="prioritas-panel"
      aria-labelledby="priority-heading"
      className="no-print scroll-mt-24 max-w-5xl mx-auto px-4 sm:px-6 -mt-6 relative z-20"
    >
      <div
        ref={ref}
        className={`editorial-card bg-[#FFFBF7] p-6 sm:p-8 scroll-reveal ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B66C3] mb-1">
              Langkah Penentuan Rekomendasi
            </p>
            <h2
              id="priority-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight"
            >
              Atur Urutan Prioritas Kriteria Anda
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
              Pilih atau geser urutan kriteria sesuai hal yang paling penting bagi tugas kuliah
              Anda. Mengganti kriteria pada satu baris akan menukar posisinya secara otomatis.
            </p>
          </div>
        </div>

        {/* 6 Baris Pengaturan Prioritas */}
        <div className="mt-6 space-y-3" data-testid="priority-rows">
          {priorityOrder.map((criterionKey, idx) => {
            const meta = CRITERIA_METADATA[criterionKey];
            const selectId = `priority-select-${idx + 1}`;
            const isTop = idx === 0;

            return (
              <div
                key={`slot-${idx}`}
                className={`rounded-xl border-2 border-[#0F172A] p-3.5 sm:p-4 transition-colors ${
                  isTop ? 'bg-[#FFF1E8]' : 'bg-white'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Label Urutan Prioritas + Penjelasan */}
                  <div className="md:w-5/12">
                    <label
                      htmlFor={selectId}
                      className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#0F172A]"
                    >
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-md border-2 border-[#0F172A] text-xs font-extrabold ${
                          isTop
                            ? 'bg-[#F59E0B] text-[#0F172A]'
                            : 'bg-[#0B66C3] text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{SLOT_LABELS[idx]}</span>
                    </label>
                    <p className="text-xs text-slate-600 mt-1 leading-snug">
                      {meta.description}
                    </p>
                  </div>

                  {/* Dropdown Auto-Swap + Tombol Naik / Turun */}
                  <div className="flex items-center gap-2 md:w-7/12">
                    <select
                      id={selectId}
                      value={criterionKey}
                      onChange={(e) =>
                        onSwapPriority(idx, e.target.value as CriterionKey)
                      }
                      className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-[#FFFBF7] text-sm font-semibold text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B66C3] cursor-pointer"
                    >
                      {DEFAULT_PRIORITY_ORDER.map((optKey) => (
                        <option key={optKey} value={optKey}>
                          {CRITERIA_METADATA[optKey].label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMovePriority(idx, 'up')}
                        disabled={idx === 0}
                        aria-label={`Naikkan prioritas ${meta.label}`}
                        className="w-10 h-10 rounded-xl border-2 border-[#0F172A] bg-white hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[#0F172A] cursor-pointer transition-colors"
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMovePriority(idx, 'down')}
                        disabled={idx === priorityOrder.length - 1}
                        aria-label={`Turunkan prioritas ${meta.label}`}
                        className="w-10 h-10 rounded-xl border-2 border-[#0F172A] bg-white hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center text-[#0F172A] cursor-pointer transition-colors"
                      >
                        <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tombol Aksi Utama */}
        <div className="mt-7 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="editorial-button inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset ke Hasil Survei</span>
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
