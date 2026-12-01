import type {
  AlternativeRecord,
  CriterionKey,
  CriterionMeta,
} from '../types/spk';

/**
 * Enam kriteria penilaian hasil survei 99 mahasiswa beserta basis bobot empirisnya.
 * Total surveyWeight = 1.0000 (hanya digunakan secara internal oleh SawCalculatorService).
 */
export const CRITERIA_METADATA: Record<CriterionKey, CriterionMeta> = {
  pembatasanLimitToken: {
    key: 'pembatasanLimitToken',
    label: 'Pembatasan Akses Limit & Token',
    shortLabel: 'Kelonggaran Kuota Gratis',
    description:
      'Seberapa leluasa kuota pesan, unggah file, dan pemakaian gratis harian tanpa cepat terkena batas.',
    nature: 'cost',
    surveyWeight: 0.1950,
  },
  kelengkapanFitur: {
    key: 'kelengkapanFitur',
    label: 'Kelengkapan Fitur',
    shortLabel: 'Kelengkapan Fitur',
    description:
      'Ketersediaan fitur pendukung kuliah seperti unggah dokumen, pencarian sumber, pembuatan ringkasan, dan format tugas.',
    nature: 'benefit',
    surveyWeight: 0.1843,
  },
  keandalan: {
    key: 'keandalan',
    label: 'Keandalan',
    shortLabel: 'Keandalan Sistem',
    description:
      'Konsistensi performa respons AI saat digunakan untuk menyelesaikan tugas kuliah dari awal hingga akhir.',
    nature: 'benefit',
    surveyWeight: 0.1625,
  },
  pemahamanPrompt: {
    key: 'pemahamanPrompt',
    label: 'Pemahaman Prompt',
    shortLabel: 'Pemahaman Instruksi',
    description:
      'Kemampuan menangkap maksud perintah yang bertingkat, format tabel atau poin, serta gaya bahasa akademik.',
    nature: 'benefit',
    surveyWeight: 0.1573,
  },
  kemudahanPenggunaan: {
    key: 'kemudahanPenggunaan',
    label: 'Kemudahan Penggunaan',
    shortLabel: 'Kemudahan Pemakaian',
    description:
      'Kemudahan akses halaman, kejelasan tata letak menu, dan kerapian hasil saat disalin ke dokumen tugas.',
    nature: 'benefit',
    surveyWeight: 0.1532,
  },
  keakuratanInformasi: {
    key: 'keakuratanInformasi',
    label: 'Keakuratan Informasi',
    shortLabel: 'Ketepatan Jawaban',
    description:
      'Ketepatan fakta dan kesesuaian penjelasan AI dengan materi kuliah, buku ajar, maupun jurnal ilmiah.',
    nature: 'benefit',
    surveyWeight: 0.1477,
  },
};

export const CRITERION_OPTIONS_ORDER: CriterionKey[] = [
  'pembatasanLimitToken',
  'kelengkapanFitur',
  'keandalan',
  'pemahamanPrompt',
  'kemudahanPenggunaan',
  'keakuratanInformasi',
];

export const DEFAULT_PRIMARY_PRIORITY: CriterionKey = 'pembatasanLimitToken';

/**
 * Bobot dominan untuk 1 Prioritas Utama (40%) dan sisa bobot proporsional (60%).
 */
export const PRIMARY_PRIORITY_WEIGHT = 0.4000;
export const SECONDARY_WEIGHT_POOL = 0.6000;

/**
 * Lima alternatif bawaan hasil kuesioner 99 responden mahasiswa.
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
    rankOrder: 1,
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
    rankOrder: 2,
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
    rankOrder: 3,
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
    rankOrder: 4,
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
    rankOrder: 5,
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
