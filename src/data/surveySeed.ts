import type {
  AlternativeRecord,
  CriterionKey,
  CriterionMeta,
  QualitativeRating,
} from '../types/spk';

/**
 * Enam kriteria penilaian hasil survei 99 mahasiswa.
 * Urutan default merepresentasikan peringkat prioritas empiris survei.
 */
export const CRITERIA_METADATA: Record<CriterionKey, CriterionMeta> = {
  pembatasanLimitToken: {
    key: 'pembatasanLimitToken',
    label: 'Pembatasan Akses Limit & Token',
    shortLabel: 'Kelonggaran Kuota Gratis',
    description: 'Seberapa leluasa kuota pesan, unggah file, dan pemakaian gratis harian tanpa cepat terkena batas.',
    nature: 'cost',
  },
  kelengkapanFitur: {
    key: 'kelengkapanFitur',
    label: 'Kelengkapan Fitur',
    shortLabel: 'Kelengkapan Fitur',
    description: 'Ketersediaan fitur pendukung kuliah seperti unggah dokumen, pencarian sumber, pembuatan ringkasan, dan format tugas.',
    nature: 'benefit',
  },
  keandalan: {
    key: 'keandalan',
    label: 'Keandalan',
    shortLabel: 'Keandalan Sistem',
    description: 'Konsistensi performa respons AI saat digunakan untuk menyelesaikan tugas kuliah dari awal hingga akhir.',
    nature: 'benefit',
  },
  pemahamanPrompt: {
    key: 'pemahamanPrompt',
    label: 'Pemahaman Prompt',
    shortLabel: 'Pemahaman Instruksi',
    description: 'Kemampuan menangkap maksud perintah yang kompleks, instruksi bertingkat, maupun konteks bahasa akademik.',
    nature: 'benefit',
  },
  kemudahanPenggunaan: {
    key: 'kemudahanPenggunaan',
    label: 'Kemudahan Penggunaan',
    shortLabel: 'Kemudahan Pemakaian',
    description: 'Kenyamanan antarmuka dan kepraktisan alur kerja bagi mahasiswa baru maupun tingkat akhir.',
    nature: 'benefit',
  },
  keakuratanInformasi: {
    key: 'keakuratanInformasi',
    label: 'Keakuratan Informasi',
    shortLabel: 'Ketepatan Jawaban',
    description: 'Ketelitian fakta, kesesuaian konsep materi kuliah, serta minimnya kesalahan penafsiran jawaban.',
    nature: 'benefit',
  },
};

export const DEFAULT_PRIORITY_ORDER: CriterionKey[] = [
  'pembatasanLimitToken',
  'kelengkapanFitur',
  'keandalan',
  'pemahamanPrompt',
  'kemudahanPenggunaan',
  'keakuratanInformasi',
];

/**
 * Bobot matematis terkunci untuk Slot Prioritas 1 s.d. 6 (total = 1.0000).
 * Hanya digunakan secara internal oleh SawCalculatorService.
 */
export const LOCKED_SLOT_WEIGHTS: readonly number[] = [
  0.1950,
  0.1843,
  0.1625,
  0.1573,
  0.1532,
  0.1477,
] as const;

export const QUALITATIVE_RATING_OPTIONS: readonly QualitativeRating[] = [
  'Sangat Baik',
  'Baik',
  'Cukup',
  'Kurang',
  'Sangat Kurang',
] as const;

/**
 * Konversi penilaian kualitatif Admin ke skala numerik 1.00 - 5.00.
 * Untuk kriteria bertipe cost (pembatasanLimitToken), penilaian "Sangat Baik"
 * berarti kuota paling longgar sehingga bernilai cost terendah (1.00).
 */
export function convertQualitativeToScore(
  rating: QualitativeRating,
  criterionKey: CriterionKey,
): number {
  const benefitScale: Record<QualitativeRating, number> = {
    'Sangat Baik': 5.0,
    Baik: 4.0,
    Cukup: 3.0,
    Kurang: 2.0,
    'Sangat Kurang': 1.0,
  };

  const costScale: Record<QualitativeRating, number> = {
    'Sangat Baik': 1.0,
    Baik: 2.0,
    Cukup: 3.0,
    Kurang: 4.0,
    'Sangat Kurang': 5.0,
  };

  const meta = CRITERIA_METADATA[criterionKey];
  return meta.nature === 'cost' ? costScale[rating] : benefitScale[rating];
}

/**
 * Lima alternatif bawaan hasil kuesioner 99 responden mahasiswa (isLocked = true).
 */
