import React from 'react';
import { ArrowDown } from 'lucide-react';
import { UnmaskingHeroIllustration } from './UnmaskingHeroIllustration';

interface HeroSectionProps {
  bgLayerStyle: React.CSSProperties;
  circuitLayerStyle: React.CSSProperties;
  maskLayerStyle: React.CSSProperties;
  totalAlternatives: number;
  onJumpToPriority: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  bgLayerStyle,
  circuitLayerStyle,
  maskLayerStyle,
  totalAlternatives,
  onJumpToPriority,
}) => {
  return (
    <section className="no-print relative overflow-hidden bg-[#0B66C3] text-white border-b-2 border-[#0F172A]">
      {/* Layer Latar Belakang Sirkuit PCB (speed: 0.15) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={bgLayerStyle}
        data-testid="hero-bg-pcb-layer"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Jalur Sirkuit Kiri */}
          <path
            d="M40 80 H210 L250 120 H420"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M0 190 H140 L185 235 H310 L345 270 H470"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M60 410 H240 L290 360 H460"
            stroke="#1FB16E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Jalur Sirkuit Kanan */}
          <path
            d="M960 95 H1160 L1210 145 H1390"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M1040 430 H1220 L1270 380 H1440"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M840 50 V130 L890 180 H970"
            stroke="#1FB16E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Node Prosesor */}
          <circle cx="420" cy="120" r="6" fill="#1FB16E" stroke="#0F172A" strokeWidth="2" />
          <circle cx="470" cy="270" r="6" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="460" cy="360" r="6" fill="#93C5FD" stroke="#0F172A" strokeWidth="2" />
          <circle cx="960" cy="95" r="6" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="1040" cy="430" r="6" fill="#1FB16E" stroke="#0F172A" strokeWidth="2" />
          <rect
            x="230"
            y="102"
            width="28"
            height="28"
            rx="4"
            fill="#0B66C3"
            stroke="#93C5FD"
            strokeWidth="2"
          />
          <rect
            x="1194"
            y="366"
            width="28"
            height="28"
            rx="4"
            fill="#0B66C3"
            stroke="#F59E0B"
            strokeWidth="2"
          />
        </svg>
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Kolom Kiri: Judul & Proposisi Nilai */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-blue-100 tracking-wide">
              Riset Empiris 99 Mahasiswa · {totalAlternatives} Tools AI Gratis Teruji · Tanpa Login
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.15] tracking-tight text-white [text-wrap:balance]">
              Temukan Tools AI Gratis Terbaik untuk Tugas Kuliah Anda
            </h1>

            <p className="text-sm sm:text-base text-blue-50/95 leading-relaxed max-w-xl">
              Susun enam aspek penilaian sesuai kebutuhan tugas kuliah Anda—mulai dari kelonggaran
              kuota gratis hingga keakuratan informasi—dan lihat rekomendasi terbaik secara objektif
              dalam satu klik.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpToPriority}
                className="editorial-button inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] text-white font-bold text-sm sm:text-base cursor-pointer"
              >
                <span>Susun Prioritas Sekarang</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-xs sm:text-sm text-blue-100 font-medium">
                Langsung pakai · Hasil lengkap &amp; dapat dicetak
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Ilustrasi Vektor Parallax Multi-Layer */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <UnmaskingHeroIllustration
              circuitLayerStyle={circuitLayerStyle}
              maskLayerStyle={maskLayerStyle}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
