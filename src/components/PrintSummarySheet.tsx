import React from 'react';
import { CRITERIA_METADATA } from '../data/surveySeed';
import type { CriterionKey, RankedAlternative } from '../types/spk';

interface PrintSummarySheetProps {
  priorityOrder: CriterionKey[];
  rankings: RankedAlternative[];
}

export const PrintSummarySheet: React.FC<PrintSummarySheetProps> = ({
  priorityOrder,
  rankings,
}) => {
  if (rankings.length === 0) return null;

  const winner = rankings[0];
  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
  }).format(new Date());

  return (
    <aside className="print-only p-4 text-[#0F172A] space-y-6">
      <div className="border-b-2 border-[#0F172A] pb-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">
            Ringkasan Rekomendasi Tools AI Gratis untuk Mahasiswa
          </h1>
          <p className="text-sm text-slate-700 mt-1">
            Sistem Pendukung Keputusan Berbasis Riset Empiris 99 Responden Mahasiswa
          </p>
        </div>
        <div className="text-right text-xs text-slate-600 shrink-0">
          <p className="font-bold text-[#0F172A]">Tanggal Cetak</p>
          <p>{formattedDate}</p>
        </div>
      </div>

      {/* Susunan Prioritas Pilihan Pengguna */}
      <div>
        <h2 className="font-display text-base font-extrabold mb-2">
          Urutan Prioritas Kriteria Pilihan Anda
        </h2>
        <ol className="grid grid-cols-2 gap-2 text-sm">
          {priorityOrder.map((key, idx) => (
            <li
              key={key}
              className="border border-[#0F172A] rounded-lg px-3 py-2 bg-slate-50"
            >
              <strong>Prioritas {idx + 1}:</strong> {CRITERIA_METADATA[key].label}
            </li>
          ))}
        </ol>
      </div>

      {/* Penjelasan Pemenang Utama */}
      <div className="border-2 border-[#0F172A] rounded-xl p-4 bg-[#FFF1E8]">
        <p className="text-xs font-extrabold uppercase tracking-wider mb-1">
          Rekomendasi Utama (Peringkat 1)
        </p>
        <h2 className="font-display text-xl font-extrabold">
          {winner.alternative.name} ({winner.alternative.developer})
        </h2>
        <p className="text-sm mt-1.5 leading-relaxed">{winner.winnerNarrative}</p>
        <p className="text-xs text-slate-700 mt-2">
          Website resmi: {winner.alternative.officialUrl}
        </p>
      </div>

      {/* Urutan Peringkat Lengkap */}
      <div>
        <h2 className="font-display text-base font-extrabold mb-2">
          Urutan Peringkat Lengkap
        </h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 border-b-2 border-[#0F172A] text-left">
              <th className="py-2 px-3">Peringkat</th>
              <th className="py-2 px-3">Nama Tools AI</th>
              <th className="py-2 px-3">Pengembang</th>
              <th className="py-2 px-3">Predikat Kesesuaian</th>
              <th className="py-2 px-3">Aspek Menonjol</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((item) => {
              const bestAspect = [...item.evaluations].sort(
                (a, b) => b.normalizedRatio - a.normalizedRatio,
              )[0];
              return (
                <tr key={item.alternative.id} className="border-b border-slate-300">
                  <td className="py-2 px-3 font-bold">#{item.rank}</td>
                  <td className="py-2 px-3 font-bold">{item.alternative.name}</td>
                  <td className="py-2 px-3">{item.alternative.developer}</td>
                  <td className="py-2 px-3">{item.overallBadge}</td>
                  <td className="py-2 px-3">
                    {bestAspect.label} ({bestAspect.badge})
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </aside>
  );
};