export const DEFAULT_SURVEY_ALTERNATIVES: AlternativeRecord[] = [
  {
    id: 'seed-chatgpt',
    slug: 'chatgpt',
    name: 'ChatGPT',
    developer: 'OpenAI',
    description:
      'Membantu menjawab pertanyaan, menjelaskan materi, merangkum, dan menyusun tulisan',
    officialUrl: 'https://chatgpt.com',
    scores: {
      keandalan: 2.8214,
      kelengkapanFitur: 3.5000,
      kemudahanPenggunaan: 2.5357,
      keakuratanInformasi: 2.5000,
      pemahamanPrompt: 3.1786,
      pembatasanLimitToken: 2.3929,
    },
    isLocked: true,
  },
  {
    id: 'seed-google-gemini',
    slug: 'google-gemini',
    name: 'Google Gemini',
    developer: 'Google',
    description:
      'Membantu mencari penjelasan, mengembangkan ide, dan membuat rangkuman',
    officialUrl: 'https://gemini.google.com',
    scores: {
      keandalan: 2.4400,
      kelengkapanFitur: 3.0800,
      kemudahanPenggunaan: 2.7200,
      keakuratanInformasi: 2.9600,
      pemahamanPrompt: 2.4800,
      pembatasanLimitToken: 2.5600,
    },
    isLocked: true,
  },
  {
    id: 'seed-microsoft-copilot',
    slug: 'microsoft-copilot',
    name: 'Microsoft Copilot',
    developer: 'Microsoft',
    description:
      'Membantu menjawab pertanyaan, menulis, dan mencari informasi melalui web',
    officialUrl: 'https://copilot.microsoft.com',
    scores: {
      keandalan: 3.1000,
      kelengkapanFitur: 2.5000,
      kemudahanPenggunaan: 2.5000,
      keakuratanInformasi: 2.5000,
      pemahamanPrompt: 2.6000,
      pembatasanLimitToken: 2.2000,
    },
    isLocked: true,
  },
  {
    id: 'seed-notebooklm',
    slug: 'notebooklm',
    name: 'NotebookLM',
    developer: 'Google',
    description:
      'Membantu memahami dan merangkum dokumen atau sumber yang diberikan pengguna',
    officialUrl: 'https://notebooklm.google.com',
    scores: {
      keandalan: 2.8667,
      kelengkapanFitur: 3.6667,
      kemudahanPenggunaan: 2.4667,
      keakuratanInformasi: 2.5333,
      pemahamanPrompt: 2.8000,
      pembatasanLimitToken: 3.0000,
    },
    isLocked: true,
  },
  {
    id: 'seed-claude',
    slug: 'claude',
    name: 'Claude',
    developer: 'Anthropic',
    description:
      'Membantu memahami teks, menyusun ide, dan mengolah informasi',
    officialUrl: 'https://claude.ai',
    scores: {
      keandalan: 3.2857,
      kelengkapanFitur: 3.1429,
      kemudahanPenggunaan: 3.1429,
      keakuratanInformasi: 2.3810,
      pemahamanPrompt: 2.6190,
      pembatasanLimitToken: 2.7143,
    },
    isLocked: true,
  },
];

export const TASK_RECOMMENDATIONS_BY_SLUG: Record<string, string[]> = {
  chatgpt: [
    'Menyusun kerangka makalah, esai reflektif, dan draf laporan praktikum secara terstruktur.',
    'Menjelaskan konsep mata kuliah yang sulit dengan analogi bertahap sesuai gaya belajar.',
    'Melakukan brainstorming topik skripsi, rumusan masalah, hingga simulasi tanya-jawab presentasi.',
  ],
  'google-gemini': [
    'Mencari referensi konsep terkini dengan informasi yang akurat dan terhubung ke ekosistem Google Docs/Drive.',
    'Membuat ringkasan cepat materi kuliah, jadwal belajar, dan perbandingan teori antar mata kuliah.',
    'Mengembangkan ide kreatif untuk tugas proyek kelompok, studi kasus, dan materi presentasi.',
  ],
  'microsoft-copilot': [
    'Sesi riset intensif harian karena batas pemakaian gratisnya terasa paling longgar.',
    'Mencari fakta terbaru dari web lengkap dengan tautan sumber untuk bahan tinjauan pustaka awal.',
    'Menyusun korespondensi akademik, draf proposal singkat, serta ringkasan artikel daring.',
  ],
  notebooklm: [
    'Membedah banyak PDF jurnal, modul dosen, dan catatan kuliah agar jawaban tetap fokus pada sumber Anda.',
    'Menghasilkan panduan belajar, daftar pertanyaan kuis, dan ringkasan audio dari materi ujian.',
    'Menemukan keterkaitan antar bab atau kutipan spesifik saat menyusun kajian literatur.',
  ],
  claude: [
    'Membaca dan menyunting naskah akademik panjang dengan alur bahasa yang rapi dan natural.',
    'Menganalisis teks bacaan kompleks serta menyusun argumen tulisan ilmiah yang runtut.',
    'Bekerja nyaman dalam antarmuka bersih untuk tugas analisis bacaan maupun penulisan kode program.',
  ],
};
