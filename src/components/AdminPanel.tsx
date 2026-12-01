import React, { useState } from 'react';
import { Lock, PlusCircle, ShieldCheck, Trash2 } from 'lucide-react';
import {
  CRITERIA_METADATA,
  DEFAULT_PRIORITY_ORDER,
  QUALITATIVE_RATING_OPTIONS,
} from '../data/surveySeed';
import type {
  AlternativeRecord,
  CreateAlternativeInput,
  CriterionKey,
  QualitativeRating,
} from '../types/spk';

interface AdminPanelProps {
  alternatives: AlternativeRecord[];
  onAddAlternative: (input: CreateAlternativeInput) => Promise<void>;
  onDeleteAlternative: (id: string) => Promise<void>;
}

const INITIAL_RATINGS: Record<CriterionKey, QualitativeRating> = {
  pembatasanLimitToken: 'Baik',
  kelengkapanFitur: 'Baik',
  keandalan: 'Baik',
  pemahamanPrompt: 'Baik',
  kemudahanPenggunaan: 'Baik',
  keakuratanInformasi: 'Baik',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  alternatives,
  onAddAlternative,
  onDeleteAlternative,
}) => {
  const [name, setName] = useState('');
  const [developer, setDeveloper] = useState('');
  const [description, setDescription] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [ratings, setRatings] =
    useState<Record<CriterionKey, QualitativeRating>>(INITIAL_RATINGS);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      const parsedUrl = new URL(officialUrl.trim());
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        setFeedback({
          type: 'error',
          text: 'Tautan website resmi harus diawali https:// atau http://.',
        });
        return;
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Format tautan website resmi tidak valid (contoh: https://perplexity.ai).',
      });
      return;
    }

    setIsSaving(true);
    try {
      await onAddAlternative({
        name: name.trim(),
        developer: developer.trim(),
        description: description.trim(),
        officialUrl: officialUrl.trim(),
        ratings,
      });
      setName('');
      setDeveloper('');
      setDescription('');
      setOfficialUrl('');
      setRatings(INITIAL_RATINGS);
      setFeedback({
        type: 'success',
        text: 'Alternatif tools AI baru berhasil ditambahkan dan langsung diikutsertakan dalam pemeringkatan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menambahkan alternatif baru.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (alt: AlternativeRecord) => {
    if (alt.isLocked) return;
    setFeedback(null);
    setDeletingId(alt.id);
    try {
      await onDeleteAlternative(alt.id);
      setFeedback({
        type: 'success',
        text: `${alt.name} berhasil dihapus dari daftar alternatif.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menghapus alternatif.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-labelledby="admin-panel-heading"
      className="no-print max-w-5xl mx-auto px-4 sm:px-6 mt-10"
      data-testid="admin-panel"
    >
      <div className="editorial-card bg-[#FFFBF7] p-6 sm:p-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#1FB16E] border-2 border-[#0F172A] flex items-center justify-center text-[#0F172A]">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-panel-heading"
                className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]"
              >
                Kelola Alternatif Tools AI (Mode Admin)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Lima tools AI hasil survei awal terkunci permanen. Admin dapat menambahkan tools
                AI pembanding baru menggunakan penilaian kualitatif.
              </p>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold ${
              feedback.type === 'success'
                ? 'bg-[#ECFDF5] border-[#1FB16E] text-[#0F172A]'
                : 'bg-red-50 border-red-600 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Form Tambah Alternatif Baru */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-2 border-[#0F172A] bg-[#FFF1E8] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#F25C2A]" aria-hidden="true" />
            <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
              Tambah Alternatif Tools AI Baru
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-alt-name"
                className="block text-xs font-bold text-[#0F172A] mb-1"
              >
                Nama Tools AI
              </label>
              <input
                id="admin-alt-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Perplexity AI"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-alt-dev"
                className="block text-xs font-bold text-[#0F172A] mb-1"
              >
                Pengembang
              </label>
              <input
                id="admin-alt-dev"
                type="text"
                required
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="Contoh: Perplexity"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="admin-alt-url"
                className="block text-xs font-bold text-[#0F172A] mb-1"
              >
                Tautan Website Resmi (https://...)
              </label>
              <input
                id="admin-alt-url"
                type="url"
                required
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://www.perplexity.ai"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A]"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="admin-alt-desc"
                className="block text-xs font-bold text-[#0F172A] mb-1"
              >
                Deskripsi Singkat
              </label>
              <textarea
                id="admin-alt-desc"
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Membantu mencari referensi ilmiah beserta sitasi langsung untuk tugas kuliah"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A]"
              />
            </div>
          </div>

          {/* 6 Dropdown Penilaian Kualitatif */}
          <div className="pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B66C3] mb-3">
              Penilaian Kualitatif pada Keenam Aspek
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {DEFAULT_PRIORITY_ORDER.map((key) => {
                const meta = CRITERIA_METADATA[key];
                const selectId = `admin-rating-${key}`;
                return (
                  <div
                    key={key}
                    className="rounded-xl border-2 border-[#0F172A] bg-white p-3"
                  >
                    <label
                      htmlFor={selectId}
                      className="block text-xs font-bold text-[#0F172A] mb-1.5"
                    >
                      {meta.label}
                    </label>
                    <select
                      id={selectId}
                      value={ratings[key]}
                      onChange={(e) =>
                        setRatings((prev) => ({
                          ...prev,
                          [key]: e.target.value as QualitativeRating,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#0F172A] bg-[#FFFBF7] text-sm font-semibold text-[#0F172A] cursor-pointer"
                    >
                      {QUALITATIVE_RATING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="editorial-button inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] disabled:opacity-60 text-white font-extrabold text-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Tools AI'}</span>
            </button>
          </div>
        </form>

        {/* Daftar Alternatif Terdaftar */}
        <div className="space-y-3">
          <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
            Daftar Alternatif Terdaftar ({alternatives.length})
          </h3>

          <div className="space-y-2.5">
            {alternatives.map((alt) => (
              <div
                key={alt.id}
                className="rounded-xl border-2 border-[#0F172A] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display font-extrabold text-base text-[#0F172A]">
                      {alt.name}
                    </span>
                    <span className="text-xs text-slate-600 font-medium">
                      · {alt.developer}
                    </span>
                    {alt.isLocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#FFF1E8] text-[#0F172A] text-[11px] font-bold">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        <span>Data Survei Terkunci</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-[#0F172A] bg-[#1FB16E] text-[#0F172A] text-[11px] font-bold">
                        Tambahan Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{alt.description}</p>
                </div>

                {alt.isLocked ? (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 shrink-0"
                    title="Alternatif bawaan survei tidak dapat diubah atau dihapus"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Terkunci</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDelete(alt)}
                    disabled={deletingId === alt.id}
                    aria-label={`Hapus ${alt.name}`}
                    className="editorial-button inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{deletingId === alt.id ? 'Menghapus...' : 'Hapus'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
