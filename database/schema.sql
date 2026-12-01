-- Skema Database Neon PostgreSQL untuk SPK Pemilihan Tools AI Gratis Mahasiswa
-- Jalankan skrip ini di Neon SQL Editor atau biarkan src/lib/db.ts menginisialisasi otomatis.

CREATE TABLE IF NOT EXISTS alternatives (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  developer VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  official_url TEXT NOT NULL,
  keandalan NUMERIC(6, 4) NOT NULL,
  kelengkapan_fitur NUMERIC(6, 4) NOT NULL,
  kemudahan_penggunaan NUMERIC(6, 4) NOT NULL,
  keakuratan_informasi NUMERIC(6, 4) NOT NULL,
  pemahaman_prompt NUMERIC(6, 4) NOT NULL,
  pembatasan_limit_token NUMERIC(6, 4) NOT NULL,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed 5 Alternatif Bawaan Hasil Survei Empiris 99 Mahasiswa (Terkunci Permanen)
INSERT INTO alternatives (
  slug, name, developer, description, official_url,
  keandalan, kelengkapan_fitur, kemudahan_penggunaan,
  keakuratan_informasi, pemahaman_prompt, pembatasan_limit_token, is_locked
) VALUES
(
  'chatgpt',
  'ChatGPT',
  'OpenAI',
  'Membantu menjawab pertanyaan, menjelaskan materi, merangkum, dan menyusun tulisan',
  'https://chatgpt.com',
  2.8214, 3.5000, 2.5357, 2.5000, 3.1786, 2.3929, TRUE
),
(
  'google-gemini',
  'Google Gemini',
  'Google',
  'Membantu mencari penjelasan, mengembangkan ide, dan membuat rangkuman',
  'https://gemini.google.com',
  2.4400, 3.0800, 2.7200, 2.9600, 2.4800, 2.5600, TRUE
),
(
  'microsoft-copilot',
  'Microsoft Copilot',
  'Microsoft',
  'Membantu menjawab pertanyaan, menulis, dan mencari informasi melalui web',
  'https://copilot.microsoft.com',
  3.1000, 2.5000, 2.5000, 2.5000, 2.6000, 2.2000, TRUE
),
(
  'notebooklm',
  'NotebookLM',
  'Google',
  'Membantu memahami dan merangkum dokumen atau sumber yang diberikan pengguna',
  'https://notebooklm.google.com',
  2.8667, 3.6667, 2.4667, 2.5333, 2.8000, 3.0000, TRUE
),
(
  'claude',
  'Claude',
  'Anthropic',
  'Membantu memahami teks, menyusun ide, dan mengolah informasi',
  'https://claude.ai',
  3.2857, 3.1429, 3.1429, 2.3810, 2.6190, 2.7143, TRUE
)
ON CONFLICT (slug) DO NOTHING;

-- Seed akun admin default (username: admin, password demo: admin123 dalam format scrypt salt:hash)
-- Hash dihasilkan via crypto.scryptSync('admin123', 'spk_ai_survey_2026_salt', 64)
INSERT INTO admins (username, password_hash)
VALUES (
  'admin',
  'spk_ai_survey_2026_salt:1e1557e74ac30464ed8576497735018d9fe987a09c3142903d0f68cafdb190de5c10ae9d043890b1f853b6802896c42246b870160dfe9edff281438039395ad5'
)
ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash;
